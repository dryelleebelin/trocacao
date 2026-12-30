// Banco de medição: usa o mesmo player do aplicativo e grava o que sai dele.
import { createAudioOutput } from "../src/audio/output.ts"
import { Player } from "../src/audio/player.ts"
import { playCue, type Cue } from "../src/audio/synth.ts"
import { createTicker } from "../src/audio/ticker.ts"
import { STEP_COUNT } from "../src/domain/combo/combo.ts"

export type RhythmReport = {
  /** Fração do tempo com a aba oculta de verdade. */
  hidden: number
  /** Maior espera, em ms, por um temporizador de 1 s da página. O Worker não passa por isso. */
  slowestTimer: number
  /** Tempos previstos no período. */
  expected: number
  /** Tempos que não foram agendados e que não apareceram na gravação. */
  missed: number[]
  unheard: number[]
  /** Maior diferença, em ms, entre a hora prevista e a passada ao navegador. */
  worstScheduled: number
  /** Menor antecedência, em ms, com que um som foi agendado. Negativa é atraso. */
  smallestMargin: number
  /** Maior diferença, em ms, entre a hora prevista e o ataque gravado. */
  worstHeard: number
  /** Quais tempos soaram com mais de 1 ms de diferença. */
  late: number[]
}

export type SoundReport = {
  peak: number
  /** Centro do espectro, em Hz: quanto maior, mais brilhante. */
  brightness: number
  /** Tempo, em ms, até restar 1% do pico. */
  length: number
  /** De -1, só à esquerda, a 1, só à direita. */
  balance: number
}

const ONSET_RECORDER = `
registerProcessor("onset-recorder", class extends AudioWorkletProcessor {
  quiet = sampleRate
  process([input]) {
    const samples = input[0]
    // Sem nenhuma fonte ativa, o Firefox entrega a entrada vazia: também é silêncio.
    if (!samples) {
      this.quiet += 128
      return true
    }
    for (let i = 0; i < samples.length; i++) {
      if (Math.abs(samples[i]) > 0.002) {
        // Um ataque é o primeiro som depois de 100 ms de silêncio.
        if (this.quiet > sampleRate * 0.1) this.port.postMessage(currentTime + i / sampleRate)
        this.quiet = 0
      } else this.quiet++
    }
    return true
  }
})`

async function recordOnsets(run: () => Promise<void>): Promise<number[]> {
  const onsets: number[] = []
  // eslint-disable-next-line @typescript-eslint/unbound-method -- sempre chamado com `call`
  const connect = AudioNode.prototype.connect as (this: AudioNode, to: AudioNode) => AudioNode
  const loading: Promise<void>[] = []
  AudioNode.prototype.connect = function (this: AudioNode, to: AudioNode) {
    if (to instanceof AudioDestinationNode && to.context instanceof AudioContext) {
      const url = URL.createObjectURL(new Blob([ONSET_RECORDER], { type: "text/javascript" }))
      loading.push(
        to.context.audioWorklet.addModule(url).then(() => {
          const recorder = new AudioWorkletNode(to.context, "onset-recorder")
          recorder.port.onmessage = ({ data }) => onsets.push(data as number)
          connect.call(this, recorder)
          connect.call(recorder, to)
        }),
      )
    }
    return connect.call(this, to)
  } as typeof AudioNode.prototype.connect
  await run()
  await Promise.all(loading)
  return onsets
}

const startTicker = createTicker()

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** Ocupa a página em blocos, como faria um aparelho sobrecarregado. */
function keepBusy(blockMs: number, pauseMs: number): () => void {
  const work = new AbortController()
  void (async () => {
    while (!work.signal.aborted) {
      const until = performance.now() + blockMs
      while (performance.now() < until) Math.sqrt(Math.random())
      await sleep(pauseMs)
    }
  })()
  return () => {
    work.abort()
  }
}

async function measureRhythm(options: {
  seconds: number
  bpm: number
  busy: boolean
}): Promise<RhythmReport> {
  const log: { time: number; margin: number }[] = []
  let onTick: () => void = () => undefined
  const player = new Player({
    startTicker: (tick) =>
      startTicker(() => {
        tick()
        onTick()
      }),
    isHidden: () => document.hidden,
    openOutput: async (volume) => {
      const output = await createAudioOutput(volume)
      await sleep(500)
      return {
        ...output,
        play: (cue, time) => {
          log.push({ time, margin: time - output.now() })
          return output.play(cue, time)
        },
      }
    },
  })
  player.setCombo({
    steps: Array.from({ length: STEP_COUNT }, () => "jab" as const),
    bpm: options.bpm,
    stance: "orthodox",
  })

  let hiddenSamples = 0
  let samples = 0
  let lastSample = performance.now()
  let slowestTimer = 0
  const watch = setInterval(() => {
    slowestTimer = Math.max(slowestTimer, performance.now() - lastSample)
    lastSample = performance.now()
    samples++
    if (document.hidden) hiddenSamples++
  }, 1000)
  const onsets = await recordOnsets(async () => {
    await player.start({ countIn: false })
    const release = options.busy ? keepBusy(70, 15) : () => undefined
    // Quem encerra é o relógio do áudio, conferido a cada tique do Worker. Um temporizador da
    // página não serve: com a aba oculta, o navegador pode segurá-lo por até um minuto.
    const end = (options.seconds * options.bpm) / 60 + 1.5
    await new Promise<void>((resolve) => {
      onTick = () => {
        if ((player.position() ?? 0) >= end) resolve()
      }
    })
    release()
    player.stop()
  })
  clearInterval(watch)
  slowestTimer = Math.max(slowestTimer, performance.now() - lastSample)

  const origin = log[0]?.time ?? 0
  const interval = 60 / options.bpm
  // Cada som vale pelo tempo mais próximo: uma falta não desloca os seguintes.
  const beatOf = (time: number) => Math.round((time - origin) / interval)
  const drift = (time: number) => Math.abs(time - origin - beatOf(time) * interval) * 1000
  const expected = Math.floor(options.seconds / interval)
  const absent = (times: number[]) => {
    const present = new Set(times.map(beatOf))
    return Array.from({ length: expected }, (_, beat) => beat).filter((beat) => !present.has(beat))
  }
  const times = log.map(({ time }) => time)
  return {
    hidden: hiddenSamples / samples,
    slowestTimer: Math.round(slowestTimer),
    expected,
    missed: absent(times),
    unheard: absent(onsets),
    worstScheduled: Math.max(...times.map(drift)),
    // O primeiro som nasce com a folga de início, que é menor que a janela.
    smallestMargin: Math.min(...log.slice(1).map(({ margin }) => margin)) * 1000,
    worstHeard: Math.max(...onsets.map(drift)),
    late: onsets.filter((time) => drift(time) > 1).map(beatOf),
  }
}

async function measureSound(cue: Cue): Promise<SoundReport> {
  const rate = 44100
  const context = new OfflineAudioContext(2, rate * 0.5, rate)
  playCue(context, context.destination, cue, 0)
  const buffer = await context.startRendering()
  const [left, right] = [buffer.getChannelData(0), buffer.getChannelData(1)]
  const mono = left.map((sample, index) => sample + (right[index] ?? 0))
  const energy = (samples: Float32Array) => samples.reduce((sum, sample) => sum + sample ** 2, 0)
  const peakOf = (samples: Float32Array) => Math.max(...samples.map(Math.abs))
  const monoPeak = peakOf(mono)

  // Transformada direta nos primeiros 93 ms: lenta, mas só roda no teste.
  const size = 4096
  let weighted = 0
  let total = 0
  for (let bin = 1; bin < 700; bin++) {
    let real = 0
    let imaginary = 0
    for (let index = 0; index < size; index++) {
      const angle = (2 * Math.PI * bin * index) / size
      real += (mono[index] ?? 0) * Math.cos(angle)
      imaginary += (mono[index] ?? 0) * Math.sin(angle)
    }
    const magnitude = Math.hypot(real, imaginary)
    weighted += magnitude * ((bin * rate) / size)
    total += magnitude
  }

  return {
    peak: Math.max(peakOf(left), peakOf(right)),
    brightness: weighted / total,
    length: (mono.findLastIndex((sample) => Math.abs(sample) > monoPeak * 0.01) / rate) * 1000,
    balance: (energy(right) - energy(left)) / (energy(right) + energy(left)),
  }
}

const bench = { measureRhythm, measureSound }
declare global {
  var bench: { measureRhythm: typeof measureRhythm; measureSound: typeof measureSound }
}
globalThis.bench = bench

// Aberto por `hidden-tab.mjs`: mede sozinho e envia o resultado.
const params = new URLSearchParams(location.search)
const report = params.get("report")
if (report) {
  void (async () => {
    await sleep(3000)
    window.open("about:blank", "_blank")
    // Deixa o navegador terminar de abrir antes de medir.
    await sleep(5000)
    return measureRhythm({
      seconds: Number(params.get("seconds")),
      bpm: 160,
      busy: params.has("busy"),
    })
  })().then(
    (result) => fetch(report, { method: "POST", mode: "no-cors", body: JSON.stringify(result) }),
    (error: unknown) => fetch(report, { method: "POST", mode: "no-cors", body: String(error) }),
  )
}
