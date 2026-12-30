import { openDB, type DBSchema, type IDBPDatabase } from "idb"
import type { RecordStore, SavedRecord } from "./saved-combos.ts"

type Schema = DBSchema & {
  combos: { key: string; value: SavedRecord }
}

/** Uma migração por versão, na ordem. Nunca mude uma que já foi ao ar: acrescente outra. */
const MIGRATIONS: readonly ((database: IDBPDatabase<Schema>) => void)[] = [
  (database) => {
    database.createObjectStore("combos", { keyPath: "id" })
  },
]

export function openRecordStore(name = "trocacao"): RecordStore {
  let opening: Promise<IDBPDatabase<Schema>> | undefined

  const open = () =>
    (opening ??= openDB<Schema>(name, MIGRATIONS.length, {
      upgrade(database, oldVersion) {
        for (const migrate of MIGRATIONS.slice(oldVersion)) migrate(database)
      },
      // Outra aba tem uma versão mais nova e precisa migrar: solta o banco para ela.
      blocking(_current, _blocked, event) {
        ;(event.target as IDBDatabase).close()
        opening = undefined
      },
      terminated() {
        opening = undefined
      },
    }).catch((error: unknown) => {
      opening = undefined
      throw error
    }))

  return {
    all: async () => (await open()).getAll("combos"),
    put: async (record) => {
      await (await open()).put("combos", record)
    },
    remove: async (id) => {
      await (await open()).delete("combos", id)
    },
  }
}
