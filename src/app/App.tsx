import { useEffect } from "react"
import { ComposePage } from "../features/compose/ComposePage.tsx"
import { LibraryPage } from "../features/library/LibraryPage.tsx"
import { NotFoundPage } from "../features/not-found/NotFoundPage.tsx"
import { TrainPage } from "../features/train/TrainPage.tsx"
import { ToastRegion } from "../ui/ToastRegion.tsx"
import { ErrorBoundary } from "./ErrorBoundary.tsx"
import { ComboProvider } from "./ComboProvider.tsx"
import { library } from "./library.ts"
import { paths, usePath } from "./router.ts"

export function App() {
  useEffect(() => {
    void library.load()
  }, [])
  return (
    <ErrorBoundary>
      <ComboProvider>
        <main>
          <CurrentPage />
        </main>
        <ToastRegion />
      </ComboProvider>
    </ErrorBoundary>
  )
}

function CurrentPage() {
  switch (usePath()) {
    case paths.compose:
      return <ComposePage />
    case paths.train:
      return <TrainPage />
    case paths.library:
      return <LibraryPage />
    default:
      return <NotFoundPage />
  }
}
