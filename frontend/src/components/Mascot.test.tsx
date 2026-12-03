import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { Mascot, type MascotScene } from './Mascot'
import { SpiralLoader } from './SpiralLoader'

afterEach(cleanup)

const scenes: MascotScene[] = ['cup', 'laptop', 'pour', 'cake']

it('cada cena é descrita de um jeito próprio e tem olhos que piscam', () => {
  const labels = scenes.map((scene) => {
    const { container } = render(<Mascot scene={scene} />)
    expect(container.querySelectorAll('.mascot-blink')).toHaveLength(2)
    const label = screen.getByRole('img').getAttribute('aria-label')
    cleanup()
    return label
  })
  expect(new Set(labels).size).toBe(scenes.length)
  for (const label of labels) expect(label).toMatch(/^Urso/)
})

it('o urso espera junto no carregamento', () => {
  const { container } = render(<SpiralLoader />)
  expect(container.querySelector('[data-scene="laptop"]')).toBeTruthy()
})
