type Segment = { readonly time: number; readonly beat: number; readonly bpm: number }

/**
 * Converte tempo do relógio de áudio (segundos) em posição no compasso, e o contrário.
 *
 * Cada mudança de ritmo abre um trecho novo. Dentro de um trecho, a conta parte sempre da origem
 * dele, então o erro de arredondamento não se acumula de um tempo para o outro.
 */
export class Timeline {
  private segments: [Segment, ...Segment[]]

  constructor(origin: Segment) {
    this.segments = [origin]
  }

  timeOf(beat: number): number {
    const { time, beat: from, bpm } = this.lastWhere((segment) => segment.beat <= beat)
    return time + ((beat - from) * 60) / bpm
  }

  beatAt(time: number): number {
    const { time: from, beat, bpm } = this.lastWhere((segment) => segment.time <= time)
    return beat + ((time - from) * bpm) / 60
  }

  /**
   * O que já foi agendado não pode mais mudar de lugar. Por isso o ritmo novo vale a partir de
   * agora ou do último tempo agendado, o que vier depois.
   */
  changeTempo(bpm: number, { now, lastScheduled }: { now: number; lastScheduled: number }): void {
    const time = Math.max(now, this.timeOf(lastScheduled))
    const segment = { time, beat: this.beatAt(time), bpm }
    const [first, ...rest] = this.segments
      .filter((existing) => existing.time < time)
      // Guarda só o suficiente para desenhar o que ainda está soando.
      .slice(-MAX_SEGMENTS)
    this.segments = first ? [first, ...rest, segment] : [segment]
  }

  private lastWhere(matches: (segment: Segment) => boolean): Segment {
    return this.segments.findLast(matches) ?? this.segments[0]
  }
}

const MAX_SEGMENTS = 16
