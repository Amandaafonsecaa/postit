import type { ChallengeState } from '../types/challenge'

/**
 * Único ponto do app que conhece o localStorage. Quando houver /backend,
 * a troca por chamadas HTTP acontece aqui e no hook useChallengeStorage.
 */
const STORAGE_KEY = 'postit_wall_challenge_v1'

/**
 * Última alteração que o navegador recusou gravar (cota, modo privado ou
 * cookies bloqueados no Safari). Tem prioridade sobre o valor antigo em disco.
 */
let unsaved: { value: ChallengeState | null } | null = null

function isChallengeState(data: unknown): data is ChallengeState {
  if (typeof data !== 'object' || data === null) return false
  const s = data as Record<string, unknown>

  if (
    typeof s.userName !== 'string' ||
    typeof s.challengeTitle !== 'string' ||
    typeof s.halfwayCelebrated !== 'boolean' ||
    typeof s.onboardingCompleted !== 'boolean' ||
    (s.startedAt !== null && typeof s.startedAt !== 'string') ||
    !Number.isInteger(s.totalDays) ||
    !Number.isInteger(s.currentDay)
  ) {
    return false
  }

  const totalDays = s.totalDays as number
  const currentDay = s.currentDay as number

  switch (s.status) {
    case 'onboarding':
      return totalDays >= 0 && currentDay === 1
    case 'pledge':
      return totalDays >= 1 && currentDay === 1
    case 'active':
      return currentDay >= 1 && currentDay <= totalDays
    case 'completed':
      return totalDays >= 1 && currentDay === totalDays + 1
    default:
      return false
  }
}

/** Devolve null se não houver desafio salvo ou se os dados estiverem corrompidos. */
export function loadChallenge(): ChallengeState | null {
  if (unsaved) return unsaved.value
  try {
    const data: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null')
    return isChallengeState(data) ? data : null
  } catch {
    return null
  }
}

/** Devolve false se o estado ficou só em memória e vai se perder ao fechar a aba. */
export function saveChallenge(state: ChallengeState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    unsaved = null
    return true
  } catch {
    unsaved = { value: state }
    return false
  }
}

export function clearChallenge(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
    unsaved = null
  } catch {
    unsaved = { value: null }
  }
}

/** Avisa quando outra aba altera o desafio. Devolve a função de cancelamento. */
export function subscribeToChallenge(onChange: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    // key é null quando a outra aba chama localStorage.clear().
    if (event.key === STORAGE_KEY || event.key === null) onChange()
  }
  window.addEventListener('storage', handleStorage)
  return () => window.removeEventListener('storage', handleStorage)
}
