import { expect, type Page } from "@playwright/test"
import { WIDTHS } from "./helpers.ts"

type Measure = { readonly ratio: number; readonly text: string }

/**
 * O axe não mede texto sobre gradiente. Aqui cada trecho de texto é comparado com o pixel mais
 * desfavorável que fica atrás dele, em uma captura feita sem as letras.
 */
export async function expectTextContrast(page: Page, widths = WIDTHS): Promise<void> {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 })
    const measures = await measure(page)
    expect(measures.length).toBeGreaterThan(0)
    const low = measures.filter(({ ratio }) => ratio < 4.5)
    expect(low, `contraste em ${width} px`).toEqual([])
  }
}

/** A política de segurança proíbe injetar `<style>`, e com razão. A folha construída passa. */
const setTestStyles = (page: Page, css: string) =>
  page.evaluate((text) => {
    const sheet = new CSSStyleSheet()
    sheet.replaceSync(text)
    document.adoptedStyleSheets = [sheet]
  }, css)

async function measure(page: Page): Promise<Measure[]> {
  // A troca de fonte muda a posição do texto entre a leitura e a captura.
  await page.evaluate(async () => {
    await document.fonts.ready
  })
  // O que é fixo cobriria outros textos na captura da página inteira.
  await page.evaluate(() => {
    for (const element of document.querySelectorAll<HTMLElement>("main *")) {
      if (getComputedStyle(element).position === "fixed") element.dataset.unfixed = ""
    }
  })
  await setTestStyles(page, "[data-unfixed] { position: static !important }")

  const texts = await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    const found: { text: string; color: string; box: [number, number, number, number] }[] = []
    while (walker.nextNode()) {
      const node = walker.currentNode
      const parent = node.parentElement
      const text = node.textContent?.trim()
      if (!text || !parent || parent.closest(".sr-only, :disabled, script, style")) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const { left, top, width, height } of range.getClientRects()) {
        if (width < 2 || height < 2) continue
        found.push({
          text,
          color: getComputedStyle(parent).color,
          box: [left + scrollX, top + scrollY, width, height],
        })
      }
    }
    return found
  })

  await setTestStyles(
    page,
    `[data-unfixed] { position: static !important }
     * { color: transparent !important; transition: none !important }`,
  )
  const image = (await page.screenshot({ fullPage: true })).toString("base64")
  await setTestStyles(page, "")

  return page.evaluate(
    async ({ image, texts }) => {
      const bytes = Uint8Array.from(atob(image), (character) => character.charCodeAt(0))
      const blob = new Blob([bytes], { type: "image/png" })
      const bitmap = await createImageBitmap(blob)
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
      const context = canvas.getContext("2d", { willReadFrequently: true })
      if (!context) throw new Error("sem canvas")
      context.drawImage(bitmap, 0, 0)

      const channel = (value: number) =>
        value <= 10.31 ? value / 3294.6 : ((value / 255 + 0.055) / 1.055) ** 2.4
      const luminance = ([red = 0, green = 0, blue = 0]: ArrayLike<number> & Iterable<number>) =>
        0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)

      return texts.map(({ text, color, box }) => {
        const front = luminance((color.match(/[\d.]+/g) ?? []).map(Number))
        const { data } = context.getImageData(...box)
        let ratio = 21
        for (let index = 0; index < data.length; index += 12) {
          const back = luminance(data.subarray(index - (index % 4), index - (index % 4) + 3))
          const [light, dark] = front > back ? [front, back] : [back, front]
          ratio = Math.min(ratio, (light + 0.05) / (dark + 0.05))
        }
        return { text, ratio: Math.round(ratio * 100) / 100 }
      })
    },
    { image, texts },
  )
}
