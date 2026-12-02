import { type FormEvent, useState } from 'react'
import { type ChallengeStore, isValidDuration, MAX_DAYS } from '../hooks/useChallengeStorage'
import { BackButton } from './BackButton'
import { Mascot, type MascotMood } from './Mascot'
import { SpeechBubble } from './SpeechBubble'

type Step = 'hello' | 'name' | 'days' | 'goal'

const moods: Record<Step, MascotMood> = {
  hello: 'shy',
  name: 'proud',
  days: 'curious',
  goal: 'excited',
}

const previous: Record<Exclude<Step, 'hello'>, Step> = { name: 'hello', days: 'name', goal: 'days' }

const quickDays = [
  { days: 7, color: 'bg-postit-green' },
  { days: 15, color: 'bg-postit-orange' },
  { days: 21, color: 'bg-postit-blue' },
  { days: 30, color: 'bg-postit-pink' },
]

export function MascotOnboarding({ store }: { store: ChallengeStore }) {
  const { challenge } = store
  // Ao recarregar, a conversa volta à primeira pergunta ainda sem resposta.
  const [step, setStep] = useState<Step>(() =>
    !challenge.userName ? 'hello' : challenge.totalDays === 0 ? 'days' : 'goal',
  )
  const [knowsMascot, setKnowsMascot] = useState(false)
  const [name, setName] = useState(challenge.userName)
  const [customDays, setCustomDays] = useState('')
  const [title, setTitle] = useState(challenge.challengeTitle)
  const [error, setError] = useState('')

  const goTo = (next: Step) => {
    setError('')
    setStep(next)
  }

  const answerHello = (knows: boolean) => {
    setKnowsMascot(knows)
    goTo('name')
  }

  const submitName = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return setError('Escreva seu nome ou apelido para continuar.')
    store.setUserName(name)
    goTo('days')
  }

  const chooseDays = (days: number) => {
    if (!isValidDuration(days)) return setError(`Escolha um número inteiro de 1 a ${MAX_DAYS}.`)
    store.setTotalDays(days)
    goTo('goal')
  }

  const speech: Record<Step, string> = {
    hello: 'Ei... a gente se conhece?',
    name: knowsMascot
      ? 'Eu sabia! Só me escapou uma coisa... qual é o seu nome?'
      : 'Prazer! Eu sou o Post-it. E você, qual é o seu nome?',
    days: `${challenge.userName}, quantos dias vai durar o seu desafio?`,
    goal: 'Quer me contar qual é o desafio? Se quiser guardar segredo, tudo bem!',
  }

  return (
    <main className={`mx-auto flex min-h-dvh max-w-5xl flex-col items-center justify-center gap-6 p-safe md:flex-row md:gap-14 ${step !== 'hello' ? 'with-back-navigation' : ''}`}>
      {step !== 'hello' && <BackButton onClick={() => goTo(previous[step])} />}
      <Mascot mood={moods[step]} className="order-2 w-[min(62vw,34dvh)] shrink-0 md:order-none md:w-[42%]" />

      {/* No celular o balão fica acima do mascote e as respostas abaixo. */}
      <div className="contents md:flex md:flex-1 md:flex-col md:gap-8">
        <div className="order-1 w-full max-w-md">
          <SpeechBubble>{speech[step]}</SpeechBubble>
        </div>

        <div className="order-3 flex w-full max-w-md flex-col items-start gap-4">
          {step === 'hello' && (
            <div className="flex w-full flex-wrap gap-3">
              <button type="button" className="btn welcome-button welcome-button-primary" onClick={() => answerHello(true)}>
                Sim, já sou de casa!
              </button>
              <button type="button" className="btn welcome-button welcome-button-secondary" onClick={() => answerHello(false)}>
                Não, prazer!
              </button>
            </div>
          )}

          {step === 'name' && (
            <form onSubmit={submitName} className="flex w-full flex-col items-start gap-4">
              <label className="w-full font-bold">
                Seu nome
                <input
                  className="field"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={30}
                  autoComplete="given-name"
                  enterKeyHint="next"
                />
              </label>
              <button className="paper-button paper-button-pink min-h-[3.25rem] w-full sm:w-auto" type="submit">
                Esse é meu nome
              </button>
            </form>
          )}

          {step === 'days' && (
            <>
              <p className="font-bold">Cada dia vira um post-it na sua parede.</p>
              <div className="grid w-full grid-cols-4 gap-3">
                {quickDays.map(({ days, color }, index) => (
                  <button
                    key={days}
                    type="button"
                    aria-label={`${days} dias`}
                    onClick={() => chooseDays(days)}
                    className={`${color} ${index % 2 ? 'rotate-2' : '-rotate-2'} brutal brutal-press aspect-square font-hand text-5xl font-bold`}
                  >
                    {days}
                  </button>
                ))}
              </div>
              <form
                className="flex w-full flex-wrap items-end gap-3"
                onSubmit={(event) => {
                  event.preventDefault()
                  chooseDays(Number(customDays))
                }}
              >
                <label className="min-w-40 flex-1 font-bold">
                  Outra quantidade
                  <input
                    className="field"
                    value={customDays}
                    onChange={(event) => setCustomDays(event.target.value.replace(/\D/g, ''))}
                    inputMode="numeric"
                    maxLength={3}
                  />
                </label>
                {customDays && (
                  <button className="btn bg-white">
                    Usar {customDays} {Number(customDays) === 1 ? 'dia' : 'dias'}
                  </button>
                )}
              </form>
            </>
          )}

          {step === 'goal' && (
            <form
              className="flex w-full flex-col items-start gap-5"
              onSubmit={(event) => {
                event.preventDefault()
                store.completeOnboarding(title)
              }}
            >
              <label className="w-full font-bold">
                Seu desafio (opcional)
                <input
                  className="field"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Ler 20 páginas por dia"
                  maxLength={80}
                />
              </label>
              <div className="grid min-h-[3.25rem] w-full grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 sm:gap-4">
                <button type="submit" className="paper-button paper-button-pink" disabled={!title.trim()}>
                  Contar
                </button>
                <button type="button" className="paper-button" onClick={() => store.completeOnboarding('')}>
                  Guardar segredo
                </button>
              </div>
            </form>
          )}

          {error && (
            <p role="alert" className="font-bold">
              {error}
            </p>
          )}

        </div>
      </div>
    </main>
  )
}
