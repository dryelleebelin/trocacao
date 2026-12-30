import type { Combo } from "../../domain/combo/combo.ts"
import { sideOf } from "../../domain/combo/weapons.ts"
import styles from "./ComboStrip.module.css"

/** O desenho do combo: esquerda em cima, direita embaixo. O texto ao lado diz o mesmo. */
export const ComboStrip = ({ combo }: { readonly combo: Combo }) => (
  <span className={styles.strip} aria-hidden="true">
    {combo.steps.map((step, index) => (
      <span key={index} data-side={step === null ? "rest" : sideOf(step, combo.stance)} />
    ))}
  </span>
)
