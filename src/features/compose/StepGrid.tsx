import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react"
import { weaponLabels } from "../../config/labels.ts"
import { STEP_COUNT, type Combo } from "../../domain/combo/combo.ts"
import { WEAPONS, sideOf, type Weapon } from "../../domain/combo/weapons.ts"
import { cx } from "../../ui/cx.ts"
import { useFrameLoop } from "../../ui/useFrameLoop.ts"
import { prefersReducedMotion } from "../../ui/useReducedMotion.ts"
import type { Move } from "./combo-state.ts"
import styles from "./StepGrid.module.css"

type StepGridProps = {
  readonly combo: Combo
  readonly blocks: readonly number[]
  readonly moves: readonly Move[]
  readonly playing: boolean
  readonly getPosition: () => number | null
  readonly onToggle: (index: number, weapon: Weapon) => void
}

const STEPS = Array.from({ length: STEP_COUNT }, (_, index) => index)

export function StepGrid({ combo, blocks, moves, playing, getPosition, onToggle }: StepGridProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  useCurrentBeat(gridRef, playing, getPosition)
  useMoveAnimation(gridRef, moves)

  const [cursor, setCursor] = useState({ row: 0, column: 0 })
  const moveCursor = (event: KeyboardEvent) => {
    const next = nextCell(event, cursor)
    if (!next) return
    event.preventDefault()
    setCursor(next)
    cellAt(gridRef.current, next.row, next.column)?.focus()
  }

  return (
    <div className={styles.panel}>
      <div
        ref={gridRef}
        className={styles.grid}
        role="grid"
        aria-label="Sequência de oito tempos. Use as setas para andar pela grade."
        onKeyDown={moveCursor}
      >
        <div className={styles.row} role="row">
          <span role="columnheader">
            <span className="sr-only">Arma</span>
          </span>
          {STEPS.map((index) => (
            <span key={index} className={styles.number} role="columnheader" data-column={index}>
              <span className="sr-only">Tempo </span>
              {index + 1}
            </span>
          ))}
        </div>
        {WEAPONS.map((weapon, row) => (
          <div key={weapon} className={styles.row} role="row">
            <span className={styles.weapon} role="rowheader">
              <span aria-hidden="true">{weaponLabels[weapon].short}</span>
              <span className="sr-only">{weaponLabels[weapon].full}</span>
            </span>
            {STEPS.map((index) => {
              const active = combo.steps[index] === weapon
              const blocked = active && blocks.includes(index + 1)
              return (
                <div key={index} role="gridcell">
                  <button
                    type="button"
                    className={cx(styles.pad, index % 4 === 0 && styles.strong)}
                    data-row={row}
                    data-column={index}
                    aria-pressed={active}
                    aria-label={`${weaponLabels[weapon].full}, tempo ${index + 1}${blocked ? ", trava" : ""}`}
                    tabIndex={cursor.row === row && cursor.column === index ? 0 : -1}
                    onFocus={() => {
                      setCursor({ row, column: index })
                    }}
                    onClick={() => {
                      onToggle(index, weapon)
                    }}
                  >
                    {active && (
                      <span
                        className={cx(styles.hit, blocked && styles.blocked)}
                        data-side={sideOf(weapon, combo.stance)}
                      />
                    )}
                  </button>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

type Cell = { readonly row: number; readonly column: number }

const cellAt = (grid: HTMLElement | null, row: number, column: number) =>
  grid?.querySelector<HTMLButtonElement>(`button[data-row="${row}"][data-column="${column}"]`)

function nextCell(event: KeyboardEvent, { row, column }: Cell): Cell | null {
  const lastRow = WEAPONS.length - 1
  const lastColumn = STEP_COUNT - 1
  switch (event.key) {
    case "ArrowUp":
      return { row: Math.max(0, row - 1), column }
    case "ArrowDown":
      return { row: Math.min(lastRow, row + 1), column }
    case "ArrowLeft":
      return { row, column: Math.max(0, column - 1) }
    case "ArrowRight":
      return { row, column: Math.min(lastColumn, column + 1) }
    case "Home":
      return { row: event.ctrlKey ? 0 : row, column: 0 }
    case "End":
      return { row: event.ctrlKey ? lastRow : row, column: lastColumn }
    default:
      return null
  }
}

/** Acende a coluna que está soando. Escreve direto no DOM para não redesenhar o React a cada quadro. */
function useCurrentBeat(
  gridRef: { readonly current: HTMLElement | null },
  playing: boolean,
  getPosition: () => number | null,
): void {
  const shown = useRef<number | null>(null)

  const show = (column: number | null) => {
    if (column === shown.current) return
    shown.current = column
    gridRef.current?.querySelectorAll<HTMLElement>("[data-column]").forEach((cell) => {
      cell.toggleAttribute("data-now", Number(cell.dataset.column) === column)
    })
  }

  useFrameLoop(playing, () => {
    const position = getPosition()
    show(position === null || position < 0 ? null : Math.floor(position) % STEP_COUNT)
  })
  useLayoutEffect(() => {
    if (!playing) show(null)
  })
}

/** O golpe trocado parte da linha antiga e chega à nova. */
function useMoveAnimation(
  gridRef: { readonly current: HTMLElement | null },
  moves: readonly Move[],
): void {
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    for (const { index, from, to } of moves) {
      if (!from) continue
      const origin = cellAt(gridRef.current, WEAPONS.indexOf(from), index)
      const target = cellAt(gridRef.current, WEAPONS.indexOf(to), index)
      if (!origin || !target) continue
      const distance = origin.getBoundingClientRect().top - target.getBoundingClientRect().top
      target.firstElementChild?.animate(
        [
          { transform: `translateY(${distance}px)`, zIndex: 1 },
          { transform: "none", zIndex: 1 },
        ],
        { duration: 380, easing: "cubic-bezier(0.3, 0, 0.1, 1)" },
      )
    }
  }, [gridRef, moves])
}
