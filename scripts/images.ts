/** Gera os ícones e a imagem de compartilhamento em `public/`. Rode com `npm run images`. */
import { readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { chromium } from "@playwright/test"
import { drawFighter } from "../src/fighter/draw.ts"
import { brand } from "../src/config/brand.ts"
import { INITIAL_COMBO } from "../src/domain/combo/combo.ts"
import { WEAPONS, sideOf } from "../src/domain/combo/weapons.ts"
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
function kickMarkup(): string {
  const context = new SvgContext()
  drawFighter(context as unknown as CanvasRenderingContext2D, {
    width: 1000,
    height: 1000,
    stance: "orthodox",
    frame: { weapon: "kickR", progress: 0.35 },
    trail: false,
  })
  return context.markup
}

const kick = (viewBox: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${SATIN}
    <rect width="512" height="512" fill="url(#satin)"/>
    <svg width="512" height="512" viewBox="${viewBox}">${kickMarkup()}</svg>
  </svg>`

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

/** A imagem que aparece quando alguém manda o link: a marca, o lutador e o combo inicial. */
function shareImage(): string {
  const font = readFileSync(
    fileURLToPath(
      import.meta.resolve("@fontsource-variable/anybody/files/anybody-latin-wdth-normal.woff2"),
    ),
  ).toString("base64")
  const { steps, stance } = INITIAL_COMBO
  const cells = WEAPONS.flatMap((weapon) =>
    steps.map((step) => `<i class="${step === weapon ? sideOf(weapon, stance) : ""}"></i>`),
  )
  return `<style>
    @font-face { font-family: Anybody; src: url(data:font/woff2;base64,${font}); font-weight: 100 900; font-stretch: 50% 150%; }
    body { margin: 0; width: 1200px; height: 630px; position: relative; overflow: hidden; color: #fff6e6; font-family: Anybody;
      background: linear-gradient(105deg, #a50d15 0, #d81f22 22%, #b81018 41%, #e2302b 63%, #b30f17 82%, #c4121a); }
    h1 { position: absolute; left: 56px; top: 44px; margin: 0; font-size: 82px; font-weight: 900; font-stretch: 150%; letter-spacing: -.045em; line-height: 1; }
    p { position: absolute; left: 60px; top: 148px; width: 600px; margin: 0; font-size: 40px; font-weight: 700; line-height: 1.15; }
    svg { position: absolute; right: -14px; top: 0; }
    div { position: absolute; inset: 282px 470px 0 0; padding: 30px 30px 34px 56px; box-sizing: border-box; background: #7c080e; display: grid; gap: 6px; grid-template-columns: repeat(8, 1fr); }
    i { border-radius: 4px; background: #a5141c; }
    .left { background: #ffd45c; border-radius: 14px 4px 4px 14px; }
    .right { background: #fff6e6; border-radius: 4px 14px 14px 4px; }
  </style>
  <h1>${brand.name}</h1><p>${brand.tagline}</p>
  <div>${cells.join("")}</div>
  <svg width="500" height="630" viewBox="70 10 860 1000" preserveAspectRatio="xMidYMax meet">${kickMarkup()}</svg>`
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

await page.setViewportSize({ width: 1200, height: 630 })
await page.setContent(shareImage())
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: fileURLToPath(new URL("og.png", PUBLIC)) })
await browser.close()
