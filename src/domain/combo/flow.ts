/**
 * A regra do fluxo mora só neste arquivo. É uma simplificação, ainda a ser revisada por um
 * treinador: para ajustar, mude `isBlocked` e `fitsBetween` e os valores dos testes.
 */
import type { Combo, Step } from "./combo.ts"
import { sideOf, type Stance } from "./weapons.ts"

export type Analysis = {
  /** Tempos, de 2 a 8, em que o golpe não aproveita o giro do anterior. */
  readonly blocks: readonly number[]
  /** O último golpe trava o primeiro quando a sequência se repete. É só uma observação. */
  readonly wrapNotice: boolean
  readonly hits: number
  /** Quantas armas diferentes o combo usa. */
  readonly variety: number
}

const sameSide = (a: Step, b: Step, stance: Stance): boolean =>
  a !== null && b !== null && sideOf(a, stance) === sideOf(b, stance)

/** Dois golpes seguidos do mesmo lado travam o quadril. Jab depois de jab é a exceção. */
export const isBlocked = (previous: Step, current: Step, stance: Stance): boolean =>
  sameSide(previous, current, stance) && !(previous === "jab" && current === "jab")

/** Ao preencher uma pausa, a exceção do jab não vale: o golpe novo sempre alterna o lado. */
export const fitsBetween = (candidate: Step, before: Step, after: Step, stance: Stance): boolean =>
  !sameSide(before, candidate, stance) && !sameSide(candidate, after, stance)

export function analyze({ steps, stance }: Combo): Analysis {
  const hits = steps.filter((step) => step !== null)
  const blocks = steps.flatMap((step, index) =>
    index > 0 && isBlocked(steps[index - 1] ?? null, step, stance) ? [index + 1] : [],
  )

  return {
    blocks,
    wrapNotice: isBlocked(steps.at(-1) ?? null, steps[0] ?? null, stance),
    hits: hits.length,
    variety: new Set(hits).size,
  }
}
