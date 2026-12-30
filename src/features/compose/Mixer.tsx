import { useId, type ReactNode } from "react"
import { setPreferences, usePreferences } from "../../app/preferences.ts"
import { stanceLabels } from "../../config/labels.ts"
import type { Stance } from "../../domain/combo/weapons.ts"
import { Switch } from "../../ui/Switch.tsx"
import styles from "./Mixer.module.css"

type MixerProps = {
  readonly stance: Stance
  readonly onStanceChange: (stance: Stance) => void
  /** O que dá para fazer com o combo pronto: guardar e compartilhar. */
  readonly children: ReactNode
}

const STANCES: readonly Stance[] = ["orthodox", "southpaw"]

export function Mixer({ stance, onStanceChange, children }: MixerProps) {
  const id = useId()
  const { volume, metronome, countIn } = usePreferences()

  return (
    <section className={styles.mixer} aria-label="Base e som">
      <fieldset className={styles.stance}>
        <legend>Base</legend>
        {STANCES.map((option) => (
          <label key={option}>
            <input
              type="radio"
              name={`${id}-stance`}
              checked={stance === option}
              onChange={() => {
                onStanceChange(option)
              }}
            />
            <span>{stanceLabels[option]}</span>
          </label>
        ))}
      </fieldset>
      <Switch
        label="Metrônomo"
        checked={metronome}
        onChange={(enabled) => {
          setPreferences({ metronome: enabled })
        }}
      />
      <Switch
        label="Contar quatro tempos antes"
        checked={countIn}
        onChange={(enabled) => {
          setPreferences({ countIn: enabled })
        }}
      />
      <div className={styles.volume}>
        <label htmlFor={`${id}-volume`}>Volume</label>
        <input
          id={`${id}-volume`}
          type="range"
          min={0}
          max={100}
          value={volume}
          aria-valuetext={`${volume}%`}
          onChange={(event) => {
            setPreferences({ volume: event.target.valueAsNumber })
          }}
        />
      </div>
      <div className={styles.keep}>{children}</div>
      <p className={styles.disclaimer}>
        A regra do fluxo é uma orientação e não substitui o seu treinador.
      </p>
    </section>
  )
}
