import { brand } from "../config/brand.ts"

export function App() {
  return (
    <main>
      <h1>{brand.name}</h1>
      <p>{brand.tagline}</p>
    </main>
  )
}
