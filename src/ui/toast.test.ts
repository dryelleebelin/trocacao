import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { dismissToast, setStandingToast, showToast, toastStore } from "./toast.ts"

const message = () => toastStore.getSnapshot()?.message
const standing = { message: "Saiu uma versão nova.", action: { label: "Atualizar", run: vi.fn() } }

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  setStandingToast(null)
  dismissToast()
  vi.useRealTimers()
})

test("aviso simples some sozinho, e o que tem ação fica", () => {
  showToast("Link copiado.")
  vi.advanceTimersByTime(5000)
  expect(message()).toBeUndefined()
  showToast("Combo apagado.", { label: "Desfazer", run: vi.fn() })
  vi.advanceTimersByTime(60_000)
  expect(message()).toBe("Combo apagado.")
})

test("o recado permanente cede a vez e volta depois", () => {
  setStandingToast(standing)
  showToast("Link copiado.")
  expect(message()).toBe("Link copiado.")
  vi.advanceTimersByTime(5000)
  expect(message()).toBe("Saiu uma versão nova.")
})

test("fechar o recado permanente o dispensa de vez", () => {
  setStandingToast(standing)
  dismissToast()
  showToast("Link copiado.")
  dismissToast()
  expect(message()).toBeUndefined()
})
