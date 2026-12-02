/**
 * onboarding: conversando com o mascote
 * pledge:     dias definidos, falta selar com a digital
 * active:     parede em andamento
 * completed:  último post-it arrancado
 */
export type ChallengeStatus = 'onboarding' | 'pledge' | 'active' | 'completed'

export interface ChallengeState {
  userName: string
  challengeTitle: string
  /** 0 enquanto a pessoa ainda não escolheu a duração. */
  totalDays: number
  /** Próximo post-it a arrancar; vale totalDays + 1 quando a parede está vazia. */
  currentDay: number
  halfwayCelebrated: boolean
  onboardingCompleted: boolean
  /** Data ISO do juramento; null antes dele. */
  startedAt: string | null
  status: ChallengeStatus
}
