import type { Strike, Weapon } from "../domain/combo/weapons.ts"

/** Alturas da especificação, em Hz, para a base ortodoxa. */
export const PITCHES: Record<Weapon, number> = {
  jab: 620,
  cross: 470,
  elbowL: 900,
  elbowR: 820,
  kneeL: 190,
  kneeR: 165,
  kickL: 120,
  kickR: 95,
}

type Tone = {
  readonly wave: OscillatorType
  /** Em Hz ou, sem valor, a altura da própria arma. */
  readonly from?: number
  /** Para onde a altura cai, como fração do início. */
  readonly drop: number
  readonly fall: number
  readonly decay: number
  readonly gain: number
}

type Slap = {
  readonly filter: BiquadFilterType
  readonly frequency: number
  readonly q: number
  readonly decay: number
  readonly gain: number
}

export type Voice = { readonly tones: readonly Tone[]; readonly slaps: readonly Slap[] }

/** Cada golpe soma um tom que despenca, que dá o peso, e um estalo de ruído, que dá o material. */
export const VOICES: Record<Strike, Voice> = {
  // Luva na manopla: estalo de couro e um baque curto por baixo.
  punch: {
    tones: [
      { wave: "triangle", drop: 0.35, fall: 0.07, decay: 0.11, gain: 0.3 },
      { wave: "sine", from: 150, drop: 0.4, fall: 0.06, decay: 0.09, gain: 0.34 },
    ],
    slaps: [{ filter: "bandpass", frequency: 1700, q: 0.8, decay: 0.05, gain: 0.6 }],
  },
  // Osso: seco, agudo e quase sem corpo.
  elbow: {
    tones: [{ wave: "triangle", drop: 0.45, fall: 0.03, decay: 0.06, gain: 0.42 }],
    slaps: [{ filter: "highpass", frequency: 3200, q: 0.7, decay: 0.025, gain: 0.4 }],
  },
  // Joelho: baque abafado, ruído grave e sem brilho.
  knee: {
    tones: [{ wave: "sine", drop: 0.35, fall: 0.12, decay: 0.26, gain: 0.62 }],
    slaps: [{ filter: "lowpass", frequency: 650, q: 0.7, decay: 0.07, gain: 0.6 }],
  },
  // Canela: o estalo mais alto e o grave mais longo.
  kick: {
    tones: [{ wave: "sine", drop: 0.42, fall: 0.12, decay: 0.3, gain: 0.6 }],
    slaps: [
      { filter: "bandpass", frequency: 700, q: 0.6, decay: 0.1, gain: 0.66 },
      { filter: "highpass", frequency: 2600, q: 0.7, decay: 0.018, gain: 0.2 },
    ],
  },
}

/** Sinais do treino: precisam vencer a música da academia sem parecer um golpe. */
export const SIGNALS: Record<"bell" | "clapper", Voice> = {
  // Sino de ringue: parciais fora da escala, que é o que faz soar metal, e cauda longa.
  bell: {
    tones: [
      { wave: "sine", from: 740, drop: 1, fall: 0.01, decay: 1.6, gain: 0.34 },
      { wave: "sine", from: 1524, drop: 1, fall: 0.01, decay: 1.1, gain: 0.2 },
      { wave: "sine", from: 2368, drop: 1, fall: 0.01, decay: 0.7, gain: 0.14 },
      { wave: "sine", from: 3626, drop: 1, fall: 0.01, decay: 0.35, gain: 0.08 },
    ],
    slaps: [{ filter: "highpass", frequency: 4000, q: 0.7, decay: 0.02, gain: 0.2 }],
  },
  // Taco de madeira, o aviso clássico dos 10 segundos.
  clapper: {
    tones: [{ wave: "triangle", from: 1250, drop: 0.8, fall: 0.02, decay: 0.06, gain: 0.5 }],
    slaps: [{ filter: "bandpass", frequency: 2400, q: 1.5, decay: 0.04, gain: 0.5 }],
  },
}

export const CLICK: Record<"accent" | "plain", Voice> = {
  accent: {
    tones: [{ wave: "square", from: 1760, drop: 0.9, fall: 0.02, decay: 0.035, gain: 0.12 }],
    slaps: [],
  },
  plain: {
    tones: [{ wave: "square", from: 1175, drop: 0.9, fall: 0.02, decay: 0.03, gain: 0.09 }],
    slaps: [],
  },
}
