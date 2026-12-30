import type { Combo } from "../domain/combo/combo.ts"
import { decodeCombo, encodeCombo } from "../domain/combo/link.ts"

export type SavedCombo = {
  readonly id: string
  readonly name: string
  readonly combo: Combo
  readonly createdAt: number
  readonly updatedAt: number
}

/** No aparelho, o combo fica no mesmo código com versão do link, e um só leitor cuida dos dois. */
export type SavedRecord = {
  readonly id: string
  readonly name: string
  readonly code: string
  readonly createdAt: number
  readonly updatedAt: number
}

export const NAME_LIMIT = 60

/** O que a biblioteca precisa do banco. Nos testes, é um mapa na memória. */
export type RecordStore = {
  readonly all: () => Promise<readonly SavedRecord[]>
  readonly put: (record: SavedRecord) => Promise<void>
  readonly remove: (id: string) => Promise<void>
}

export type LibrarySnapshot = {
  /** `unavailable`: o navegador não deixa guardar, como em algumas janelas anônimas. */
  readonly status: "loading" | "ready" | "unavailable"
  /** Do mais recente para o mais antigo. */
  readonly combos: readonly SavedCombo[]
  /** Registros guardados que esta versão não consegue ler. Ficam no aparelho, intactos. */
  readonly unreadable: number
}

export class Library {
  private readonly store: RecordStore
  private readonly now: () => number
  private readonly listeners = new Set<() => void>()
  private snapshot: LibrarySnapshot = { status: "loading", combos: [], unreadable: 0 }

  constructor(store: RecordStore, now: () => number = Date.now) {
    this.store = store
    this.now = now
  }

  readonly getSnapshot = (): LibrarySnapshot => this.snapshot

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  async load(): Promise<void> {
    try {
      const records = await this.store.all()
      const combos = records.flatMap((record) => fromRecord(record) ?? [])
      this.update({
        status: "ready",
        combos: combos.sort((a, b) => b.updatedAt - a.updatedAt || a.name.localeCompare(b.name)),
        unreadable: records.length - combos.length,
      })
    } catch {
      this.update({ status: "unavailable", combos: [], unreadable: 0 })
    }
  }

  find(id: string | null): SavedCombo | undefined {
    return this.snapshot.combos.find((saved) => saved.id === id)
  }

  /** Com `id`, atualiza o combo guardado. Sem ele, cria outro. */
  async save(name: string, combo: Combo, id?: string): Promise<SavedCombo> {
    const now = this.now()
    return this.write({
      id: id ?? crypto.randomUUID(),
      name: id === undefined ? this.freeName(cleanName(name)) : cleanName(name),
      combo,
      createdAt: this.find(id ?? null)?.createdAt ?? now,
      updatedAt: now,
    })
  }

  async rename(saved: SavedCombo, name: string): Promise<SavedCombo> {
    return this.write({ ...saved, name: cleanName(name) })
  }

  async duplicate(saved: SavedCombo): Promise<SavedCombo> {
    return this.save(saved.name, saved.combo)
  }

  async remove(saved: SavedCombo): Promise<void> {
    await this.store.remove(saved.id)
    await this.load()
  }

  /** Desfaz o apagar: o combo volta igual, no mesmo lugar da lista. */
  async restore(saved: SavedCombo): Promise<void> {
    await this.write(saved)
  }

  /** Dois combos com o mesmo nome não se distinguem na lista: o novo ganha um número. */
  private freeName(name: string): string {
    const taken = new Set(this.snapshot.combos.map((saved) => saved.name))
    if (!taken.has(name)) return name
    const base = name.replace(/ \(\d+\)$/, "")
    for (let number = 2; ; number++) {
      const suffix = ` (${number})`
      const candidate = `${base.slice(0, NAME_LIMIT - suffix.length).trim()}${suffix}`
      if (!taken.has(candidate)) return candidate
    }
  }

  private async write(saved: SavedCombo): Promise<SavedCombo> {
    await this.store.put(toRecord(saved))
    await this.load()
    return saved
  }

  private update(snapshot: LibrarySnapshot): void {
    this.snapshot = snapshot
    for (const listener of this.listeners) listener()
  }
}

/** Busca sem ligar para acento nem maiúscula. */
export function searchCombos(combos: readonly SavedCombo[], query: string): readonly SavedCombo[] {
  const wanted = plain(query)
  return wanted === "" ? combos : combos.filter(({ name }) => plain(name).includes(wanted))
}

const plain = (text: string): string =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim()

const cleanName = (name: string): string => {
  const clean = name.replace(/\s+/g, " ").trim().slice(0, NAME_LIMIT).trim()
  return clean === "" ? "Combo sem nome" : clean
}

const toRecord = ({ combo, ...rest }: SavedCombo): SavedRecord => ({
  ...rest,
  code: encodeCombo(combo),
})

function fromRecord({ code, ...rest }: SavedRecord): SavedCombo | null {
  const decoded = decodeCombo(code)
  return decoded.ok ? { ...rest, combo: decoded.combo } : null
}
