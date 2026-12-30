import { brand } from "../config/brand.ts"
import { cx } from "../ui/cx.ts"
import { Link } from "../ui/Link.tsx"
import { paths, usePath } from "./router.ts"
import styles from "./SiteHeader.module.css"

const LINKS = [
  { href: paths.compose, label: "Compor" },
  { href: paths.train, label: "Treinar" },
  { href: paths.library, label: "Combos" },
]

type SiteHeaderProps = {
  /** No celular, abre espaço na barra de baixo para o botão principal da tela. */
  readonly hasAction?: boolean
}

export function SiteHeader({ hasAction = false }: SiteHeaderProps) {
  const path = usePath()
  return (
    <header className={styles.header}>
      <Link href={paths.compose} className={styles.brand}>
        {brand.name}
      </Link>
      <nav className={cx(styles.nav, hasAction && styles.withAction)} aria-label="Telas">
        {LINKS.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
