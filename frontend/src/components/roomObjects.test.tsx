import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useChallengeStorage } from '../hooks/useChallengeStorage'
import { playCeramic, playShutter } from '../utils/sounds'
import { clearChallenge } from '../utils/storage'
import { RoomWall } from './RoomWall'

// Só o áudio é trocado: o jsdom não tem som.
vi.mock('../utils/sounds', () => ({ playShutter: vi.fn(), playCeramic: vi.fn() }))

const KEY = 'postit_wall_challenge_v1'
function Wall() {
  return <RoomWall store={useChallengeStorage()} reveal={false} />
}
const button = (name: string | RegExp) => screen.getByRole('button', { name })

beforeEach(() => {
  vi.mocked(playShutter).mockClear()
  vi.mocked(playCeramic).mockClear()
  clearChallenge()
  localStorage.setItem(
    KEY,
    JSON.stringify({
      userName: 'Nina',
      challengeTitle: '',
      totalDays: 7,
      currentDay: 2,
      halfwayCelebrated: false,
      onboardingCompleted: true,
      startedAt: '2026-12-02T09:18:00.000Z',
      status: 'active',
    }),
  )
  render(<Wall />)
})
afterEach(cleanup)

describe('objetos do quarto', () => {
  it('clicar na polaroid amplia a foto; Esc fecha e devolve o foco', async () => {
    const photo = button('Ver foto: gato')
    fireEvent.click(photo)
    expect(screen.getByRole('dialog', { name: 'gato' })).toBeTruthy()
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(document.activeElement).toBe(photo)
  })

  it('clicar no ingresso mostra o show do Bruno Mars', () => {
    fireEvent.click(button('Ver ingresso do show do Bruno Mars'))
    expect(screen.getByRole('dialog', { name: /Bruno Mars/ }).textContent).toMatch(/BRUNO.*MARS/)
  })

  it('clicar na cartinha mostra o que está escrito', () => {
    fireEvent.click(button('Ler cartinha'))
    expect(screen.getByRole('dialog', { name: 'Cartinha' }).textContent).toMatch(/um dia de cada vez/i)
  })

  it('a ampliação não tem texto de voltar e fecha ao clicar', async () => {
    fireEvent.click(button('Ver foto: gato'))
    expect(screen.queryByText('Voltar para a parede')).toBeNull()
    fireEvent.click(screen.getByRole('dialog'))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('clicar num livro mostra o título, e clicar de novo guarda', () => {
    const book = screen.getAllByRole('button', { name: /^Livro/ })[0]
    fireEvent.click(book)
    const title = screen.getByRole('status').textContent
    expect(title).not.toBe('')
    fireEvent.click(book)
    expect(screen.getByRole('status').textContent).toBe('')
    fireEvent.click(book)
    expect(screen.getByRole('status').textContent).toBe(title)
  })

  it('livros diferentes têm títulos diferentes', () => {
    const titles = screen.getAllByRole('button', { name: /^Livro/ }).map((book) => {
      fireEvent.click(book)
      return screen.getByRole('status').textContent
    })
    expect(new Set(titles).size).toBe(5)
  })

  it('a câmera dispara flash e som', async () => {
    fireEvent.click(button('Tirar foto com a câmera'))
    expect(playShutter).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('camera-flash')).toBeTruthy()
    await waitFor(() => expect(screen.queryByTestId('camera-flash')).toBeNull(), { timeout: 2000 })
  })

  it('a caneca de café faz som de cerâmica, também pelo teclado', () => {
    fireEvent.click(button('Mexer na caneca de café'))
    fireEvent.keyDown(button('Mexer na caneca de café'), { key: 'Enter' })
    expect(playCeramic).toHaveBeenCalledTimes(2)
  })

  it('o lápis acompanha o ponteiro e volta para a caneca ao soltar', async () => {
    const pencil = button('Lápis amarelo')
    fireEvent.pointerDown(pencil, { button: 0, clientX: 10, clientY: 10 })
    fireEvent.pointerMove(pencil, { clientX: 90, clientY: -40 })
    await waitFor(() => expect(pencil.style.transform).toContain('translateX(80px)'))
    fireEvent.pointerUp(pencil)
    await waitFor(() => expect(pencil.style.transform).not.toContain('translateX'), { timeout: 4000 })
  })

  it('mexer nos objetos não altera o desafio', () => {
    const before = localStorage.getItem(KEY)
    for (const object of screen.getAllByRole('button', { name: /foto|^Livro|caneca|planta|raminho/i })) {
      fireEvent.click(object)
    }
    expect(localStorage.getItem(KEY)).toBe(before)
  })
})
