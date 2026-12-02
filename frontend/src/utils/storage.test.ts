import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ChallengeState } from '../types/challenge'
import { clearChallenge, loadChallenge, saveChallenge } from './storage'

const KEY = 'postit_wall_challenge_v1'
const saved: ChallengeState = {
  userName: 'Nina',
  challengeTitle: 'Ler 20 páginas',
  totalDays: 30,
  currentDay: 6,
  halfwayCelebrated: false,
  onboardingCompleted: true,
  startedAt: '2026-12-02T09:18:00.000Z',
  status: 'active',
}

const failWrites = () =>
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('cheio', 'QuotaExceededError')
  })

beforeEach(() => {
  clearChallenge()
  localStorage.clear()
})

describe('storage', () => {
  it('lê uma conversa interrompida depois de escolher os dias', () => {
    const draft = { ...saved, currentDay: 1, onboardingCompleted: false, startedAt: null, status: 'onboarding' }
    localStorage.setItem(KEY, JSON.stringify(draft))
    expect(loadChallenge()).toEqual(draft)
  })

  it('lê um desafio gravado no formato da especificação', () => {
    localStorage.setItem(KEY, JSON.stringify(saved))
    expect(loadChallenge()).toEqual(saved)
  })

  it('grava na chave da especificação', () => {
    expect(saveChallenge(saved)).toBe(true)
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual(saved)
  })

  it('apaga o desafio', () => {
    saveChallenge(saved)
    clearChallenge()
    expect(localStorage.getItem(KEY)).toBeNull()
    expect(loadChallenge()).toBeNull()
  })

  it('com a cota estourada, avisa e usa a memória em vez do valor antigo', () => {
    saveChallenge(saved)
    failWrites()
    const newer = { ...saved, currentDay: 7 }
    expect(saveChallenge(newer)).toBe(false)
    expect(loadChallenge()).toEqual(newer)
  })

  it('volta a gravar no navegador quando a cota é liberada', () => {
    const spy = failWrites()
    saveChallenge(saved)
    spy.mockRestore()
    expect(saveChallenge({ ...saved, currentDay: 8 })).toBe(true)
    localStorage.setItem(KEY, JSON.stringify({ ...saved, currentDay: 9 }))
    expect(loadChallenge()?.currentDay).toBe(9)
  })

  it('funciona em memória quando o Safari bloqueia o acesso ao localStorage', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('bloqueado', 'SecurityError')
    })
    expect(loadChallenge()).toBeNull()
    expect(saveChallenge(saved)).toBe(false)
    expect(loadChallenge()).toEqual(saved)
    clearChallenge()
    expect(loadChallenge()).toBeNull()
  })

  it.each([
    ['JSON quebrado', '{oops'],
    ['null', 'null'],
    ['campo ausente', JSON.stringify({ totalDays: 30 })],
    ['dia além do fim', JSON.stringify({ ...saved, currentDay: 32 })],
    ['dia fracionado', JSON.stringify({ ...saved, currentDay: 1.5 })],
    ['ativo sem dias', JSON.stringify({ ...saved, totalDays: 0, currentDay: 1 })],
    ['ativo com parede vazia', JSON.stringify({ ...saved, currentDay: 31 })],
    ['concluído com post-its sobrando', JSON.stringify({ ...saved, status: 'completed' })],
    ['status desconhecido', JSON.stringify({ ...saved, status: 'x' })],
  ])('ignora dados inválidos: %s', (_name, raw) => {
    localStorage.setItem(KEY, raw)
    expect(loadChallenge()).toBeNull()
  })
})
