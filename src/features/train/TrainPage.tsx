import { useEffect } from "react"
import { training, useTraining } from "../../app/training.ts"
import { TrainingRun } from "./TrainingRun.tsx"
import { TrainingSetup } from "./TrainingSetup.tsx"
import { TrainingSummary } from "./TrainingSummary.tsx"

export function TrainPage() {
  const snapshot = useTraining()

  // Sair da tela pausa. Na volta, o treino está onde parou.
  useEffect(
    () => () => {
      training.pause()
    },
    [],
  )

  if (!snapshot) return <TrainingSetup />
  if (snapshot.workout.phase === "done") return <TrainingSummary {...snapshot} />
  return <TrainingRun workout={snapshot.workout} />
}
