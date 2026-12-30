import { navigate, paths } from "../../app/router.ts"
import { SiteHeader } from "../../app/SiteHeader.tsx"
import { Button } from "../../ui/Button.tsx"
import { MessagePage } from "../../ui/MessagePage.tsx"
import { usePageHeading } from "../../ui/usePageHeading.ts"

export function NotFoundPage() {
  const heading = usePageHeading("Página não encontrada")
  return (
    <MessagePage
      header={<SiteHeader />}
      heading={heading}
      title="Este golpe passou no vazio"
      action={
        <Button
          tone="gold"
          onClick={() => {
            navigate(paths.compose)
          }}
        >
          Ir para Compor
        </Button>
      }
    >
      Não existe página neste endereço. Se você abriu um link de combo, ele pode ter sido cortado.
    </MessagePage>
  )
}
