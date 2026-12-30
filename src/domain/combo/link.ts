import { MAX_BPM, MIN_BPM, STEP_COUNT, type Combo } from "./combo.ts"
import { WEAPONS, type Weapon } from "./weapons.ts"

/** `newer`: o link veio de uma versão do aplicativo mais nova que esta. */
export type LinkProblem = "malformed" | "newer"

export type DecodedCombo =
  | { readonly ok: true; readonly combo: Combo }
  | { readonly ok: false; readonly reason: LinkProblem }

const VERSION = 1

/** A posição de cada arma faz parte do formato: mudar a ordem quebra links já enviados. */
const CODE_ORDER: readonly Weapon[] = [
  "jab",
  "cross",
  "elbowL",
  "elbowR",
  "kneeL",
  "kneeR",
  "kickL",
  "kickR",
]

const FORMAT = new RegExp(`^${VERSION}([0-${WEAPONS.length}]{${STEP_COUNT}})([oc])(\\d{3})$`)

/** Versão, um algarismo por tempo (0 é pausa), base (o ou c) e ritmo com três algarismos. */
export function encodeCombo({ steps, stance, bpm }: Combo): string {
  const hits = steps.map((step) => (step === null ? 0 : CODE_ORDER.indexOf(step) + 1)).join("")
  return `${VERSION}${hits}${stance === "orthodox" ? "o" : "c"}${String(bpm).padStart(3, "0")}`
}

export function decodeCombo(code: string): DecodedCombo {
  if (/^[1-9]/.test(code) && Number(code[0]) > VERSION) return { ok: false, reason: "newer" }

  const [, hits, stance, tempo] = FORMAT.exec(code) ?? []
  const bpm = Number(tempo)
  if (!hits || !(bpm >= MIN_BPM && bpm <= MAX_BPM)) return { ok: false, reason: "malformed" }
  return {
    ok: true,
    combo: {
      steps: Array.from(hits, (digit) => CODE_ORDER[Number(digit) - 1] ?? null),
      stance: stance === "o" ? "orthodox" : "southpaw",
      bpm,
    },
  }
}
