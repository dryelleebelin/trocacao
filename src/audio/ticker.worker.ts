// Os navegadores freiam os temporizadores da página em segundo plano, mas não os de um worker.
let timer: ReturnType<typeof setInterval> | undefined

self.onmessage = ({ data }: MessageEvent<"start" | "stop">) => {
  clearInterval(timer)
  if (data === "start") {
    timer = setInterval(() => {
      self.postMessage(null)
    }, 25)
  }
}
