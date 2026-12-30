import type { Combo } from "../../domain/combo/combo.ts"
import { sideOf, strikeOf } from "../../domain/combo/weapons.ts"
import styles from "./ComboStrip.module.css"

/** A grade em miniatura: a altura diz o golpe, e a cor, o lado. O texto ao lado diz o mesmo. */
export const ComboStrip = ({ combo }: { readonly combo: Combo }) => (
  <span className={styles.strip} aria-hidden="true">
    {combo.steps.map((step, index) => (
      <span
        key={index}
        data-strike={step === null ? undefined : strikeOf(step)}
        data-side={step === null ? undefined : sideOf(step, combo.stance)}
      />
    ))}
  </span>
)
