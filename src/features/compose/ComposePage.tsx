import { useEffect, useEffectEvent, useState, useSyncExternalStore } from "react"
import { useCombo } from "../../app/combo-context.ts"
import { player } from "../../app/player.ts"
import { usePreferences } from "../../app/preferences.ts"
import { SiteHeader } from "../../app/SiteHeader.tsx"
import { weaponLabels } from "../../config/labels.ts"
import { analyze } from "../../domain/combo/flow.ts"
import type { Weapon } from "../../domain/combo/weapons.ts"
import { Fighter } from "../../fighter/Fighter.tsx"
import { Button, IconButton } from "../../ui/Button.tsx"
import { RedoIcon, UndoIcon } from "../../ui/icons.tsx"
import { usePageHeading } from "../../ui/usePageHeading.ts"
import { SaveButton } from "../library/SaveButton.tsx"
import { ArrivalNotice } from "../share/ArrivalNotice.tsx"
import { ShareButton } from "../share/ShareButton.tsx"
import { answerFor } from "./answer.ts"
import styles from "./ComposePage.module.css"
import { CountIn } from "./CountIn.tsx"
import { Mixer } from "./Mixer.tsx"
import { StepGrid } from "./StepGrid.tsx"
import { TempoControl } from "./TempoControl.tsx"

/** O protótipo abre mostrando o tempo que trava. */
const INITIAL_STEP = 4

export function ComposePage() {
  const { state, combo, dispatch } = useCombo()
  const { status, silent } = useSyncExternalStore(player.subscribe, player.getSnapshot)
  const [shownStep, setShownStep] = useState(INITIAL_STEP)
  const { countIn } = usePreferences()
  const heading = usePageHeading("")

  const { blocks, hits } = analyze(combo)
  const answer = answerFor(combo, state.keptRests)
  const playing = status !== "stopped"
  const still = combo.steps[shownStep] ?? null
  // Nada a fazer: todos os tempos têm golpe, ou o que sobrou só aceita pausa.
  const finished = blocks.length === 0 && hits + state.keptRests.length === combo.steps.length

  const toggle = (index: number, weapon: Weapon) => {
    setShownStep(index)
    dispatch({ type: "toggle", index, weapon })
  }

  const togglePlay = () => {
    if (playing) player.stop()
    else void player.start({ countIn })
  }

  useKeyboardShortcuts({
    undo: () => {
      dispatch({ type: "undo" })
    },
    redo: () => {
      dispatch({ type: "redo" })
    },
    togglePlay,
  })

  // Sair da tela para o som.
  useEffect(
    () => () => {
      player.stop()
    },
    [],
  )

  return (
    <>
      <ArrivalNotice />
      <div className={styles.hero}>
        <section className={styles.answer}>
          <SiteHeader hasAction />
          <h1 ref={heading} tabIndex={-1}>
            {answer.title}
          </h1>
          <div className={styles.detail}>
            <p>{answer.detail}</p>
            {answer.note && <p className={styles.note}>{answer.note}</p>}
          </div>
          <div className={styles.actions}>
            <Button
              tone="gold"
              className={styles.play}
              onClick={togglePlay}
              disabled={hits === 0 && !playing}
            >
              {playing ? "Parar" : "Tocar"}
            </Button>
            <Button
              tone="cream"
              className={styles.improve}
              disabled={finished}
              onClick={() => {
                dispatch({ type: blocks.length > 0 ? "fix" : "complete" })
              }}
            >
              {blocks.length > 0 ? "Arrumar o fluxo" : "Completar o combo"}
            </Button>
            <Button
              tone="plain"
              disabled={hits === 0}
              onClick={() => {
                dispatch({ type: "clear" })
              }}
            >
              Limpar
            </Button>
            <span className={styles.history}>
              <IconButton
                label="Desfazer"
                disabled={state.history.past.length === 0}
                onClick={() => {
                  dispatch({ type: "undo" })
                }}
              >
                <UndoIcon />
              </IconButton>
              <IconButton
                label="Refazer"
                disabled={state.history.future.length === 0}
                onClick={() => {
                  dispatch({ type: "redo" })
                }}
              >
                <RedoIcon />
              </IconButton>
            </span>
          </div>
          <TempoControl
            bpm={combo.bpm}
            onChange={(bpm, gesture) => {
              dispatch({ type: "bpm", bpm, gesture })
            }}
          />
        </section>
        <div className={styles.stage}>
          <Fighter
            className={styles.fighter}
            steps={combo.steps}
            stance={combo.stance}
            still={still}
            playing={playing}
            getPosition={getPosition}
            label={
              playing
                ? "Lutador executando a sequência"
                : `Lutador ${still ? `mostrando ${weaponLabels[still].full.toLowerCase()}` : "em guarda"}`
            }
          />
          <CountIn playing={playing} getPosition={getPosition} />
          {status === "interrupted" && (
            <p className={styles.alert} role="alert">
              O som foi interrompido.
              <Button
                tone="gold"
                onClick={() => {
                  player.resume()
                }}
              >
                Continuar
              </Button>
            </p>
          )}
          {silent && (
            <p className={styles.alert} role="alert">
              O navegador não liberou o som. O combo segue em silêncio.
            </p>
          )}
        </div>
      </div>
      <StepGrid
        combo={combo}
        blocks={blocks}
        moves={state.moves}
        playing={playing}
        getPosition={getPosition}
        onToggle={toggle}
      />
      <Mixer
        stance={combo.stance}
        onStanceChange={(stance) => {
          dispatch({ type: "stance", stance })
        }}
      >
        <SaveButton tone="cream" />
        <ShareButton combo={combo} disabled={hits === 0} />
      </Mixer>
      <p className="sr-only" role="status">
        {announce(state.moves, answer.title, answer.note)}
      </p>
    </>
  )
}

const getPosition = () => player.position()

function announce(
  moves: ReturnType<typeof useCombo>["state"]["moves"],
  title: string,
  note: string | null,
): string {
  const changes = moves.map(
    ({ index, to }) => `Tempo ${index + 1} agora é ${weaponLabels[to].full.toLowerCase()}.`,
  )
  return [...changes, `${title}.`, note].filter(Boolean).join(" ")
}

function useKeyboardShortcuts(actions: {
  undo: () => void
  redo: () => void
  togglePlay: () => void
}): void {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.target instanceof HTMLInputElement && event.target.type === "text") return
    const command = event.ctrlKey || event.metaKey
    const key = event.key.toLowerCase()
    if (command && key === "z") {
      event.preventDefault()
      if (event.shiftKey) actions.redo()
      else actions.undo()
    } else if (command && key === "y") {
      event.preventDefault()
      actions.redo()
    } else if (key === " " && document.activeElement === document.body) {
      // Com o foco em um botão, a barra de espaço é dele.
      event.preventDefault()
      actions.togglePlay()
    }
  })
  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      onKeyDown(event)
    }
    window.addEventListener("keydown", listener)
    return () => {
      window.removeEventListener("keydown", listener)
    }
  }, [])
}
