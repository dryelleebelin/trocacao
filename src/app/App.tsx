import { ComposePage } from "../features/compose/ComposePage.tsx"
import { ComboProvider } from "./ComboProvider.tsx"

export function App() {
  return (
    <ComboProvider>
      <main>
        <ComposePage />
      </main>
    </ComboProvider>
  )
}
