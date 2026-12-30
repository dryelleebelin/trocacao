import type { Page } from "@playwright/test"
import { expect, test } from "./helpers.ts"

/** O anúncio escondido da tela Compor. O aviso de "guardado" é outro, e visível. */
const announcement = (page: Page) => page.locator("p.sr-only[role=status]")

/** Anota dentro da página os próximos tempos que acendem: espiar de fora pode perder algum. */
const readBeats = (page: Page, count: number): Promise<number[]> =>
  page.getByRole("grid").evaluate(
    (grid, count) =>
      new Promise<number[]>((resolve) => {
        const beats: number[] = []
        const look = () => {
          const text = grid.querySelector("[role=columnheader][data-now]")?.textContent ?? ""
          const beat = Number(/\d/.exec(text)?.[0])
          if (beat && beat !== beats.at(-1)) beats.push(beat)
          if (beats.length < count) requestAnimationFrame(look)
          else resolve(beats)
        }
        look()
      }),
    count,
  )

for (const [name, block] of [
  [
    "sem Web Audio",
    () => {
      Reflect.deleteProperty(window, "AudioContext")
    },
  ],
  [
    "com o som bloqueado pelo navegador",
    () => {
      class BlockedAudioContext extends AudioContext {
        override get state(): AudioContextState {
          return "suspended"
        }
        override resume(): Promise<void> {
          return new Promise(() => undefined)
        }
      }
      window.AudioContext = BlockedAudioContext
    },
  ],
] as const) {
  test(`${name}, avisa, e o combo e o treino seguem em silêncio`, async ({ page, browserName }) => {
    test.skip(
      browserName === "webkit" && name !== "sem Web Audio",
      "esta versão do WebKit não tem Web Audio para bloquear",
    )
    await page.addInitScript(block)
    await page.goto("/")
    await page.getByRole("switch", { name: "Contar quatro tempos antes" }).uncheck()
    await page.getByRole("button", { name: "Tocar" }).click()
    await expect(page.getByRole("alert")).toHaveText(
      "O navegador não liberou o som. O combo segue em silêncio.",
    )
    const beats = await readBeats(page, 4)
    const first = beats[0] ?? 0
    expect(beats).toEqual([0, 1, 2, 3].map((step) => ((first - 1 + step) % 8) + 1))
    await page.getByRole("button", { name: "Parar" }).click()

    await page.getByRole("link", { name: "Treinar" }).click()
    await page.getByRole("button", { name: "Começar" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Round 1 de 5")
    await expect(page.getByText("2:58")).toBeVisible()
  })
}

test("anuncia ao leitor de tela o que mudou em cada ação", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Arrumar o fluxo" }).click()
  await expect(announcement(page)).toContainText("Tempo 5 agora é joelho esquerdo.")
  await expect(announcement(page)).toContainText("7 golpes, e o quadril não para.")
  await page.getByRole("button", { name: "Completar o combo" }).click()
  await expect(announcement(page)).toContainText("Tempo 6 agora é cotovelo direito.")
  await page.getByRole("button", { name: "Limpar" }).click()
  await expect(announcement(page)).toHaveText("Monte um combo de oito tempos.")
  await page.getByRole("button", { name: "Desfazer" }).click()
  await expect(announcement(page)).toContainText("8 golpes, e o quadril não para.")
})

test("anuncia a mudança de fase do treino", async ({ page }) => {
  await page.goto("/treinar")
  await page.getByRole("button", { name: "Começar" }).click()
  await expect(announcement(page)).toContainText("Round 1")
  await page.getByRole("button", { name: "Pular" }).click()
  await expect(announcement(page)).toContainText("Descanso")
})

/** Quantas imagens diferentes o lutador mostra em três tempos do ritmo mais lento. */
async function countPoses(page: Page): Promise<number> {
  await page.goto("/")
  await page.getByRole("switch", { name: "Contar quatro tempos antes" }).uncheck()
  await page.getByRole("slider", { name: "Ritmo" }).fill("50")
  await page.getByRole("button", { name: "Tocar" }).click()
  await expect(page.locator("[role=columnheader][data-now]")).toHaveCount(1)
  return page.locator("canvas").evaluate(
    (canvas: HTMLCanvasElement) =>
      new Promise<number>((resolve) => {
        const seen = new Set<string>()
        const end = performance.now() + 3000
        const look = () => {
          seen.add(canvas.toDataURL())
          if (performance.now() < end) requestAnimationFrame(look)
          else resolve(seen.size)
        }
        look()
      }),
  )
}

test("com movimento reduzido, o lutador troca de pose sem transição", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  // Três segundos a 50 batidas passam por no máximo quatro tempos.
  expect(await countPoses(page)).toBeLessThanOrEqual(4)
  await page.emulateMedia({ reducedMotion: "no-preference" })
  expect(await countPoses(page)).toBeGreaterThan(8)
})

test("com movimento reduzido, arrumar não anima as casas", async ({ page }) => {
  const moving = () =>
    page.getByRole("grid").evaluate((grid) => grid.getAnimations({ subtree: true }).length)
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  await page.getByRole("button", { name: "Arrumar o fluxo" }).click()
  expect(await moving()).toBe(0)
})
