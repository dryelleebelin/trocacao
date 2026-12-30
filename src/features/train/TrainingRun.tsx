import { useEffect, useEffectEvent, useState } from "react"
import { useCombo } from "../../app/combo-context.ts"
import { player } from "../../app/player.ts"
import { SoundNotice } from "../../app/SoundNotice.tsx"
import { training } from "../../app/training.ts"
import { formatClock } from "../../config/format.ts"
import { weaponLabels } from "../../config/labels.ts"
import { upcomingWeapon } from "../../domain/combo/upcoming.ts"
import { sideOf, type Weapon } from "../../domain/combo/weapons.ts"
import { WARNING_MS, phaseMs, remainingMs, type Workout } from "../../domain/rounds/workout.ts"
import { Fighter } from "../../fighter/Fighter.tsx"
import { Button } from "../../ui/Button.tsx"
import { Dialog } from "../../ui/Dialog.tsx"
import { useFrameLoop } from "../../ui/useFrameLoop.ts"
import { usePageHeading } from "../../ui/usePageHeading.ts"
import styles from "./TrainingRun.module.css"

const getPosition = () => player.position()

export function TrainingRun({ workout }: { readonly workout: Workout }) {
  const { combo } = useCombo()
  const { phase, round, config, clock } = workout
  const fighting = phase === "fight"
  const { running } = clock
  const [confirming, setConfirming] = useState(false)
  const { seconds, next } = useCountdown(workout, combo.steps)

  const title = fighting ? `Round ${round} de ${config.rounds}` : "Descanso"
  const heading = usePageHeading(title)
  const lastSeconds = seconds * 1000 <= WARNING_MS

  const togglePause = () => {
    if (running) training.pause()
    else void training.resume()
  }
  useSpaceKey(togglePause)

  return (
    <div className={styles.run} data-phase={phase} data-ending={lastSeconds || undefined}>
      <header className={styles.top}>
        <h1 ref={heading} tabIndex={-1}>
          {title}
        </h1>
        <div className={styles.controls}>
          <Button tone="gold" onClick={togglePause}>
            {running ? "Pausar" : "Continuar"}
          </Button>
          <Button
            tone="plain"
            aria-label={fighting ? "Pular round" : "Pular descanso"}
            onClick={() => {
              training.skip()
            }}
          >
            Pular
          </Button>
          <Button
            tone="plain"
            onClick={() => {
              training.pause()
              setConfirming(true)
            }}
          >
            Encerrar
          </Button>
        </div>
      </header>

      <p className={styles.time} role="timer" aria-label="Tempo restante">
        {formatClock(seconds * 1000)}
      </p>

      <div className={styles.stage}>
        <Fighter
          className={styles.fighter}
          steps={combo.steps}
          stance={combo.stance}
          still={null}
          playing={fighting && running}
          getPosition={getPosition}
          label={fighting ? "Lutador executando a sequência" : "Lutador descansando em guarda"}
        />
        <SoundNotice />
      </div>

      <div
        className={styles.progress}
        style={{ transform: `scaleX(${(seconds * 1000) / phaseMs(workout)})` }}
      />

      <div className={styles.next}>
        {fighting ? (
          <>
            <p className={styles.nextLabel}>Próximo golpe</p>
            <p className={styles.strike} data-side={next && sideOf(next, combo.stance)}>
              {next && weaponLabels[next].full}
            </p>
          </>
        ) : (
          <>
            <p className={styles.nextLabel}>Depois do descanso</p>
            <p className={styles.strike}>Round {round + 1}</p>
          </>
        )}
      </div>

      <p className="sr-only" role="status">
        {running ? `${title}.${lastSeconds ? " Últimos 10 segundos." : ""}` : "Treino pausado."}
      </p>

      {confirming && (
        <Dialog
          title="Encerrar o treino?"
          onClose={() => {
            setConfirming(false)
          }}
        >
          <p>O treino está pausado. Ao encerrar, você vê o resumo do que já fez.</p>
          <div className={styles.confirm}>
            <Button
              tone="gold"
              onClick={() => {
                setConfirming(false)
                void training.resume()
              }}
            >
              Continuar treinando
            </Button>
            <Button
              tone="cream"
              onClick={() => {
                training.finish()
              }}
            >
              Encerrar
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  )
}

/** Lê o relógio a cada quadro, mas só redesenha quando o segundo ou o golpe muda. */
function useCountdown(
  workout: Workout,
  steps: readonly (Weapon | null)[],
): { readonly seconds: number; readonly next: Weapon | null } {
  const { clock } = workout
  const read = () => Math.ceil(remainingMs(workout, Date.now()) / 1000)
  const [live, setLive] = useState(read)
  const [next, setNext] = useState(() => upcomingWeapon(steps, -1))

  useFrameLoop(clock.running, () => {
    setLive(read())
    setNext(upcomingWeapon(steps, getPosition() ?? -1))
  })

  // Em pausa não há quadros, e o tempo que falta já está no próprio treino.
  return { seconds: clock.running ? live : Math.ceil(clock.remaining / 1000), next }
}

function useSpaceKey(action: () => void): void {
  const run = useEffectEvent(action)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const { activeElement } = document
      const onControl =
        activeElement instanceof HTMLElement && activeElement.matches("button, input")
      if (event.key !== " " || onControl || document.querySelector("dialog[open]")) return
      event.preventDefault()
      run()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [])
}
