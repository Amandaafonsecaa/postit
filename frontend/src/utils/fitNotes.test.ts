import { describe, expect, it } from 'vitest'
import { fitNotes } from './fitNotes'

const used = (count: number, size: number, gap: number) => count * size + (count - 1) * gap

describe('fitNotes', () => {
  it('7 dias numa parede larga ficam em 4 + 3', () => {
    expect(fitNotes(7, 800, 480).rows).toEqual([4, 3])
  })

  it('7 dias num celular não deixam um post-it sozinho', () => {
    expect(fitNotes(7, 350, 480).rows).toEqual([3, 2, 2])
  })

  it.each([
    [1, 800, 480],
    [12, 800, 480],
    [15, 350, 480],
    [21, 800, 480],
    [30, 350, 480],
    [60, 800, 480],
  ])('%i dias cabem em %i x %i', (count, width, height) => {
    const { rows, size, gap } = fitNotes(count, width, height)
    expect(rows.reduce((sum, row) => sum + row, 0)).toBe(count)
    expect(used(Math.max(...rows), size, gap)).toBeLessThanOrEqual(width)
    expect(used(rows.length, size, gap)).toBeLessThanOrEqual(height)
    expect(Math.max(...rows) - Math.min(...rows)).toBeLessThanOrEqual(1)
  })

  it('poucos dias não viram papéis gigantes', () => {
    expect(fitNotes(1, 2000, 1200).size).toBeLessThanOrEqual(160)
  })

  it('365 dias mantêm área de toque e largura, e a parede cresce para baixo', () => {
    const { rows, size, gap } = fitNotes(365, 350, 480)
    expect(size).toBeGreaterThanOrEqual(48)
    expect(used(rows[0], size, gap)).toBeLessThanOrEqual(350)
    expect(rows.reduce((sum, row) => sum + row, 0)).toBe(365)
  })
})
