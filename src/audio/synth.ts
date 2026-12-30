import {
  counterpartOf,
  isLead,
  sideOf,
  strikeOf,
  type Stance,
  type Weapon,
} from "../domain/combo/weapons.ts"
import { CLICK, PITCHES, SIGNALS, VOICES, type Voice } from "./voices.ts"

export type Cue =
  | { readonly kind: "hit"; readonly weapon: Weapon; readonly stance: Stance }
  | { readonly kind: "click"; readonly accent: boolean }
  | { readonly kind: "signal"; readonly signal: "bell" | "clapper" }

const PAN = 0.35
const SILENCE = 0.0001
const NOISE_SECONDS = 0.25

const noiseByContext = new WeakMap<BaseAudioContext, AudioBuffer>()

/** Ruído com semente fixa: com um sorteio por visita, o mesmo golpe mudaria de timbre. */
function seededNoise(): () => number {
  let seed = 8
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return (seed / 2 ** 32) * 2 - 1
  }
}

function noiseOf(context: BaseAudioContext): AudioBuffer {
  const cached = noiseByContext.get(context)
  if (cached) return cached
  const buffer = context.createBuffer(1, context.sampleRate * NOISE_SECONDS, context.sampleRate)
  const samples = buffer.getChannelData(0)
  const next = seededNoise()
  for (let index = 0; index < samples.length; index++) samples[index] = next()
  noiseByContext.set(context, buffer)
  return buffer
}

/** Na base canhota o som espelha: a mão, o joelho e a canela da frente ficam com o tom mais alto. */
function pitchOf(weapon: Weapon, stance: Stance): number {
  const lead = isLead(weapon, stance)
  const orthodoxLead = isLead(weapon, "orthodox")
  return PITCHES[lead === orthodoxLead ? weapon : counterpartOf(weapon)]
}

function resolve(cue: Cue): { voice: Voice; pitch: number; pan: number } {
  switch (cue.kind) {
    case "hit":
      return {
        voice: VOICES[strikeOf(cue.weapon)],
        pitch: pitchOf(cue.weapon, cue.stance),
        pan: sideOf(cue.weapon, cue.stance) === "left" ? -PAN : PAN,
      }
    case "click":
      return { voice: CLICK[cue.accent ? "accent" : "plain"], pitch: 0, pan: 0 }
    case "signal":
      return { voice: SIGNALS[cue.signal], pitch: 0, pan: 0 }
  }
}

/** Toca o som na hora marcada do relógio de áudio. Devolve a função que o cancela. */
export function playCue(
  context: BaseAudioContext,
  destination: AudioNode,
  cue: Cue,
  time: number,
): () => void {
  const { voice, pitch, pan } = resolve(cue)
  const output = context.createStereoPanner()
  output.pan.value = pan
  output.connect(destination)

  const sources: AudioScheduledSourceNode[] = []

  const envelope = (gain: number, decay: number): GainNode => {
    const node = context.createGain()
    node.gain.setValueAtTime(gain, time)
    node.gain.exponentialRampToValueAtTime(SILENCE, time + decay)
    node.connect(output)
    return node
  }

  const start = (source: AudioScheduledSourceNode, decay: number): void => {
    source.start(time)
    source.stop(time + decay)
    sources.push(source)
  }

  for (const { wave, from = pitch, drop, fall, decay, gain } of voice.tones) {
    const oscillator = context.createOscillator()
    oscillator.type = wave
    oscillator.frequency.setValueAtTime(from, time)
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(38, from * drop), time + fall)
    oscillator.connect(envelope(gain, decay))
    start(oscillator, decay)
  }

  for (const { filter, frequency, q, decay, gain } of voice.slaps) {
    const source = context.createBufferSource()
    source.buffer = noiseOf(context)
    const shape = context.createBiquadFilter()
    shape.type = filter
    shape.frequency.value = frequency
    shape.Q.value = q
    source.connect(shape).connect(envelope(gain, decay))
    start(source, decay)
  }

  return () => {
    output.disconnect()
    for (const source of sources) source.stop()
  }
}
