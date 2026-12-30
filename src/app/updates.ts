import { setStandingToast } from "../ui/toast.ts"
import { training } from "./training.ts"

/** Quem deixa o aplicativo aberto por dias também precisa saber da versão nova. */
const CHECK_EVERY_MS = 60 * 60 * 1000

/** Vale até a pessoa fechar o resumo: recarregar antes disso o apagaria. */
const isTraining = () => training.getSnapshot() !== null

/** Chama agora ou, se houver treino correndo, quando ele acabar. */
function whenFree(run: () => void): void {
  if (!isTraining()) {
    run()
    return
  }
  const unsubscribe = training.subscribe(() => {
    if (isTraining()) return
    unsubscribe()
    run()
  })
}

function offerUpdate(worker: ServiceWorker): void {
  const toast = {
    message: "Saiu uma versão nova.",
    action: {
      label: "Atualizar",
      run: () => {
        worker.postMessage({ type: "SKIP_WAITING" })
      },
    },
  }
  // Durante o treino o aviso sai da tela, e volta quando ele acaba.
  let shown = false
  const sync = () => {
    const show = !isTraining() && worker.state === "installed"
    if (show === shown) return
    shown = show
    setStandingToast(show ? toast : null)
  }
  sync()
  training.subscribe(sync)

  // A troca vale para todas as abas, mas a que estiver treinando recarrega só no fim.
  worker.addEventListener("statechange", () => {
    if (worker.state !== "activated") return
    whenFree(() => {
      window.location.reload()
    })
  })
}

/** Guardar o aplicativo inteiro disputaria a rede com a própria tela, então espera ela abrir. */
const pageLoaded = () =>
  new Promise<void>((resolve) => {
    if (document.readyState === "complete") resolve()
    else {
      window.addEventListener(
        "load",
        () => {
          resolve()
        },
        { once: true },
      )
    }
  })

/**
 * Registro próprio, no lugar do `virtual:pwa-register`. Aquele só recarrega quando a página já abriu
 * com o aplicativo guardado: na sessão da primeira visita, "Atualizar" trocaria a versão e deixaria a
 * tela antiga. Aqui quem manda é o estado do worker novo, igual em qualquer sessão.
 */
export async function registerServiceWorker(): Promise<void> {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return
  await pageLoaded()
  let registration: ServiceWorkerRegistration
  try {
    registration = await navigator.serviceWorker.register("/sw.js")
  } catch {
    // Sem permissão para guardar: o aplicativo só depende da rede, como qualquer página.
    return
  }

  if (registration.waiting) offerUpdate(registration.waiting)
  registration.addEventListener("updatefound", () => {
    const { installing, active } = registration
    // Sem versão ativa, é a primeira visita: nada a trocar.
    if (!installing || !active) return
    const onInstalled = () => {
      if (installing.state !== "installed") return
      installing.removeEventListener("statechange", onInstalled)
      offerUpdate(installing)
    }
    installing.addEventListener("statechange", onInstalled)
  })

  let checkedAt = Date.now()
  document.addEventListener("visibilitychange", () => {
    if (document.hidden || Date.now() - checkedAt < CHECK_EVERY_MS) return
    checkedAt = Date.now()
    registration.update().catch(() => undefined)
  })
}
