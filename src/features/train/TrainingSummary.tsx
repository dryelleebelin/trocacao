import { navigate, paths } from "../../app/router.ts"
import { SiteHeader } from "../../app/SiteHeader.tsx"
import { training } from "../../app/training.ts"
import { formatClock, formatCount } from "../../config/format.ts"
import { totalSeconds } from "../../domain/rounds/config.ts"
import { Button } from "../../ui/Button.tsx"
import { usePageHeading } from "../../ui/usePageHeading.ts"
import type { TrainingSnapshot } from "./training.ts"
import styles from "./TrainPage.module.css"

export function TrainingSummary({ workout, hits }: TrainingSnapshot) {
  const { config, round, foughtBefore } = workout
  const planned = config.rounds * config.fightSeconds * 1000
  const complete = foughtBefore >= planned
  const title = complete ? "Treino completo" : `Treino encerrado no round ${round}`
  const heading = usePageHeading(title)

  return (
    <>
      <div className={styles.summary}>
        <SiteHeader />
        <h1 ref={heading} tabIndex={-1}>
          {title}
        </h1>
        <p>
          {complete
            ? `Do primeiro ao último sino, ${formatClock(totalSeconds(config) * 1000)} com os descansos.`
            : `Você lutou ${formatClock(foughtBefore)} dos ${formatClock(planned)} planejados.`}
        </p>
        <div className={styles.summaryActions}>
          <Button
            tone="gold"
            onClick={() => {
              training.close()
            }}
          >
            Treinar de novo
          </Button>
          <Button
            tone="cream"
            onClick={() => {
              navigate(paths.compose)
              training.close()
            }}
          >
            Voltar para Compor
          </Button>
        </div>
      </div>
      <dl className={styles.panel}>
        {[
          ["Rounds", formatCount(round)],
          ["Tempo de luta", formatClock(foughtBefore)],
          ["Golpes tocados", formatCount(hits)],
        ].map(([label, value]) => (
          <div key={label} className={styles.figure}>
            <dt className={styles.figureLabel}>{label}</dt>
            <dd className={styles.number}>{value}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
