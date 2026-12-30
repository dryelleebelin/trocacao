import { useRef, useState } from "react"
import { useCombo } from "../../app/combo-context.ts"
import { library, useLibrary } from "../../app/library.ts"
import { navigate, paths } from "../../app/router.ts"
import { SiteHeader } from "../../app/SiteHeader.tsx"
import { listNumbers, stanceLabels } from "../../config/labels.ts"
import { analyze } from "../../domain/combo/flow.ts"
import { searchCombos, type SavedCombo } from "../../storage/saved-combos.ts"
import { Button } from "../../ui/Button.tsx"
import { TextField } from "../../ui/TextField.tsx"
import { showToast } from "../../ui/toast.ts"
import { usePageHeading } from "../../ui/usePageHeading.ts"
import { ShareButton } from "../share/ShareButton.tsx"
import { ComboStrip } from "./ComboStrip.tsx"
import styles from "./LibraryPage.module.css"
import { NameDialog } from "./NameDialog.tsx"

const FAILED = "O aparelho não deixou guardar a mudança. Tente de novo."

export function LibraryPage() {
  const heading = usePageHeading("Meus combos")
  const { status, combos, unreadable } = useLibrary()
  const { dispatch } = useCombo()
  const [query, setQuery] = useState("")
  const [renaming, setRenaming] = useState<SavedCombo | null>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const found = searchCombos(combos, query)

  const open = ({ combo, id }: SavedCombo) => {
    dispatch({ type: "load", combo, savedId: id })
    navigate(paths.compose)
  }

  const attempt = (action: Promise<unknown>) => {
    action.catch(() => {
      showToast(FAILED)
    })
  }

  const remove = async (saved: SavedCombo) => {
    const index = found.indexOf(saved)
    await library.remove(saved)
    showToast(`“${saved.name}” apagado.`, {
      label: "Desfazer",
      run: () => {
        attempt(library.restore(saved))
      },
    })
    // O botão que estava com o foco sumiu: ele passa ao combo vizinho ou ao título.
    const names = listRef.current?.querySelectorAll<HTMLElement>("[data-open]")
    ;(names?.[Math.min(index, names.length - 1)] ?? heading.current)?.focus()
  }

  return (
    <div className={styles.page}>
      <SiteHeader />
      <h1 ref={heading} tabIndex={-1}>
        Meus combos
      </h1>

      {status === "loading" && <p className={styles.message}>Abrindo os seus combos.</p>}

      {status === "unavailable" && (
        <div className={styles.message}>
          <p>
            Este navegador não deixa guardar nada no aparelho. Isso é comum em janela anônima. Dá
            para compor, tocar e compartilhar normalmente.
          </p>
          <Button
            tone="cream"
            onClick={() => {
              void library.load()
            }}
          >
            Tentar de novo
          </Button>
        </div>
      )}

      {status === "ready" && combos.length === 0 && (
        <div className={styles.message}>
          <p>
            Nenhum combo guardado ainda. Monte um em Compor e toque em Guardar. Ele fica só neste
            aparelho.
          </p>
          <Button
            tone="gold"
            onClick={() => {
              navigate(paths.compose)
            }}
          >
            Compor um combo
          </Button>
        </div>
      )}

      {unreadable > 0 && (
        <p className={styles.message}>
          {unreadable === 1
            ? "1 combo foi guardado por outra versão do aplicativo e não abre nesta."
            : `${unreadable} combos foram guardados por outra versão do aplicativo e não abrem nesta.`}
        </p>
      )}

      {combos.length > 0 && (
        <>
          <div className={styles.search}>
            <TextField
              label="Buscar pelo nome"
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
              }}
            />
            <p role="status">{countLabel(found.length, combos.length)}</p>
          </div>
          {found.length > 0 && (
            <ul className={styles.list} ref={listRef}>
              {found.map((saved) => (
                <li key={saved.id}>
                  <ComboStrip combo={saved.combo} />
                  <div className={styles.about}>
                    <button
                      type="button"
                      className={styles.name}
                      data-open
                      onClick={() => {
                        open(saved)
                      }}
                    >
                      {saved.name}
                    </button>
                    <p>{describe(saved)}</p>
                  </div>
                  <div className={styles.actions}>
                    <ShareButton
                      combo={saved.combo}
                      name={saved.name}
                      label={`Compartilhar ${saved.name}`}
                    />
                    <Button
                      tone="plain"
                      aria-label={`Renomear ${saved.name}`}
                      onClick={() => {
                        setRenaming(saved)
                      }}
                    >
                      Renomear
                    </Button>
                    <Button
                      tone="plain"
                      aria-label={`Duplicar ${saved.name}`}
                      onClick={() => {
                        attempt(
                          library.duplicate(saved).then(({ name }) => {
                            showToast(`“${name}” criado.`)
                          }),
                        )
                      }}
                    >
                      Duplicar
                    </Button>
                    <Button
                      tone="plain"
                      aria-label={`Apagar ${saved.name}`}
                      onClick={() => {
                        attempt(remove(saved))
                      }}
                    >
                      Apagar
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {renaming && (
        <NameDialog
          title="Renomear combo"
          initialName={renaming.name}
          submitLabel="Renomear"
          onSubmit={(name) => library.rename(renaming, name)}
          onClose={() => {
            setRenaming(null)
          }}
        />
      )}
    </div>
  )
}

const countLabel = (found: number, total: number): string => {
  if (found === 0) return "Nenhum combo com esse nome."
  const all = `${total} ${total === 1 ? "combo" : "combos"}`
  return found === total ? all : `${found} de ${all}`
}

function describe({ combo }: SavedCombo): string {
  const { blocks, hits } = analyze(combo)
  const flow =
    blocks.length === 0
      ? "sem trava"
      : `trava ${blocks.length === 1 ? "no tempo" : "nos tempos"} ${listNumbers(blocks)}`
  return `${hits} ${hits === 1 ? "golpe" : "golpes"}, ${flow}. ${combo.bpm} batidas por minuto, base ${stanceLabels[combo.stance].toLowerCase()}.`
}
