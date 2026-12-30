import { useEffect, useEffectEvent, useRef } from "react"
import type { Stance, Weapon } from "../domain/combo/weapons.ts"
import { useFrameLoop } from "../ui/useFrameLoop.ts"
import { useReducedMotion } from "../ui/useReducedMotion.ts"
import { drawFighter } from "./draw.ts"
import { EXTENDED, frameAt, type Frame } from "./frame.ts"

type FighterProps = {
  readonly steps: readonly (Weapon | null)[]
  readonly stance: Stance
  /** O golpe mostrado com tudo parado. Nulo é a guarda. */
  readonly still: Weapon | null
  readonly playing: boolean
  /** Lê a posição do áudio. O lutador não tem relógio próprio. */
  readonly getPosition: () => number | null
  readonly label: string
  readonly className?: string | undefined
}

export function Fighter({
  steps,
  stance,
  still,
  playing,
  getPosition,
  label,
  className,
}: FighterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reducedMotion = useReducedMotion()

  const currentFrame = (): Frame => {
    const position = playing ? getPosition() : null
    if (position === null) return { weapon: playing ? null : still, progress: EXTENDED }
    if (!reducedMotion) return frameAt(position, steps)
    // Sem transição: a pose muda de uma vez, junto com o som.
    const weapon = position < 0 ? null : (steps[Math.floor(position) % steps.length] ?? null)
    return { weapon, progress: EXTENDED }
  }

  const draw = () => {
    const canvas = canvasRef.current
    const context = canvas?.getContext("2d")
    if (!canvas || !context) return
    const { clientWidth: width, clientHeight: height } = canvas
    const ratio = Math.min(2, devicePixelRatio || 1)
    const [pixelWidth, pixelHeight] = [Math.round(width * ratio), Math.round(height * ratio)]
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth
      canvas.height = pixelHeight
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    drawFighter(context, { width, height, stance, frame: currentFrame(), trail: !reducedMotion })
  }

  useFrameLoop(playing, draw)

  useEffect(draw)

  const redraw = useEffectEvent(draw)
  useEffect(() => {
    if (!canvasRef.current) return
    const observer = new ResizeObserver(() => {
      redraw()
    })
    observer.observe(canvasRef.current)
    return () => {
      observer.disconnect()
    }
  }, [])

  return <canvas ref={canvasRef} className={className} role="img" aria-label={label} />
}
