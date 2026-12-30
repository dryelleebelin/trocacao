/**
 * O pedaço do Canvas que o lutador usa, escrito em SVG. Assim o ícone e a imagem de
 * compartilhamento saem do mesmo desenho que luta na tela, e não de uma cópia.
 */
export class SvgContext {
  fillStyle: unknown = "#000"
  strokeStyle: unknown = "#000"
  lineWidth = 1
  lineCap = "round"
  lineJoin = "round"
  private path = ""
  private readonly shapes: string[] = []

  get markup(): string {
    return this.shapes.join("")
  }

  clearRect(): void {
    this.shapes.length = 0
  }

  beginPath(): void {
    this.path = ""
  }

  closePath(): void {
    this.path += "Z"
  }

  moveTo(x: number, y: number): void {
    this.path += `M${round(x)} ${round(y)}`
  }

  lineTo(x: number, y: number): void {
    this.path += `${this.path === "" ? "M" : "L"}${round(x)} ${round(y)}`
  }

  /** O lutador só usa círculos inteiros quando não há rastro. */
  arc(x: number, y: number, radius: number): void {
    this.ellipse(x, y, radius, radius)
  }

  ellipse(x: number, y: number, radiusX: number, radiusY: number): void {
    const [rx, ry] = [round(radiusX), round(radiusY)]
    this.path += `M${round(x - radiusX)} ${round(y)}a${rx} ${ry} 0 1 0 ${round(2 * radiusX)} 0a${rx} ${ry} 0 1 0 ${round(-2 * radiusX)} 0Z`
  }

  fill(): void {
    this.shapes.push(`<path fill="${String(this.fillStyle)}" d="${this.path}"/>`)
  }

  stroke(): void {
    this.shapes.push(
      `<path fill="none" stroke="${String(this.strokeStyle)}" stroke-width="${round(this.lineWidth)}" stroke-linecap="round" stroke-linejoin="round" d="${this.path}"/>`,
    )
  }
}

const round = (value: number): number => Math.round(value * 10) / 10
