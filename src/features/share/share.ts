import { brand } from "../../config/brand.ts"
import type { Combo } from "../../domain/combo/combo.ts"
import { encodeCombo } from "../../domain/combo/link.ts"
import { LINK_PARAM } from "./arrival.ts"

export const shareUrl = (combo: Combo, origin = window.location.origin): string =>
  `${origin}/?${LINK_PARAM}=${encodeCombo(combo)}`

export type ShareResult = "shared" | "copied" | "cancelled" | "failed"

/** O menu de compartilhar do aparelho. Onde ele não existe ou recusa, copia o link. */
export async function shareCombo(combo: Combo, name?: string): Promise<ShareResult> {
  const url = shareUrl(combo)
  // Navegadores antigos e páginas sem HTTPS não têm estas funções, embora os tipos digam que sim.
  const { share, clipboard } = navigator as Partial<Navigator>
  if (share) {
    try {
      await share.call(navigator, { title: name ?? brand.name, url })
      return "shared"
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled"
    }
  }
  try {
    if (!clipboard) return "failed"
    await clipboard.writeText(url)
    return "copied"
  } catch {
    return "failed"
  }
}
