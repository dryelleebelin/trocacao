import { createAudioOutput } from "../audio/output.ts"
import { Player } from "../audio/player.ts"
import { createTicker } from "../audio/ticker.ts"

/** Um só para o aplicativo todo: o áudio não pode duplicar ao trocar de tela. */
export const player = new Player({
  openOutput: createAudioOutput,
  startTicker: createTicker(),
  isHidden: () => document.hidden,
})
