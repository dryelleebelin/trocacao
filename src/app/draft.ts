import { decodeCombo, encodeCombo } from "../domain/combo/link.ts"
import type { Draft } from "../features/compose/combo-state.ts"
import { readLocal, writeLocal } from "../storage/local.ts"

type StoredDraft = { readonly code: string; readonly savedId: string | null }

const isStoredDraft = (value: unknown): value is StoredDraft => {
  if (typeof value !== "object" || value === null) return false
  const { code, savedId } = value as Record<string, unknown>
  return typeof code === "string" && (savedId === null || typeof savedId === "string")
}

/** O combo em que a pessoa estava mexendo, para fechar e abrir não perder nada. */
export function readDraft(): Draft | null {
  const stored = readLocal("draft", isStoredDraft)
  const decoded = stored && decodeCombo(stored.code)
  return decoded?.ok ? { combo: decoded.combo, savedId: stored?.savedId ?? null } : null
}

export const writeDraft = ({ combo, savedId }: Draft): void => {
  writeLocal("draft", { code: encodeCombo(combo), savedId } satisfies StoredDraft)
}

/** Para quando o combo aberto é a causa do erro. Os guardados não são tocados. */
export const forgetDraft = (): void => {
  writeLocal("draft", null)
}
