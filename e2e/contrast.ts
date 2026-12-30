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

type Point = readonly [number, number]

/** Compara pontos de uma captura: o que desenha o controle contra o que está ao lado dele. */
async function measurePoints(
  page: Page,
  pairs: readonly { name: string; front: Point; back: Point }[],
): Promise<{ name: string; ratio: number }[]> {
  // Só o retângulo que contém os pontos: capturar a tela inteira a cada foco é lento.
  const xs = pairs.flatMap(({ front, back }) => [front[0], back[0]])
  const ys = pairs.flatMap(({ front, back }) => [front[1], back[1]])
  const [x, y] = [Math.min(...xs), Math.min(...ys)]
  const clip = { x, y, width: Math.max(...xs) - x + 1, height: Math.max(...ys) - y + 1 }
  const image = (await page.screenshot({ clip })).toString("base64")
  return page.evaluate(
    async ({ image, pairs, clip }) => {
      const bytes = Uint8Array.from(atob(image), (character) => character.charCodeAt(0))
      const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }))
      const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d", {
        willReadFrequently: true,
      })
      if (!context) throw new Error("sem canvas")
      context.drawImage(bitmap, 0, 0)
      const luminanceAt = ([x, y]: readonly [number, number]) => {
        const [red = 0, green = 0, blue = 0] = [
          ...context.getImageData(x - clip.x, y - clip.y, 1, 1).data,
        ]
          .slice(0, 3)
          .map((value) =>
            value <= 10.31 ? value / 3294.6 : ((value / 255 + 0.055) / 1.055) ** 2.4,
          )
        return 0.2126 * red + 0.7152 * green + 0.0722 * blue
      }
      return pairs.map(({ name, front, back }) => {
        const [a, b] = [luminanceAt(front), luminanceAt(back)]
        const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
        return { name, ratio: Math.round(ratio * 100) / 100 }
      })
    },
    { image, pairs, clip },
  )
}

/** Casas, golpes, sinal de trava, régua, chaves e botões de contorno: 3:1 com o que os cerca. */
export async function expectControlContrast(page: Page): Promise<void> {
  const pairs = await page.evaluate(() => {
    const found: { name: string; front: [number, number]; back: [number, number] }[] = []
    const visible = (selector: string) =>
      [...document.querySelectorAll<HTMLElement>(selector)].filter((element) => {
        const { left, top, right, bottom, width } = element.getBoundingClientRect()
        const inside = left >= 3 && top >= 3 && right <= innerWidth - 3 && bottom <= innerHeight - 3
        if (!inside || width < 4) return false
        const hit = document.elementFromPoint((left + right) / 2, (top + bottom) / 2)
        return hit !== null && (element.contains(hit) || hit.contains(element))
      })
    const nameOf = (element: HTMLElement) =>
      element.getAttribute("aria-label") ?? (element.textContent.trim() || element.tagName)

    // Contorno: o primeiro pixel de dentro contra o vizinho de fora, no meio do lado esquerdo.
    const outlined =
      "[role=grid] button, main button:not(:disabled), input[type=text], input[type=search], [role=switch], label:has(input[type=radio])"
    for (const element of visible(outlined)) {
      const { backgroundColor, boxShadow } = getComputedStyle(element)
      // Botão só de texto não tem contorno: vale o contraste do texto.
      if (backgroundColor === "rgba(0, 0, 0, 0)" && boxShadow === "none") continue
      const { left, top, height } = element.getBoundingClientRect()
      const y = Math.round(top + height / 2)
      // A casa com trava tem um contorno escuro por dentro: quem a separa da grade é o golpe.
      const inset = nameOf(element).endsWith("trava") ? 7 : 0
      found.push({
        name: nameOf(element),
        front: [Math.round(left) + inset, y],
        back: [Math.round(left) - 2, y],
      })
    }
    // Trava: o xis e o contorno escuro contra o preenchimento do golpe.
    for (const element of visible('[role=grid] button[aria-label$="trava"]')) {
      const { left, top, width, height } = element.getBoundingClientRect()
      const y = Math.round(top + height / 2)
      const fill: [number, number] = [Math.round(left) + 7, y]
      found.push(
        { name: "sinal de trava", front: [Math.round(left + width / 2), y], back: fill },
        { name: "contorno de trava", front: [Math.round(left) + 2, y], back: fill },
      )
    }
    // Régua: o trilho, perto da ponta, e o botão contra o que está acima deles.
    for (const element of visible("input[type=range]")) {
      const { left, top, width, height } = element.getBoundingClientRect()
      const input = element as HTMLInputElement
      const share = (+input.value - +input.min) / (+input.max - +input.min)
      const y = Math.round(top + height / 2)
      const thumb = Math.round(left + 13 + (width - 26) * share)
      const end = Math.round(share > 0.5 ? left + 4 : left + width - 4)
      found.push(
        { name: "trilho da régua", front: [end, y], back: [end, y - 8] },
        { name: "botão da régua", front: [thumb, y], back: [thumb, y - 18] },
      )
    }
    return found
  })
  expect(pairs.length).toBeGreaterThan(0)
  const measures = await measurePoints(page, pairs)
  expect(measures.filter(({ ratio }) => ratio < 3)).toEqual([])
}

/**
 * Passa pelos controles com Tab e confere o contorno do foco contra o fundo, nos quatro lados. Um
 * lado pode encostar em outro controle claro, como a ponta da régua; os outros três, não.
 */
export async function expectFocusContrast(page: Page, stops: number): Promise<void> {
  const seen = new Set<string>()
  for (let stop = 0; stop < stops; stop++) {
    await page.keyboard.press("Tab")
    const ring = await page.evaluate(() => {
      const element = document.activeElement
      if (!element || element === document.body) return null
      const { outlineOffset, outlineWidth } = getComputedStyle(element)
      const { left, top, right, bottom } = element.getBoundingClientRect()
      const width = parseFloat(outlineWidth)
      const line = parseFloat(outlineOffset) + width / 2
      const [x, y] = [Math.round((left + right) / 2), Math.round((top + bottom) / 2)]
      const sides = (
        [
          [x, top, 0, -1],
          [x, bottom, 0, 1],
          [left, y, -1, 0],
          [right, y, 1, 0],
        ] as const
      ).map(([startX, startY, stepX, stepY]) => {
        const at = (distance: number): [number, number] => [
          Math.floor(startX + stepX * distance),
          Math.floor(startY + stepY * distance),
        ]
        return { front: at(line), back: at(line + width / 2 + 2) }
      })
      return {
        name: element.getAttribute("aria-label") ?? element.textContent.trim(),
        width,
        sides,
      }
    })
    if (!ring || seen.has(ring.name)) continue
    const { width, height } = page.viewportSize() ?? { width: 0, height: 0 }
    const visible = ring.sides.filter(
      ({ back: [x, y] }) => x >= 0 && y >= 0 && x < width && y < height,
    )
    if (visible.length < 4 || ring.width === 0) continue
    seen.add(ring.name)
    const measures = await measurePoints(
      page,
      visible.map((side) => ({ name: ring.name, ...side })),
    )
    const clear = measures.filter(({ ratio }) => ratio >= 3)
    expect
      .soft(clear.length, `foco em ${ring.name}: ${JSON.stringify(measures)}`)
      .toBeGreaterThanOrEqual(3)
  }
  expect(seen.size).toBeGreaterThan(1)
}
