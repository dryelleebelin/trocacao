const count = new Intl.NumberFormat("pt-BR")

export const formatCount = (value: number): string => count.format(value)

/** "2:05". Arredonda para cima: o relógio só mostra zero quando acabou. */
export function formatClock(ms: number): string {
  const total = Math.ceil(ms / 1000)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`
}

/** "1 hora e 5 minutos", "18 minutos e 45 segundos". */
export function formatDuration(seconds: number): string {
  const total = Math.round(seconds)
  const parts = [
    plural(Math.floor(total / 3600), "hora"),
    plural(Math.floor((total % 3600) / 60), "minuto"),
    plural(total % 60, "segundo"),
  ].filter((part) => part !== null)
  if (parts.length === 0) return "0 segundos"
  return new Intl.ListFormat("pt-BR", { type: "conjunction" }).format(parts)
}

const plural = (value: number, unit: string): string | null =>
  value === 0 ? null : `${value} ${unit}${value === 1 ? "" : "s"}`
