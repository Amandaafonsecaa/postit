const MAX_SIZE = 150
/** Abaixo disto fica ruim de tocar; a parede passa a rolar. */
const MIN_SIZE = 50
const GAP_RATIO = 0.17

export interface NotesLayout {
  /** Quantos post-its em cada fileira, com no máximo 1 de diferença entre elas. */
  rows: number[]
  size: number
  gap: number
}

const splitEvenly = (count: number, rowCount: number) =>
  Array.from({ length: rowCount }, (_, row) => Math.floor(count / rowCount) + (row < count % rowCount ? 1 : 0))

/** Escolhe a distribuição com os maiores papéis que cabem na parede. */
export function fitNotes(count: number, width: number, height: number): NotesLayout {
  const span = (items: number) => items + (items - 1) * GAP_RATIO
  let best = { rowCount: 1, size: 0, score: 0, imbalance: Infinity }

  for (let rowCount = 1; rowCount <= count; rowCount++) {
    const columns = Math.ceil(count / rowCount)
    const size = Math.floor(Math.min(MAX_SIZE, width / span(columns), height / span(rowCount)))
    // Papéis um pouco menores compensam se a última fileira não ficar quase vazia.
    const score = size * (0.8 + (0.2 * Math.floor(count / rowCount)) / columns)
    // Empate: vence o bloco com a proporção mais parecida com a da parede.
    const imbalance = Math.abs(Math.log(columns / rowCount / (width / height)))
    if (score > best.score || (score === best.score && imbalance < best.imbalance)) {
      best = { rowCount, size, score, imbalance }
    }
  }

  if (best.size < MIN_SIZE) {
    const columns = Math.max(1, Math.floor((width / MIN_SIZE + GAP_RATIO) / (1 + GAP_RATIO)))
    best = { ...best, rowCount: Math.ceil(count / columns), size: MIN_SIZE }
  }

  return {
    rows: splitEvenly(count, best.rowCount),
    size: best.size,
    gap: Math.floor(best.size * GAP_RATIO),
  }
}
