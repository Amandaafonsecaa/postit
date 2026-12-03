import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearChallenge } from '../utils/storage'
import { useChallengeStorage } from './useChallengeStorage'

const KEY = 'postit_wall_challenge_v1'

const start = (totalDays: number) => {
  const view = renderHook(() => useChallengeStorage())
  act(() => view.result.current.setUserName('Nina'))
  act(() => view.result.current.setTotalDays(totalDays))
  act(() => view.result.current.completeOnboarding('  Ler  '))
  act(() => view.result.current.sealPledge())
  return view
}

beforeEach(() => {
  clearChallenge()
  localStorage.clear()
})
afterEach(cleanup)

describe('useChallengeStorage', () => {
  it('começa no onboarding quando não há nada salvo', () => {
    const { result } = renderHook(() => useChallengeStorage())
    expect(result.current.challenge.status).toBe('onboarding')
    expect(result.current.challenge.onboardingCompleted).toBe(false)
  })

  it('depois do onboarding espera o juramento, mesmo recarregando', () => {
    const first = renderHook(() => useChallengeStorage())
    act(() => first.result.current.setUserName(' Nina '))
    act(() => first.result.current.setTotalDays(7))
    act(() => first.result.current.completeOnboarding(' Ler '))
    first.unmount()
    const { result } = renderHook(() => useChallengeStorage())
    expect(result.current.challenge).toMatchObject({
      status: 'pledge',
      onboardingCompleted: true,
      userName: 'Nina',
      totalDays: 7,
      challengeTitle: 'Ler',
      startedAt: null,
    })
  })

  it.each([0, -1, 2.5, NaN, 366])('recusa duração inválida: %s', (totalDays) => {
    const { result } = renderHook(() => useChallengeStorage())
    act(() => result.current.setTotalDays(totalDays))
    expect(result.current.challenge.totalDays).toBe(0)
  })

  it('não conclui a conversa sem nome ou sem dias', () => {
    const { result } = renderHook(() => useChallengeStorage())
    act(() => result.current.setUserName('   '))
    act(() => result.current.setTotalDays(7))
    act(() => result.current.completeOnboarding(''))
    expect(result.current.challenge.status).toBe('onboarding')
  })

  it('guarda nome e dias no meio da conversa', () => {
    const first = renderHook(() => useChallengeStorage())
    act(() => first.result.current.setUserName('Nina'))
    act(() => first.result.current.setTotalDays(15))
    first.unmount()
    const { result } = renderHook(() => useChallengeStorage())
    expect(result.current.challenge).toMatchObject({ userName: 'Nina', totalDays: 15 })
  })

  it('permite voltar do juramento para a conversa', () => {
    const { result } = renderHook(() => useChallengeStorage())
    act(() => result.current.setUserName('Nina'))
    act(() => result.current.setTotalDays(15))
    act(() => result.current.completeOnboarding(''))
    act(() => result.current.reopenOnboarding())
    expect(result.current.challenge).toMatchObject({
      status: 'onboarding',
      onboardingCompleted: false,
      totalDays: 15,
    })
  })

  it('o juramento ativa a parede e registra a data', () => {
    const { result } = start(7)
    expect(result.current.challenge.status).toBe('active')
    expect(result.current.challenge.startedAt).toMatch(/^\d{4}-\d\d-\d\dT/)
  })

  it('não ativa a parede sem onboarding', () => {
    const { result } = renderHook(() => useChallengeStorage())
    act(() => result.current.sealPledge())
    expect(result.current.challenge.status).toBe('onboarding')
  })

  it('só arranca o próximo post-it da sequência', () => {
    const { result } = start(7)
    act(() => result.current.completeDay(2))
    expect(result.current.challenge.currentDay).toBe(1)
    act(() => result.current.completeDay(1))
    expect(result.current.challenge.currentDay).toBe(2)
  })

  it('toque duplo no mesmo post-it conta uma vez', () => {
    const { result } = start(7)
    act(() => {
      result.current.completeDay(1)
      result.current.completeDay(1)
    })
    expect(result.current.challenge.currentDay).toBe(2)
  })

  it('mantém o progresso ao recarregar', () => {
    const first = start(7)
    act(() => first.result.current.completeDay(1))
    first.unmount()
    const { result } = renderHook(() => useChallengeStorage())
    expect(result.current.challenge.currentDay).toBe(2)
  })

  it('com 5 dias, o marco aparece após o 2º e nunca mais depois de exibido', () => {
    const first = start(5)
    act(() => first.result.current.completeDay(1))
    expect(first.result.current.isHalfwayPending).toBe(false)
    act(() => first.result.current.completeDay(2))
    expect(first.result.current.isHalfwayPending).toBe(true)
    act(() => first.result.current.markHalfwayCelebrated())
    expect(first.result.current.isHalfwayPending).toBe(false)
    first.unmount()
    const { result } = renderHook(() => useChallengeStorage())
    expect(result.current.isHalfwayPending).toBe(false)
  })

  it('desafio de 1 dia não tem marco de metade', () => {
    const { result } = start(1)
    expect(result.current.isHalfwayPending).toBe(false)
  })

  it('arrancar o último post-it conclui o desafio', () => {
    const { result } = start(1)
    act(() => result.current.completeDay(1))
    expect(result.current.challenge).toMatchObject({ status: 'completed', currentDay: 2 })
  })

  it('cola de volta só o último post-it arrancado, mesmo com toque duplo', () => {
    const { result } = start(7)
    for (const day of [1, 2, 3]) act(() => result.current.completeDay(day))
    act(() => result.current.restoreDay(1))
    expect(result.current.challenge.currentDay).toBe(4)
    act(() => {
      result.current.restoreDay(3)
      result.current.restoreDay(3)
    })
    expect(result.current.challenge.currentDay).toBe(3)
  })

  it('não há o que colar de volta antes do primeiro dia', () => {
    const { result } = start(7)
    act(() => result.current.restoreDay(0))
    expect(result.current.challenge.currentDay).toBe(1)
  })

  it('colar de volta o último dia reabre o desafio concluído', () => {
    const { result } = start(1)
    act(() => result.current.completeDay(1))
    act(() => result.current.restoreDay(1))
    expect(result.current.challenge).toMatchObject({ status: 'active', currentDay: 1 })
  })

  it('reiniciar devolve todos os post-its e mantém o mesmo desafio', () => {
    const first = start(2)
    act(() => first.result.current.completeDay(1))
    act(() => first.result.current.markHalfwayCelebrated())
    act(() => first.result.current.completeDay(2))
    act(() => first.result.current.restartChallenge())
    first.unmount()
    const { result } = renderHook(() => useChallengeStorage())
    expect(result.current.challenge).toMatchObject({
      userName: 'Nina',
      challengeTitle: 'Ler',
      totalDays: 2,
      currentDay: 1,
      halfwayCelebrated: false,
      status: 'active',
    })
  })

  it('criar outro desafio apaga o atual, mas lembra o nome', () => {
    const first = start(7)
    act(() => first.result.current.completeDay(1))
    act(() => first.result.current.startNewChallenge())
    first.unmount()
    const { result } = renderHook(() => useChallengeStorage())
    expect(result.current.challenge).toMatchObject({
      userName: 'Nina',
      challengeTitle: '',
      totalDays: 0,
      currentDay: 1,
      startedAt: null,
      status: 'onboarding',
    })
  })

  it('acompanha mudanças feitas em outra aba', () => {
    const { result } = start(7)
    const other = { ...result.current.challenge, currentDay: 4 }
    localStorage.setItem(KEY, JSON.stringify(other))
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: KEY }))
    })
    expect(result.current.challenge.currentDay).toBe(4)
  })

  it('segue funcionando e sinaliza quando não consegue persistir', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('cheio', 'QuotaExceededError')
    })
    const { result } = start(7)
    act(() => result.current.completeDay(1))
    expect(result.current.challenge.currentDay).toBe(2)
    expect(result.current.isPersisted).toBe(false)
  })
})
