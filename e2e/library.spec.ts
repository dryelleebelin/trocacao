import type { Page } from "@playwright/test"
import {
  expect,
  expectNoAxeViolations,
  expectNoHorizontalScroll,
  readSteps,
  test,
} from "./helpers.ts"

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true })

async function saveAs(page: Page, name: string, submit = "Guardar"): Promise<void> {
  await button(page, "Guardar").click()
  const dialog = page.getByRole("dialog", { name: "Guardar combo" })
  await dialog.getByRole("textbox", { name: "Nome" }).fill(name)
  await dialog.getByRole("button", { name: submit, exact: true }).click()
  await expect(dialog).toBeHidden()
}

const openLibrary = async (page: Page) => {
  await page.getByRole("link", { name: "Combos" }).click()
  await expect(page.getByRole("heading", { name: "Meus combos" })).toBeFocused()
}

test("guarda, recarrega, busca, duplica, renomeia, apaga e desfaz", async ({ page }) => {
  await page.goto("/")
  await saveAs(page, "Combinação de terça")
  await openLibrary(page)
  await page.reload()

  const items = page.getByRole("listitem")
  await expect(items).toHaveCount(1)
  await expect(items).toContainText("7 golpes, trava no tempo 5. 96 batidas por minuto")

  await button(page, "Duplicar Combinação de terça").click()
  await button(page, "Renomear Combinação de terça (2)").click()
  await page.getByRole("textbox", { name: "Nome" }).fill("Saco pesado")
  await page.keyboard.press("Enter")
  await expect(items).toHaveCount(2)

  await page.getByRole("searchbox").fill("COMBINACAO")
  await expect(items).toHaveCount(1)
  await expect(page.getByText("1 de 2 combos")).toBeVisible()
  await page.getByRole("searchbox").fill("nada disso")
  await expect(page.getByText("Nenhum combo com esse nome.")).toBeVisible()
  await page.getByRole("searchbox").fill("")

  await button(page, "Apagar Saco pesado").click()
  await expect(items).toHaveCount(1)
  await expect(button(page, "Combinação de terça")).toBeFocused()
  await button(page, "Desfazer").click()
  await expect(items).toHaveCount(2)
  await expect(items.first()).toContainText("Saco pesado")
})

test("abre um combo guardado, atualiza no lugar e guarda outro como novo", async ({ page }) => {
  await page.goto("/")
  await saveAs(page, "Meu combo")
  await button(page, "Arrumar o fluxo").click()
  await saveAs(page, "Meu combo", "Atualizar")
  await button(page, "Limpar").click()
  await openLibrary(page)
  await expect(page.getByRole("listitem")).toHaveCount(1)
  await expect(page.getByRole("listitem")).toContainText("sem trava")

  await button(page, "Meu combo").click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("7 golpes, e o quadril não para")
  await saveAs(page, "Meu combo", "Guardar como novo")
  await openLibrary(page)
  await expect(button(page, "Meu combo (2)")).toBeVisible()
})

test("lembra o combo e os ajustes ao voltar", async ({ page }) => {
  await page.goto("/")
  await button(page, "Arrumar o fluxo").click()
  await page.getByRole("switch", { name: "Metrônomo" }).check()
  await page.reload()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("7 golpes, e o quadril não para")
  await expect(page.getByRole("switch", { name: "Metrônomo" })).toBeChecked()
})

test("sem armazenamento, avisa e o resto continua", async ({ page }) => {
  await page.addInitScript(() => {
    const blocked = () => {
      throw new DOMException("bloqueado", "SecurityError")
    }
    Object.defineProperty(window, "indexedDB", { get: blocked })
    Object.defineProperty(window, "localStorage", { get: blocked })
  })
  await page.goto("/")
  await button(page, "Arrumar o fluxo").click()
  expect((await readSteps(page))[4]).toBe("Joelho esquerdo")
  await expect(button(page, "Guardar")).toBeDisabled()
  await openLibrary(page)
  await expect(page.getByText("não deixa guardar nada no aparelho")).toBeVisible()
})

test("Meus combos sem rolagem lateral e sem violações do axe, vazia e com combos", async ({
  page,
}) => {
  await page.goto("/combos")
  await expect(page.getByText("Nenhum combo guardado ainda.")).toBeVisible()
  await expectNoAxeViolations(page)
  await button(page, "Compor um combo").click()
  await saveAs(page, "Um nome bem comprido, daqueles que ocupam duas linhas no celular")
  await openLibrary(page)
  await expectNoAxeViolations(page)
  await expectNoHorizontalScroll(page)
  await page.getByRole("button", { name: /^Renomear/ }).click()
  await expectNoAxeViolations(page)
})

test("endereço que não existe tem tela própria e caminho de volta", async ({ page }) => {
  await page.goto("/nao-existe")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Este golpe passou no vazio")
  await expect(page).toHaveTitle("Página não encontrada | Trocação")
  await expectNoAxeViolations(page)
  await expectNoHorizontalScroll(page)
  await button(page, "Ir para Compor").click()
  await expect(page).toHaveURL("/")
  await page.goBack()
  await expect(page).toHaveURL("/nao-existe")
})
