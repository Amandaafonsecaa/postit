import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChallengeState } from '../types/challenge'
import {
  loadChallenge,
  saveChallenge,
  subscribeToChallenge,
} from '../utils/storage'

export const MAX_DAYS = 365

export const isValidDuration = (days: number) =>
  Number.isInteger(days) && days >= 1 && days <= MAX_DAYS

const initialChallenge: ChallengeState = {
  userName: '',
  challengeTitle: '',
  totalDays: 0,
  currentDay: 1,
  halfwayCelebrated: false,
  onboardingCompleted: false,
  startedAt: null,
  status: 'onboarding',
}

export function useChallengeStorage() {
  const [challenge, setChallenge] = useState(() => loadChallenge() ?? initialChallenge)
  const [isPersisted, setIsPersisted] = useState(true)
  // Valor síncrono: dois toques antes do próximo render não podem ler o mesmo dia.
  const latest = useRef(challenge)

  const show = useCallback((next: ChallengeState) => {
    latest.current = next
    setChallenge(next)
  }, [])

  const commit = useCallback(
    (changes: Partial<ChallengeState>) => {
      const next = { ...latest.current, ...changes }
      show(next)
      setIsPersisted(saveChallenge(next))
    },
    [show],
  )

  useEffect(() => subscribeToChallenge(() => show(loadChallenge() ?? initialChallenge)), [show])

  const setUserName = useCallback(
    (name: string) => {
      if (latest.current.status !== 'onboarding' || !name.trim()) return
      commit({ userName: name.trim() })
    },
    [commit],
  )

  const setTotalDays = useCallback(
    (totalDays: number) => {
      if (latest.current.status !== 'onboarding' || !isValidDuration(totalDays)) return
      commit({ totalDays })
    },
    [commit],
  )

  const completeOnboarding = useCallback(
    (challengeTitle: string) => {
      const { status, userName, totalDays } = latest.current
      if (status !== 'onboarding' || !userName || totalDays < 1) return
      commit({ challengeTitle: challengeTitle.trim(), onboardingCompleted: true, status: 'pledge' })
    },
    [commit],
  )

  const reopenOnboarding = useCallback(() => {
    if (latest.current.status !== 'pledge') return
    commit({ onboardingCompleted: false, status: 'onboarding' })
  }, [commit])

  const sealPledge = useCallback(() => {
    if (latest.current.status !== 'pledge') return
    commit({ status: 'active', startedAt: new Date().toISOString() })
  }, [commit])

  const completeDay = useCallback(
    (day: number) => {
      const { status, currentDay, totalDays } = latest.current
      if (status !== 'active' || day !== currentDay) return
      commit({ currentDay: day + 1, status: day === totalDays ? 'completed' : 'active' })
    },
    [commit],
  )

  /** Desfaz um arranco por engano: só o último dia arrancado pode voltar. */
  const restoreDay = useCallback(
    (day: number) => {
      const { status, currentDay } = latest.current
      if ((status !== 'active' && status !== 'completed') || day < 1 || day !== currentDay - 1) return
      commit({ currentDay: day, status: 'active' })
    },
    [commit],
  )

  const markHalfwayCelebrated = useCallback(() => commit({ halfwayCelebrated: true }), [commit])

  /** Mesmo desafio, parede cheia outra vez. */
  const restartChallenge = useCallback(() => {
    const { status } = latest.current
    if (status !== 'active' && status !== 'completed') return
    commit({ currentDay: 1, halfwayCelebrated: false, status: 'active', startedAt: new Date().toISOString() })
  }, [commit])

  /** Volta à conversa já sabendo o nome. */
  const startNewChallenge = useCallback(
    () => commit({ ...initialChallenge, userName: latest.current.userName }),
    [commit],
  )

  const isHalfwayPending =
    challenge.totalDays >= 2 &&
    !challenge.halfwayCelebrated &&
    challenge.currentDay - 1 === Math.floor(challenge.totalDays / 2)

  return {
    challenge,
    isPersisted,
    isHalfwayPending,
    setUserName,
    setTotalDays,
    completeOnboarding,
    reopenOnboarding,
    sealPledge,
    completeDay,
    restoreDay,
    markHalfwayCelebrated,
    restartChallenge,
    startNewChallenge,
  }
}

export type ChallengeStore = ReturnType<typeof useChallengeStorage>
