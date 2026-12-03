import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useChallengeStorage } from '../hooks/useChallengeStorage'
import { clearChallenge } from '../utils/storage'
import { RoomWall } from './RoomWall'

const KEY = 'postit_wall_challenge_v1'

function Wall() {
  return <RoomWall store={useChallengeStorage()} reveal={false} />
}

const open = (totalDays: number, currentDay = 1) => {
  localStorage.setItem(
    KEY,
    JSON.stringify({
      userName: 'Nina',
      challengeTitle: '',
      totalDays,
      currentDay,
      halfwayCelebrated: false,
      onboardingCompleted: true,
      startedAt: '2026-12-02T09:18:00.000Z',
      status: currentDay > totalDays ? 'completed' : 'active',
    }),
  )
  render(<Wall />)
}
const notes = () => screen.queryAllByRole('button', { name: /^Dia \d+/ })
const saved = () => JSON.parse(localStorage.getItem(KEY)!)

beforeEach(() => {
  clearChallenge()
  localStorage.clear()
})
afterEach(cleanup)

describe('RoomWall', () => {
  it('mostra um post-it por dia, só com o número', () => {
    open(7)
    expect(notes().map((note) => note.textContent)).toEqual(['1', '2', '3', '4', '5', '6', '7'])
  })

  it('não mostra os dias já arrancados', () => {
    open(7, 4)
    expect(notes().map((note) => note.textContent)).toEqual(['4', '5', '6', '7'])
    expect(screen.getByText('3 de 7 dias concluídos')).toBeTruthy()
  })

  it('ignora o clique fora da sequência', () => {
    open(7)
    fireEvent.click(screen.getByRole('button', { name: /^Dia 2/ }))
    expect(saved().currentDay).toBe(1)
  })

  it('arranca o post-it do dia e leva o foco ao próximo', async () => {
    open(7)
    const first = screen.getByRole('button', { name: /^Dia 1/ })
    act(() => first.focus())
    fireEvent.click(first)
    expect(saved().currentDay).toBe(2)
    expect(document.activeElement?.textContent).toBe('2')
    await waitFor(() => expect(notes()).toHaveLength(6), { timeout: 3000 })
  })

  it('cola de volta só o último post-it arrancado', async () => {
    open(21, 12)
    fireEvent.click(screen.getByRole('button', { name: 'Colar o dia 11 de volta' }))
    expect(saved().currentDay).toBe(11)
    expect(screen.getByRole('button', { name: 'Dia 11, arrancar post-it' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Colar o dia 10 de volta' })).toBeTruthy()
  })

  it('sem nada arrancado não oferece colar de volta, e o foco não se perde', () => {
    open(7, 2)
    fireEvent.click(screen.getByRole('button', { name: 'Colar o dia 1 de volta' }))
    expect(screen.queryByRole('button', { name: /de volta$/ })).toBeNull()
    expect(document.activeElement?.textContent).toBe('1')
  })

  it('recomeçar abre as opções e desistir não muda nada', async () => {
    open(7, 3)
    const restart = screen.getByRole('button', { name: 'Começar de novo' })
    fireEvent.click(restart)
    expect(screen.getByRole('dialog', { name: 'Começar de novo?' })).toBeTruthy()
    expect(document.activeElement?.textContent).toBe('Continuar como está')
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(document.activeElement).toBe(restart)
    expect(saved().currentDay).toBe(3)
  })

  it('reinicia os post-its do mesmo desafio', async () => {
    open(7, 3)
    fireEvent.click(screen.getByRole('button', { name: 'Começar de novo' }))
    fireEvent.click(screen.getByRole('button', { name: /^Reiniciar este desafio/ }))
    expect(saved()).toMatchObject({ currentDay: 1, totalDays: 7, status: 'active' })
    expect(notes()).toHaveLength(7)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('com a parede vazia também dá para criar outro desafio, sem perder o nome', () => {
    open(7, 8)
    expect(notes()).toHaveLength(0)
    fireEvent.click(screen.getByRole('button', { name: 'Começar de novo' }))
    fireEvent.click(screen.getByRole('button', { name: /^Criar outro desafio/ }))
    expect(saved()).toMatchObject({ userName: 'Nina', totalDays: 0, status: 'onboarding' })
  })
})
