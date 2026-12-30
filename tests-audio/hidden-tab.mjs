// Mede o ritmo com a aba oculta de verdade. O Playwright simula foco e mantém toda página visível,
// então aqui o Chromium abre direto, e a página cobre a si mesma com uma segunda aba.
// O Firefox do Playwright não deixa nem assim: nele, só a medição com a página visível vale.
import { spawn } from "node:child_process"
import { mkdtempSync, rmSync } from "node:fs"
import { createServer } from "node:http"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { chromium } from "@playwright/test"
import { createServer as createVite } from "vite"

const SECONDS = Number(process.env.RHYTHM_SECONDS ?? 120)
const PORT = 4175
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const flags = (profile) => [
  `--user-data-dir=${profile}`,
  "--no-first-run",
  "--no-default-browser-check",
  "--autoplay-policy=no-user-gesture-required",
  "--disable-popup-blocking",
  "--mute-audio",
  // Só abre páginas deste computador, e o isolamento falha em cópias do navegador.
  "--no-sandbox",
]

async function measure(busy) {
  const profile = mkdtempSync(join(tmpdir(), "trocacao-ritmo-"))

  let deliver
  const delivered = new Promise((resolve) => (deliver = resolve))
  const receiver = createServer((request, response) => {
    let body = ""
    request.on("data", (chunk) => (body += chunk))
    request.on("end", () => {
      response.end()
      if (body) deliver(body)
    })
  }).listen(0)
  const { port } = receiver.address()

  const query = new URLSearchParams({ seconds: SECONDS, report: `http://localhost:${port}` })
  if (busy) query.set("busy", "")
  const page = `http://localhost:${PORT}/tests-audio/?${query}`
  const browser = spawn(chromium.executablePath(), [...flags(profile), page], { stdio: "ignore" })

  const body = await Promise.race([
    delivered,
    sleep((SECONDS + 60) * 1000).then(() => "sem resposta"),
  ])
  browser.kill()
  receiver.close()
  await sleep(1500)
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 })

  const condition = busy ? "aba oculta e processador ocupado" : "aba oculta"
  try {
    return { navegador: "chromium", condição: condition, ...JSON.parse(body) }
  } catch {
    return { navegador: "chromium", condição: condition, erro: body }
  }
}

const vite = await createVite({
  // Sem vigiar arquivos: salvar o código no meio da medição recarregaria a página e a zeraria.
  server: { port: PORT, strictPort: true, hmr: false, watch: null },
  logLevel: "error",
})
await vite.listen()
// As duas juntas, em navegadores separados: uma pesa na outra, e isso só deixa a prova mais dura.
const results = await Promise.all([measure(false), measure(true)])
await vite.close()

for (const result of results) console.log(JSON.stringify(result))
const failed = results.filter(
  ({ erro, hidden, worstHeard, smallestMargin, missed, unheard }) =>
    erro ||
    !(
      hidden > 0.9 &&
      worstHeard <= 5 &&
      smallestMargin > 0 &&
      missed.length === 0 &&
      unheard.length === 0
    ),
)
process.exit(failed.length > 0 ? 1 : 0)
