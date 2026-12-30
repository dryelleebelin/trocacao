import { beforeEach, expect, test } from "vitest"
import { INITIAL_COMBO } from "../domain/combo/combo.ts"
import {
  Library,
  NAME_LIMIT,
  searchCombos,
  type RecordStore,
  type SavedRecord,
} from "./saved-combos.ts"

let records: Map<string, SavedRecord>
let clock: number
let library: Library

const memory = (): RecordStore => ({
  all: () => Promise.resolve([...records.values()]),
  put: (record) => Promise.resolve(void records.set(record.id, record)),
  remove: (id) => Promise.resolve(void records.delete(id)),
})

beforeEach(async () => {
  records = new Map()
  clock = 1000
  library = new Library(memory(), () => clock++)
  await library.load()
})

const names = () => library.getSnapshot().combos.map(({ name }) => name)

test("guarda, atualiza no lugar e mostra o mais recente primeiro", async () => {
  const first = await library.save("Aquecimento", INITIAL_COMBO)
  await library.save("Saco pesado", INITIAL_COMBO)
  expect(names()).toEqual(["Saco pesado", "Aquecimento"])

  await library.save("Aquecimento longo", { ...INITIAL_COMBO, bpm: 120 }, first.id)
  expect(names()).toEqual(["Aquecimento longo", "Saco pesado"])
  expect(library.find(first.id)?.combo.bpm).toBe(120)
  expect(library.find(first.id)?.createdAt).toBe(first.createdAt)
})

test("guarda o combo no código com versão", async () => {
  const { id } = await library.save("Aquecimento", INITIAL_COMBO)
  expect(records.get(id)?.code).toBe("112726018o096")
})

test("renomear não muda a ordem", async () => {
  const first = await library.save("A", INITIAL_COMBO)
  await library.save("B", INITIAL_COMBO)
  await library.rename(first, "  Outro   nome ")
  expect(names()).toEqual(["B", "Outro nome"])
})

test("nome vazio ganha um nome, e nome longo é cortado", async () => {
  expect((await library.save("   ", INITIAL_COMBO)).name).toBe("Combo sem nome")
  expect((await library.save("a".repeat(200), INITIAL_COMBO)).name).toHaveLength(NAME_LIMIT)
})

test("nome repetido ganha um número ao duplicar e ao guardar como novo, mesmo no limite", async () => {
  const original = await library.save("Aquecimento", INITIAL_COMBO)
  const copy = await library.duplicate(original)
  const second = await library.duplicate(copy)
  expect([copy.name, second.name]).toEqual(["Aquecimento (2)", "Aquecimento (3)"])
  expect((await library.save("Aquecimento", INITIAL_COMBO)).name).toBe("Aquecimento (4)")

  const long = await library.save("a".repeat(NAME_LIMIT), INITIAL_COMBO)
  const longCopies = [await library.duplicate(long), await library.duplicate(long)]
  expect(new Set(longCopies.map(({ name }) => name)).size).toBe(2)
  for (const { name } of longCopies) expect(name.length).toBeLessThanOrEqual(NAME_LIMIT)
})

test("apagar e desfazer devolvem o combo igual, no mesmo lugar", async () => {
  await library.save("A", INITIAL_COMBO)
  const middle = await library.save("B", INITIAL_COMBO)
  await library.save("C", INITIAL_COMBO)
  const before = library.getSnapshot().combos
  await library.remove(middle)
  expect(names()).toEqual(["C", "A"])
  await library.restore(middle)
  expect(library.getSnapshot().combos).toEqual(before)
})

test("registro que não dá para ler é contado e continua guardado", async () => {
  await library.save("Bom", INITIAL_COMBO)
  records.set("x", { id: "x", name: "Futuro", code: "9abc", createdAt: 1, updatedAt: 1 })
  await library.load()
  expect(names()).toEqual(["Bom"])
  expect(library.getSnapshot().unreadable).toBe(1)
  expect(records.has("x")).toBe(true)
})

test("sem armazenamento, avisa em vez de quebrar", async () => {
  const blocked = new Library({
    ...memory(),
    all: () => Promise.reject(new DOMException("bloqueado", "SecurityError")),
  })
  await blocked.load()
  expect(blocked.getSnapshot().status).toBe("unavailable")
})

test("a busca ignora acento e maiúscula", async () => {
  await library.save("Cotovelo à curta distância", INITIAL_COMBO)
  await library.save("Joelhada", INITIAL_COMBO)
  const { combos } = library.getSnapshot()
  expect(searchCombos(combos, " DISTANCIA ").map(({ name }) => name)).toEqual([
    "Cotovelo à curta distância",
  ])
  expect(searchCombos(combos, "")).toHaveLength(2)
  expect(searchCombos(combos, "xyz")).toHaveLength(0)
})
