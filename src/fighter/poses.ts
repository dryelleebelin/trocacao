import { isLead, strikeOf, type Stance, type Strike, type Weapon } from "../domain/combo/weapons.ts"

/** Quadril em (0, 0), perna com comprimento 1 e y para cima, de perfil, virado para a direita. */
export type Point = readonly [x: number, y: number]

export type Joint =
  | "head"
  | "neck"
  | "hip"
  | "leadElbow"
  | "leadHand"
  | "rearElbow"
  | "rearHand"
  | "leadKnee"
  | "leadFoot"
  | "rearKnee"
  | "rearFoot"

export type Pose = Readonly<Record<Joint, Point>>

export const GUARD: Pose = {
  head: [0.08, 1.15],
  neck: [0.03, 0.86],
  hip: [0, 0],
  leadElbow: [0.3, 0.55],
  leadHand: [0.46, 0.88],
  rearElbow: [0.13, 0.5],
  rearHand: [0.3, 0.92],
  leadKnee: [0.26, -0.46],
  leadFoot: [0.32, -1],
  rearKnee: [-0.16, -0.5],
  rearFoot: [-0.42, -0.99],
}

/** Só as juntas que saem da guarda em cada golpe. */
const STRIKE_POSES: Record<Strike, Record<"lead" | "rear", Partial<Pose>>> = {
  punch: {
    lead: {
      leadElbow: [0.62, 0.87],
      leadHand: [1.05, 0.93],
      neck: [0.12, 0.85],
      head: [0.16, 1.13],
      hip: [0.05, 0],
    },
    rear: {
      rearElbow: [0.58, 0.85],
      rearHand: [1.12, 0.92],
      neck: [0.18, 0.83],
      head: [0.22, 1.1],
      hip: [0.09, -0.02],
      rearKnee: [0.02, -0.52],
      leadHand: [0.34, 1],
      leadElbow: [0.24, 0.62],
    },
  },
  elbow: {
    lead: {
      leadElbow: [0.7, 1],
      leadHand: [0.32, 1.06],
      neck: [0.18, 0.84],
      head: [0.16, 1.12],
      hip: [0.08, 0],
    },
    rear: {
      rearElbow: [0.72, 1.03],
      rearHand: [0.34, 1.06],
      neck: [0.2, 0.83],
      head: [0.18, 1.1],
      hip: [0.1, 0],
      rearKnee: [0.02, -0.52],
      leadHand: [0.3, 0.8],
    },
  },
  knee: {
    lead: {
      leadKnee: [0.64, 0.12],
      leadFoot: [0.42, -0.36],
      neck: [-0.06, 0.86],
      head: [-0.03, 1.15],
      leadHand: [0.52, 0.76],
      leadElbow: [0.28, 0.66],
      rearHand: [0.48, 0.68],
      rearElbow: [0.2, 0.6],
      rearFoot: [-0.12, -1],
      rearKnee: [-0.05, -0.5],
      hip: [0.1, 0.02],
    },
    rear: {
      rearKnee: [0.68, 0.18],
      rearFoot: [0.42, -0.32],
      neck: [-0.08, 0.86],
      head: [-0.05, 1.15],
      leadHand: [0.52, 0.76],
      leadElbow: [0.28, 0.66],
      rearHand: [0.48, 0.68],
      rearElbow: [0.2, 0.6],
      leadKnee: [0.08, -0.5],
      leadFoot: [0.08, -1],
      hip: [0.12, 0.02],
    },
  },
  kick: {
    lead: {
      leadKnee: [0.56, 0.3],
      leadFoot: [1.1, 0.5],
      neck: [-0.24, 0.79],
      head: [-0.27, 1.08],
      leadHand: [-0.34, 0.46],
      leadElbow: [-0.16, 0.6],
      rearHand: [0.04, 1],
      rearElbow: [0.02, 0.68],
      rearFoot: [-0.1, -1],
      rearKnee: [-0.05, -0.5],
    },
    rear: {
      rearKnee: [0.56, 0.44],
      rearFoot: [1.12, 0.78],
      neck: [-0.3, 0.77],
      head: [-0.35, 1.06],
      rearHand: [-0.56, 0.4],
      rearElbow: [-0.34, 0.56],
      leadKnee: [0.02, -0.5],
      leadFoot: [0.04, -1],
      leadHand: [0.12, 0.98],
      leadElbow: [-0.02, 0.66],
    },
  },
}

const STRIKING_JOINT: Record<Strike, Record<"lead" | "rear", Joint>> = {
  punch: { lead: "leadHand", rear: "rearHand" },
  elbow: { lead: "leadElbow", rear: "rearElbow" },
  knee: { lead: "leadKnee", rear: "rearKnee" },
  kick: { lead: "leadFoot", rear: "rearFoot" },
}

const roleOf = (weapon: Weapon, stance: Stance) => (isLead(weapon, stance) ? "lead" : "rear")

export const poseFor = (weapon: Weapon, stance: Stance): Pose => ({
  ...GUARD,
  ...STRIKE_POSES[strikeOf(weapon)][roleOf(weapon, stance)],
})

/** A junta que acerta o alvo, de onde sai o rastro. */
export const strikingJoint = (weapon: Weapon, stance: Stance): Joint =>
  STRIKING_JOINT[strikeOf(weapon)][roleOf(weapon, stance)]

const mapPose = (map: (joint: Joint) => Point): Pose => ({
  head: map("head"),
  neck: map("neck"),
  hip: map("hip"),
  leadElbow: map("leadElbow"),
  leadHand: map("leadHand"),
  rearElbow: map("rearElbow"),
  rearHand: map("rearHand"),
  leadKnee: map("leadKnee"),
  leadFoot: map("leadFoot"),
  rearKnee: map("rearKnee"),
  rearFoot: map("rearFoot"),
})

export const blend = (from: Pose, to: Pose, amount: number): Pose =>
  mapPose((joint) => {
    const [x, y] = from[joint]
    const [toX, toY] = to[joint]
    return [x + (toX - x) * amount, y + (toY - y) * amount]
  })

const REACH = 0.28
const HOLD = 0.46

/** Quanto do golpe já saiu, de 0 a 1, ao longo de um tempo: rápido na ida, um instante parado e a volta. */
export function strikeCurve(progress: number): number {
  if (progress <= 0 || progress >= 1) return 0
  if (progress < REACH) return Math.sin(((progress / REACH) * Math.PI) / 2)
  if (progress < HOLD) return 1
  return Math.cos((((progress - HOLD) / (1 - HOLD)) * Math.PI) / 2) ** 1.3
}
