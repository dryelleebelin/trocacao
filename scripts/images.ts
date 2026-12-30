/** Gera os ícones em `public/`. Rode com `npm run images` quando o desenho ou as cores mudarem. */
import { writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { chromium } from "@playwright/test"
import { drawFighter } from "../src/fighter/draw.ts"
import { SvgContext } from "./svg-context.ts"

const PUBLIC = new URL("../public/", import.meta.url)

const SATIN = `
  <defs>
    <linearGradient id="satin" x1="0" y1=".37" x2="1" y2=".63">
      <stop offset="0" stop-color="#a50d15"/>
      <stop offset=".22" stop-color="#d81f22"/>
      <stop offset=".41" stop-color="#b81018"/>
      <stop offset=".63" stop-color="#e2302b"/>
      <stop offset=".82" stop-color="#b30f17"/>
      <stop offset="1" stop-color="#c4121a"/>
    </linearGradient>
  </defs>`

/** O chute alto: é a silhueta que diz Muay Thai de longe. */
function kick(viewBox: string): string {
  const context = new SvgContext()
  drawFighter(context as unknown as CanvasRenderingContext2D, {
    width: 1000,
    height: 1000,
    stance: "orthodox",
    frame: { weapon: "kickR", progress: 0.35 },
    trail: false,
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${SATIN}
    <rect width="512" height="512" fill="url(#satin)"/>
    <svg width="512" height="512" viewBox="${viewBox}">${context.markup}</svg>
  </svg>`
}

/** Em 16 px o lutador vira borrão. Na aba ficam as casas da grade, um lado e depois o outro. */
function pads(): string {
  const pad = (column: number, row: number) => {
    const lit = (column + row) % 2 === 0
    const fill = !lit ? "#7c080e" : row === 0 ? "#ffd45c" : "#fff6e6"
    return `<rect x="${64 + column * 132}" y="${84 + row * 176}" width="120" height="164" rx="14" fill="${fill}"/>`
  }
  const all = [0, 1].flatMap((row) => [0, 1, 2].map((column) => pad(column, row)))
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="96" fill="#c4121a"/>${all.join("")}</svg>\n`
}

const CLOSE = "60 20 900 900"
/** O Android recorta o ícone: tudo o que importa cabe no círculo central. */
const SAFE = "-90 -130 1200 1200"

writeFileSync(new URL("favicon.svg", PUBLIC), pads())

const browser = await chromium.launch()
const page = await browser.newPage()
for (const [name, size, svg] of [
  ["icon-192.png", 192, kick(CLOSE)],
  ["icon-512.png", 512, kick(CLOSE)],
  ["icon-maskable-512.png", 512, kick(SAFE)],
  ["apple-touch-icon.png", 180, kick(CLOSE)],
] as const) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>body{margin:0}svg{display:block}</style>${svg}`)
  await page.screenshot({ path: fileURLToPath(new URL(name, PUBLIC)) })
}
await browser.close()
