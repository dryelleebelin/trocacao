// Os navegadores freiam os temporizadores da página em segundo plano, mas não os de um worker.
setInterval(() => {
  self.postMessage(null)
}, 25)
