import { useSyncExternalStore } from "react"
import { openRecordStore } from "../storage/database.ts"
import { Library } from "../storage/saved-combos.ts"

export const library = new Library(openRecordStore())

export const useLibrary = () => useSyncExternalStore(library.subscribe, library.getSnapshot)
