/**
 * Diz ao buscador qual é o endereço oficial da página, sem o combo que o link carrega. As telas saem
 * do mesmo HTML, então isso não pode ficar fixo nele: Treinar e Combos apontariam para o início.
 */
export function setCanonical(path: string): void {
  const site = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.content
  let link = document.querySelector<HTMLLinkElement>("link[rel=canonical]")
  if (!link) {
    link = document.createElement("link")
    link.rel = "canonical"
    document.head.append(link)
  }
  link.href = new URL(path, site ?? window.location.origin).href
}
