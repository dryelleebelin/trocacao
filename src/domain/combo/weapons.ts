export type Side = "left" | "right"
export type Stance = "orthodox" | "southpaw"
export type Strike = "punch" | "elbow" | "knee" | "kick"

/** `elbowL` e semelhantes são os lados reais do corpo. Jab e direto dependem da base. */
export type Weapon = "jab" | "cross" | "elbowL" | "elbowR" | "kneeL" | "kneeR" | "kickL" | "kickR"

/** A ordem é a das linhas da grade e também a do desempate ao completar um combo. */
export const WEAPONS = [
  "jab",
  "cross",
  "elbowL",
  "elbowR",
  "kneeL",
  "kneeR",
  "kickL",
  "kickR",
] as const satisfies readonly Weapon[]

const STRIKES: Record<Weapon, Strike> = {
  jab: "punch",
  cross: "punch",
  elbowL: "elbow",
  elbowR: "elbow",
  kneeL: "knee",
  kneeR: "knee",
  kickL: "kick",
  kickR: "kick",
}

const COUNTERPARTS: Record<Weapon, Weapon> = {
  jab: "cross",
  cross: "jab",
  elbowL: "elbowR",
  elbowR: "elbowL",
  kneeL: "kneeR",
  kneeR: "kneeL",
  kickL: "kickR",
  kickR: "kickL",
}

/** O lado que fica à frente: esquerdo na base ortodoxa, direito na canhota. */
const leadSide = (stance: Stance): Side => (stance === "orthodox" ? "left" : "right")

const otherSide = (side: Side): Side => (side === "left" ? "right" : "left")

export function sideOf(weapon: Weapon, stance: Stance): Side {
  switch (weapon) {
    case "jab":
      return leadSide(stance)
    case "cross":
      return otherSide(leadSide(stance))
    case "elbowL":
    case "kneeL":
    case "kickL":
      return "left"
    case "elbowR":
    case "kneeR":
    case "kickR":
      return "right"
  }
}

export const isLead = (weapon: Weapon, stance: Stance): boolean =>
  sideOf(weapon, stance) === leadSide(stance)

export const strikeOf = (weapon: Weapon): Strike => STRIKES[weapon]

/** O mesmo golpe, do outro lado do corpo. */
export const counterpartOf = (weapon: Weapon): Weapon => COUNTERPARTS[weapon]
