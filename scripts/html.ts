import type { Plugin } from "vite"
import { brand } from "../src/config/brand.ts"

/** A Vercel informa o domínio de produção no build. Fora dela, vale `SITE_URL`. */
function siteUrl(): string | null {
  const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL } = process.env
  if (SITE_URL) return SITE_URL.replace(/\/$/, "")
  return VERCEL_PROJECT_PRODUCTION_URL ? `https://${VERCEL_PROJECT_PRODUCTION_URL}` : null
}

const meta = (attribute: "name" | "property", key: string, content: string) => ({
  tag: "meta",
  attrs: { [attribute]: key, content },
})

/** Título e descrição vêm de `brand.ts`, para a marca morar em um lugar só. */
export const html = (): Plugin => ({
  name: "trocacao:html",
  transformIndexHtml: {
    order: "post",
    handler: (source) => {
      const url = siteUrl()
      const tags = [
        meta("name", "description", brand.description),
        meta("property", "og:type", "website"),
        meta("property", "og:locale", "pt_BR"),
        meta("property", "og:site_name", brand.name),
        meta("property", "og:title", brand.title),
        meta("property", "og:description", brand.description),
        meta("name", "twitter:card", "summary_large_image"),
        // Quem lê a imagem exige o endereço completo. Sem ele, melhor não prometer imagem.
        ...(url
          ? [
              meta("property", "og:url", `${url}/`),
              meta("property", "og:image", `${url}/og.png`),
              meta("property", "og:image:width", "1200"),
              meta("property", "og:image:height", "630"),
              meta("property", "og:image:alt", brand.imageAlt),
              { tag: "link", attrs: { rel: "canonical", href: `${url}/` } },
            ]
          : []),
      ].map((tag) => ({ ...tag, injectTo: "head" as const }))
      return { html: source.replace(/<title>.*<\/title>/, `<title>${brand.title}</title>`), tags }
    },
  },
})
