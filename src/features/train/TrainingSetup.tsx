import { Fragment, useState } from "react"
import { useCombo } from "../../app/combo-context.ts"
import { useLibrary } from "../../app/library.ts"
import { usePreferences } from "../../app/preferences.ts"
import { paths } from "../../app/router.ts"
import { SiteHeader } from "../../app/SiteHeader.tsx"
import { training } from "../../app/training.ts"
import { formatClock, formatDuration } from "../../config/format.ts"
import {
  DEFAULT_ROUNDS,
  ROUND_LIMITS,
  changeRounds,
  isRoundsConfig,
  totalSeconds,
  type RoundsConfig,
} from "../../domain/rounds/config.ts"
import { Fighter } from "../../fighter/Fighter.tsx"
import { readLocal, writeLocal } from "../../storage/local.ts"
import { Button, IconButton } from "../../ui/Button.tsx"
import { MinusIcon, PlusIcon } from "../../ui/icons.tsx"
import { Link } from "../../ui/Link.tsx"
import { usePageHeading } from "../../ui/usePageHeading.ts"
import { ComboStrip } from "../library/ComboStrip.tsx"
import { suggestName } from "../library/suggest-name.ts"
import styles from "./TrainPage.module.css"

const STEPPERS: readonly { readonly key: keyof RoundsConfig; readonly label: string }[] = [
  { key: "rounds", label: "Rounds" },
  { key: "fightSeconds", label: "Luta" },
  { key: "restSeconds", label: "Descanso" },
]

const nowhere = () => null

export function TrainingSetup() {
  const heading = usePageHeading("Treinar")
  const { combo, savedId } = useCombo()
  const { combos } = useLibrary()
  const { countIn } = usePreferences()
  const [config, setConfig] = useState(() => readLocal("rounds", isRoundsConfig) ?? DEFAULT_ROUNDS)
  const empty = combo.steps.every((step) => step === null)

  const change = (key: keyof RoundsConfig, steps: number) => {
    const next = changeRounds(config, key, steps)
    setConfig(next)
    writeLocal("rounds", next)
  }

  return (
    <>
      <div className={styles.hero}>
        <section className={styles.intro}>
          <SiteHeader hasAction />
          <div className={styles.body}>
            <h1 ref={heading} tabIndex={-1}>
              {formatDuration(totalSeconds(config))} de treino
            </h1>
            {empty ? (
              <p>
                O combo está vazio. <Link href={paths.compose}>Monte um em Compor</Link> ou{" "}
                <Link href={paths.library}>abra um guardado</Link> para treinar.
              </p>
            ) : (
              <div className={styles.combo}>
                <ComboStrip combo={combo} />
                <p>
                  <strong>
                    {combos.find(({ id }) => id === savedId)?.name ?? suggestName(combo)}
                  </strong>
                  <br />
                  {combo.bpm} batidas por minuto. <Link href={paths.library}>Trocar combo</Link>
                </p>
              </div>
            )}
            <Button
              tone="gold"
              className={styles.start}
              disabled={empty}
              onClick={() => void training.start(config, { countIn })}
            >
              Começar
            </Button>
          </div>
        </section>
        <Fighter
          className={styles.guard}
          steps={combo.steps}
          stance={combo.stance}
          still={null}
          playing={false}
          getPosition={nowhere}
          label="Lutador em guarda"
        />
      </div>
      <section className={styles.panel} aria-label="Ajustes do treino">
        {STEPPERS.map(({ key, label }) => {
          const { min, max } = ROUND_LIMITS[key]
          const value = config[key]
          const text = key === "rounds" ? String(value) : formatClock(value * 1000)
          return (
            <div key={key} className={styles.figure} role="group" aria-label={label}>
              <span className={styles.figureLabel}>{label}</span>
              <output className={styles.number} aria-live="polite">
                {text}
              </output>
              <span className={styles.buttons}>
                <IconButton
                  label={`Diminuir: ${label.toLowerCase()}`}
                  disabled={value <= min}
                  onClick={() => {
                    change(key, -1)
                  }}
                >
                  <MinusIcon />
                </IconButton>
                <IconButton
                  label={`Aumentar: ${label.toLowerCase()}`}
                  disabled={value >= max}
                  onClick={() => {
                    change(key, 1)
                  }}
                >
                  <PlusIcon />
                </IconButton>
              </span>
            </div>
          )
        })}
        <RoundsPlan config={config} />
      </section>
      <p className={styles.footnote}>
        O sino abre e fecha cada round, e o taco avisa os últimos 10 segundos. A tela fica acesa
        quando o aparelho permite.
      </p>
    </>
  )
}

/** O treino inteiro em uma linha: cada round e cada descanso com a largura do tempo que levam. */
const RoundsPlan = ({ config }: { readonly config: RoundsConfig }) => (
  <div className={styles.plan} aria-hidden="true">
    {Array.from({ length: config.rounds }, (_, index) => (
      <Fragment key={index}>
        {index > 0 && <span style={{ flexGrow: config.restSeconds }} />}
        <span className={styles.fight} style={{ flexGrow: config.fightSeconds }}>
          {index + 1}
        </span>
      </Fragment>
    ))}
  </div>
)
