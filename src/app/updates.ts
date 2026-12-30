/** Guarda o aplicativo no aparelho, para abrir sem internet. */
export async function registerServiceWorker(): Promise<void> {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return
  try {
    await navigator.serviceWorker.register("/sw.js")
  } catch {
    // Sem permissão para guardar: o aplicativo só depende da rede, como qualquer página.
  }
}
