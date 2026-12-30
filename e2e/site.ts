import { readFile } from "node:fs/promises"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { extname, join, normalize } from "node:path"

const TYPES: Record<string, string> = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
}

export type Site = {
  readonly url: string
  /** Derruba a conexão, como o modo avião: nenhum pedido recebe resposta. */
  goOffline: () => void
  /** Passa a servir outra versão do aplicativo, marcada no HTML. */
  publish: (version: string) => void
  close: () => Promise<void>
}

/** Serve o build em uma porta só deste teste, para poder cair e mudar de versão. */
export async function openSite(): Promise<Site> {
  let online = true
  let version: string | null = null

  const read = async (path: string): Promise<Buffer | string> => {
    const file = await readFile(join("dist", normalize(path)))
    if (version === null) return file
    if (path === "/index.html") {
      return file.toString().replace("<head>", `<head><meta name="versao" content="${version}">`)
    }
    if (path === "/sw.js") {
      const current = file.toString()
      const next = current.replace(
        /(url:\s*"index\.html",\s*revision:\s*")\w+|(revision:\s*")\w+(",\s*url:\s*"index\.html")/,
        (_, before?: string, other?: string, after?: string) =>
          before ? `${before}${version ?? ""}` : `${other ?? ""}${version ?? ""}${after ?? ""}`,
      )
      if (next === current) throw new Error("O sw.js não lista o index.html como se esperava")
      return next
    }
    return file
  }

  const server = createServer((request, response) => {
    if (!online) {
      request.socket.destroy()
      return
    }
    const path = new URL(request.url ?? "/", "http://site").pathname
    const file = extname(path) ? path : "/index.html"
    read(file).then(
      (body) => {
        response.writeHead(200, {
          "Content-Type": TYPES[extname(file)] ?? "application/octet-stream",
          "Cache-Control": "no-cache",
        })
        response.end(body)
      },
      () => {
        response.writeHead(404).end()
      },
    )
  })
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))

  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    goOffline: () => {
      online = false
      server.closeAllConnections()
    },
    publish: (next) => {
      version = next
    },
    close: () =>
      new Promise((resolve) => {
        server.close(() => {
          resolve()
        })
        server.closeAllConnections()
      }),
  }
}
