import type { Side, Stance, Weapon } from "../domain/combo/weapons.ts"

export const weaponLabels: Record<Weapon, { readonly full: string; readonly short: string }> = {
  jab: { full: "Jab", short: "Jab" },
  cross: { full: "Direto", short: "Direto" },
  elbowL: { full: "Cotovelo esquerdo", short: "Cotovelo esq." },
  elbowR: { full: "Cotovelo direito", short: "Cotovelo dir." },
  kneeL: { full: "Joelho esquerdo", short: "Joelho esq." },
  kneeR: { full: "Joelho direito", short: "Joelho dir." },
  kickL: { full: "Chute esquerdo", short: "Chute esq." },
  kickR: { full: "Chute direito", short: "Chute dir." },
}

export const sideLabels: Record<Side, string> = { left: "esquerdo", right: "direito" }

export const stanceLabels: Record<Stance, string> = { orthodox: "Ortodoxa", southpaw: "Canhota" }

/** "2", "2 e 5" ou "2, 5 e 7". */
export const listNumbers = (numbers: readonly number[]): string =>
  new Intl.ListFormat("pt-BR", { type: "conjunction" }).format(numbers.map(String))
