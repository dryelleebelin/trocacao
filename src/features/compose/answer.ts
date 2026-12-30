import { listNumbers, sideLabels, weaponLabels } from "../../config/labels.ts"
import type { Combo } from "../../domain/combo/combo.ts"
import { analyze } from "../../domain/combo/flow.ts"
import { WEAPONS, sideOf } from "../../domain/combo/weapons.ts"

export type Answer = {
  readonly title: string
  readonly detail: string
  /** Observação que não é trava: a volta do combo ou uma pausa que precisa ficar. */
  readonly note: string | null
}

const GOOD_VARIETY = 5

export function answerFor(combo: Combo, keptRests: readonly number[] = []): Answer {
  const { blocks, wrapNotice, hits, variety } = analyze(combo)
  const note = noteFor(keptRests, wrapNotice)

  if (hits === 0) {
    return {
      title: "Monte um combo de oito tempos",
      detail: "Toque na grade para escolher um golpe por tempo.",
      note,
    }
  }

  const [firstBlock, ...otherBlocks] = blocks
  if (firstBlock !== undefined) {
    return {
      title: `O corpo trava no tempo ${firstBlock}`,
      detail: explainBlock(combo, firstBlock, otherBlocks),
      note,
    }
  }

  const missing = WEAPONS.length - variety
  return {
    title: `${hits} ${hits === 1 ? "golpe" : "golpes"}, e o quadril não para`,
    detail: `Usa ${variety} das ${WEAPONS.length} armas. ${
      variety < GOOD_VARIETY
        ? `Cabe variar mais: faltam ${missing}.`
        : "Boa variedade para o saco e para a manopla."
    }`,
    note,
  }
}

function explainBlock(combo: Combo, block: number, others: readonly number[]): string {
  const current = combo.steps[block - 1]
  const previous = combo.steps[block - 2]
  if (!current || !previous) return ""
  const side = sideLabels[sideOf(current, combo.stance)]
  const reason = `${weaponLabels[current].full} logo depois de ${weaponLabels[previous].full.toLowerCase()}: os dois saem do lado ${side}, e o segundo perde o giro.`
  if (others.length === 0) return `${reason} Troque o lado ou deixe um tempo livre.`
  return `${reason} Trava também ${inSteps(others)}.`
}

function noteFor(keptRests: readonly number[], wrapNotice: boolean): string | null {
  if (keptRests.length > 0) {
    const where = inSteps(keptRests)
    return `${where.charAt(0).toUpperCase()}${where.slice(1)} só cabe uma pausa: qualquer golpe ali repetiria o lado de um vizinho.`
  }
  return wrapNotice ? "Na volta, o tempo 8 e o tempo 1 saem do mesmo lado." : null
}

const inSteps = (steps: readonly number[]): string =>
  `${steps.length === 1 ? "no tempo" : "nos tempos"} ${listNumbers(steps)}`
