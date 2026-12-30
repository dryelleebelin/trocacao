import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "./app/App.tsx"
import { registerServiceWorker } from "./app/updates.ts"
import "./styles/global.css"

const root = document.getElementById("root")
if (!root) throw new Error("O elemento #root não existe no index.html")

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

void registerServiceWorker()
