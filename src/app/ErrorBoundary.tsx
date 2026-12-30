import { Component, type ReactNode } from "react"
import { brand } from "../config/brand.ts"
import { Button } from "../ui/Button.tsx"
import { MessagePage } from "../ui/MessagePage.tsx"
import { forgetDraft } from "./draft.ts"
import { player } from "./player.ts"
import { paths } from "./router.ts"

type Props = { readonly children: ReactNode }

/** Se a tela quebrar, a pessoa vê uma explicação e duas saídas, e não uma página em branco. */
export class ErrorBoundary extends Component<Props, { readonly failed: boolean }> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  override componentDidCatch() {
    player.stop()
    document.title = `Erro | ${brand.name}`
  }

  override render() {
    if (!this.state.failed) return this.props.children
    return (
      <main>
        <MessagePage
          title="A luta parou por um erro"
          action={
            <>
              <Button
                tone="gold"
                onClick={() => {
                  window.location.reload()
                }}
              >
                Tentar de novo
              </Button>
              <Button
                tone="cream"
                onClick={() => {
                  forgetDraft()
                  window.location.assign(paths.compose)
                }}
              >
                Voltar ao combo inicial
              </Button>
            </>
          }
        >
          Algo quebrou no aplicativo. Os seus combos guardados continuam neste aparelho. Se tentar
          de novo não resolver, volte ao combo inicial.
        </MessagePage>
      </main>
    )
  }
}
