import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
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

  it('só recomeça depois de confirmar', () => {
    open(7, 3)
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    fireEvent.click(screen.getByRole('button', { name: 'Começar de novo' }))
    expect(saved().currentDay).toBe(3)
    confirm.mockReturnValue(true)
    fireEvent.click(screen.getByRole('button', { name: 'Começar de novo' }))
    expect(localStorage.getItem(KEY)).toBeNull()
  })

  it('com a parede vazia, recomeça sem pedir confirmação', () => {
    open(7, 8)
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    expect(notes()).toHaveLength(0)
    fireEvent.click(screen.getByRole('button', { name: 'Começar novo desafio' }))
    expect(confirm).not.toHaveBeenCalled()
    expect(localStorage.getItem(KEY)).toBeNull()
  })
})
