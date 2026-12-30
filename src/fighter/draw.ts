import { sideOf, type Stance } from "../domain/combo/weapons.ts"
import type { Frame } from "./frame.ts"
import {
  GUARD,
  blend,
  poseFor,
  strikeCurve,
  strikingJoint,
  type Joint,
  type Point,
  type Pose,
} from "./poses.ts"

const COLORS = {
  skin: "#2a0406",
  farSkin: "#4a080c",
  shorts: "#ffd45c",
  farShorts: "#d9a92e",
  glove: "#fff6e6",
  farGlove: "#e8d6b4",
  floor: "#7c080e",
  trail: { left: "255, 212, 92", right: "255, 246, 230" },
} as const

type Scene = {
  readonly width: number
  readonly height: number
  readonly stance: Stance
  readonly frame: Frame
  readonly trail: boolean
}

export function drawFighter(context: CanvasRenderingContext2D, scene: Scene): void {
  const { width, height, stance, frame } = scene
  // A base canhota é o espelho exato da ortodoxa.
  const direction = stance === "orthodox" ? 1 : -1
  const unit = Math.min(height * 0.4, width * 0.34)
  const originX = width / 2 - width * 0.08 * direction
  const originY = height * 0.52
  const project = ([x, y]: Point): [number, number] => [
    originX + x * unit * direction,
    originY - y * unit,
  ]

  const reach = strikeCurve(frame.progress)
  const target = frame.weapon ? poseFor(frame.weapon, stance) : GUARD
  const pose = blend(GUARD, target, reach)

  context.clearRect(0, 0, width, height)
  drawFloor(context, project([0.1, -1.06]), unit)
  if (frame.weapon && scene.trail) {
    const joint = strikingJoint(frame.weapon, stance)
    const start = blend(GUARD, target, Math.max(0, reach - TRAIL_LENGTH))
    drawTrail(context, {
      from: project(start[joint]),
      to: project(pose[joint]),
      width: unit * 0.15,
      color: COLORS.trail[sideOf(frame.weapon, stance)],
    })
  }
  drawBody(context, pose, unit, project)
}

const TRAIL_LENGTH = 0.75

function drawFloor(
  context: CanvasRenderingContext2D,
  [x, y]: readonly [number, number],
  unit: number,
): void {
  context.fillStyle = COLORS.floor
  context.beginPath()
  context.ellipse(x, y, unit * 1.15, unit * 0.1, 0, 0, Math.PI * 2)
  context.fill()
}

function drawTrail(
  context: CanvasRenderingContext2D,
  trail: {
    from: readonly [number, number]
    to: readonly [number, number]
    width: number
    color: string
  },
): void {
  const [fromX, fromY] = trail.from
  const [toX, toY] = trail.to
  const length = Math.hypot(toX - fromX, toY - fromY)
  if (length < 1) return

  const gradient = context.createLinearGradient(fromX, fromY, toX, toY)
  gradient.addColorStop(0, `rgba(${trail.color}, 0)`)
  gradient.addColorStop(1, `rgba(${trail.color}, 0.55)`)

  // Uma cunha: larga no golpe e fina na origem.
  const radius = trail.width / 2
  const angle = Math.atan2(toY - fromY, toX - fromX)
  context.fillStyle = gradient
  context.beginPath()
  context.moveTo(fromX, fromY)
  context.arc(toX, toY, radius, angle - Math.PI / 2, angle + Math.PI / 2)
  context.closePath()
  context.fill()
}

function drawBody(
  context: CanvasRenderingContext2D,
  pose: Pose,
  unit: number,
  project: (point: Point) => [number, number],
): void {
  context.lineCap = "round"
  context.lineJoin = "round"

  const line = (points: readonly Point[], width: number, color: string) => {
    context.strokeStyle = color
    context.lineWidth = width * unit
    context.beginPath()
    for (const point of points) context.lineTo(...project(point))
    context.stroke()
  }
  const limb = (joints: readonly Joint[], width: number, color: string) => {
    line(
      joints.map((joint) => pose[joint]),
      width,
      color,
    )
  }
  const ball = (joint: Joint, radius: number, color: string) => {
    context.fillStyle = color
    context.beginPath()
    context.arc(...project(pose[joint]), radius * unit, 0, Math.PI * 2)
    context.fill()
  }
  /** A perna do short cobre a coxa só até perto do joelho. */
  const shorts = (knee: Joint, length: number, width: number, color: string) => {
    const [hipX, hipY] = pose.hip
    const [kneeX, kneeY] = pose[knee]
    const hem: Point = [hipX + (kneeX - hipX) * length, hipY + (kneeY - hipY) * length]
    line([pose.hip, hem], width, color)
  }

  // Do mais distante para o mais próximo.
  limb(["hip", "rearKnee", "rearFoot"], 0.17, COLORS.farSkin)
  shorts("rearKnee", 0.62, 0.29, COLORS.farShorts)
  limb(["neck", "rearElbow", "rearHand"], 0.12, COLORS.farSkin)
  ball("rearHand", 0.105, COLORS.farGlove)

  limb(["hip", "neck"], 0.31, COLORS.skin)
  ball("head", 0.135, COLORS.skin)

  limb(["hip", "leadKnee", "leadFoot"], 0.18, COLORS.skin)
  shorts("leadKnee", 0.66, 0.32, COLORS.shorts)
  limb(["neck", "leadElbow", "leadHand"], 0.13, COLORS.skin)
  ball("leadHand", 0.115, COLORS.glove)
}
