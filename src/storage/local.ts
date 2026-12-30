/**
 * Preferências e rascunho, em `localStorage`. Ele pode faltar ou estar cheio, e nada disso pode
 * derrubar o aplicativo: sem ele, tudo funciona, só não é lembrado.
 */
export function readLocal<T>(key: string, isValid: (value: unknown) => value is T): T | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(`trocacao:${key}`) ?? "null")
    return isValid(value) ? value : null
  } catch {
    return null
  }
}

export function writeLocal(key: string, value: unknown): void {
  try {
    localStorage.setItem(`trocacao:${key}`, JSON.stringify(value))
  } catch {
    // Sem espaço ou sem permissão: segue sem lembrar.
  }
}
