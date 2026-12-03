import { motion } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { type ChallengeStore, isValidDuration, MAX_DAYS } from '../hooks/useChallengeStorage'
import { useChatScroll } from '../hooks/useChatScroll'
import { useVisibleViewport } from '../hooks/useVisibleViewport'
import { playMessageReceived, playMessageSent } from '../utils/sounds'
import { BackButton } from './BackButton'
import { ChatComposer, type ExpectedReply, SendButton } from './ChatComposer'
import { ContractMessage } from './ContractMessage'
import { Mascot, type MascotScene } from './Mascot'
import { SpeechBubble, TypingBubble } from './SpeechBubble'

const steps = ['hello', 'name', 'days', 'goal', 'done'] as const
type Step = (typeof steps)[number]

/** Uma história em ordem: trabalha, faz o café, bebe e comemora com bolo. */
const scenes: Record<Step, MascotScene> = {
  hello: 'laptop',
  name: 'pour',
  days: 'cup',
  goal: 'cup',
  done: 'cake',
}

/** Tempo do "digitando..." antes de cada resposta do mascote. */
const TYPING_MS = 1100
/** Na chegada, a primeira fala fica sozinha antes de as opções entrarem. */
const INTRO_MS = 1300

const quickDays = [
  { days: 7, color: 'bg-postit-green' },
  { days: 15, color: 'bg-postit-orange' },
  { days: 21, color: 'bg-postit-blue' },
  { days: 30, color: 'bg-postit-pink' },
]

const customDaysIntro = 'Na verdade, eu quero fazer o desafio de'

const countDays = (days: number) => `${days} ${days === 1 ? 'dia' : 'dias'}`

interface Message {
  from: 'mascot' | 'user'
  text: string
}

export function MascotOnboarding({ store }: { store: ChallengeStore }) {
  const { challenge } = store
  // Ao recarregar, a conversa volta à primeira pergunta ainda sem resposta.
  const [step, setStep] = useState<Step>(() =>
    !challenge.userName ? 'hello' : challenge.totalDays === 0 ? 'days' : 'goal',
  )
  /** Último passo em que o mascote já falou; atrás de `step` enquanto ele digita. */
  const [spokenStep, setSpokenStep] = useState(step)
  const [isIntroOver, setIsIntroOver] = useState(step !== 'hello')
  const [hasContract, setHasContract] = useState(false)
  const [isResumed, setIsResumed] = useState(step !== 'hello')
  const [knowsMascot, setKnowsMascot] = useState(false)
  const [name, setName] = useState(challenge.userName)
  const [customDays, setCustomDays] = useState('')
  const [title, setTitle] = useState(challenge.challengeTitle)
  const [error, setError] = useState('')

  const screen = useRef<HTMLElement>(null)
  const composer = useRef<HTMLDivElement>(null)
  const contract = useRef<HTMLButtonElement>(null)
  const hasInteracted = useRef(false)
  const isSendingContract = step === 'done' && spokenStep === 'done' && !hasContract
  const isTyping = spokenStep !== step
  const { thread, onScroll, follow } = useChatScroll(`${step}/${spokenStep}/${hasContract}`)
  useVisibleViewport(screen)

  useEffect(() => {
    if (!isTyping) return
    const timer = setTimeout(() => {
      setSpokenStep(step)
      playMessageReceived()
    }, TYPING_MS)
    return () => clearTimeout(timer)
  }, [isTyping, step])

  // O contrato vem numa mensagem própria, logo depois da última fala.
  useEffect(() => {
    if (!isSendingContract) return
    const timer = setTimeout(() => {
      setHasContract(true)
      playMessageReceived()
    }, TYPING_MS)
    return () => clearTimeout(timer)
  }, [isSendingContract])

  useEffect(() => {
    if (isIntroOver) return
    const timer = setTimeout(() => setIsIntroOver(true), INTRO_MS)
    return () => clearTimeout(timer)
  }, [isIntroOver])

  // O botão usado some da tela: o foco segue para a próxima resposta.
  useLayoutEffect(() => {
    if (!hasInteracted.current) return
    const next = contract.current ?? composer.current?.querySelector<HTMLElement>('input, button')
    next?.focus({ preventScroll: true })
  }, [spokenStep, hasContract])

  const advance = (next: Step) => {
    hasInteracted.current = true
    follow()
    setError('')
    setHasContract(false)
    setStep(next)
  }

  const answer = (next: Step) => {
    playMessageSent()
    advance(next)
  }

  const goBack = () => {
    const previous = steps[steps.indexOf(step) - 1]
    advance(previous)
    setSpokenStep(previous)
    if (previous === 'hello') setIsResumed(false)
  }

  const answerHello = (knows: boolean) => {
    setKnowsMascot(knows)
    answer('name')
  }

  const sendName = () => {
    store.setUserName(name)
    answer('days')
  }

  const chooseDays = (days: number) => {
    if (!isValidDuration(days)) return setError(`Escolha um número inteiro de 1 a ${MAX_DAYS}.`)
    store.setTotalDays(days)
    answer('goal')
  }

  const answerGoal = (goal: string) => {
    setTitle(goal.trim())
    answer('done')
  }

  const questions: Record<Step, string[]> = {
    hello: ['Ei... a gente se conhece?'],
    name: [
      isResumed
        ? 'Como é mesmo o seu nome?'
        : knowsMascot
          ? 'Eu sabia! Só me escapou uma coisa... qual é o seu nome?'
          : 'Prazer! Eu sou o PoStep. E você, qual é o seu nome?',
    ],
    days: [
      isResumed
        ? `Que bom que você voltou, ${challenge.userName}!`
        : knowsMascot
          ? `${challenge.userName}! Agora lembrei.`
          : `Que nome bonito, ${challenge.userName}!`,
      'Quantos dias vai durar o seu desafio? Cada dia vira um post-it na sua parede.',
    ],
    goal: [
      `${countDays(challenge.totalDays)}? Gostei!`,
      'Quer me contar qual é o desafio? Se quiser guardar segredo, tudo bem!',
    ],
    done: [
      title ? 'Que desafio bom! Vou torcer por você todos os dias.' : 'Segredo bem guardado!',
      'Agora só falta selar o nosso combinado.',
    ],
  }

  const answers: Record<Exclude<Step, 'done'>, string> = {
    hello: knowsMascot ? 'Sim, já sou de casa!' : 'Não, prazer!',
    name: `Meu nome é ${challenge.userName}`,
    days: quickDays.some(({ days }) => days === challenge.totalDays)
      ? countDays(challenge.totalDays)
      : `${customDaysIntro} ${countDays(challenge.totalDays)}`,
    goal: title ? `Meu desafio é ${title}` : 'Vou guardar segredo',
  }

  // Numa conversa retomada não sabemos o que foi dito no começo, então não inventamos.
  const firstStep = !isResumed ? 0 : step === 'name' ? 1 : 2
  const messages = steps.slice(firstStep).flatMap((each): (Message & { id: string })[] => {
    const position = steps.indexOf(each)
    const said: (Message & { id: string })[] = []
    if (position <= steps.indexOf(spokenStep)) {
      questions[each].forEach((text, index) => said.push({ id: `${each}-${index}`, from: 'mascot', text }))
    }
    if (each !== 'done' && position < steps.indexOf(step)) {
      said.push({ id: `${each}-answer`, from: 'user', text: answers[each] })
    }
    return said
  })

  // No fim não há o que responder: a pessoa abre o contrato na própria conversa.
  const replies: Record<Exclude<Step, 'done'>, ExpectedReply> = {
    hello: {
      type: 'options',
      hint: 'Escolha sua resposta...',
      options: [
        { label: 'Sim, já sou de casa!', onSelect: () => answerHello(true) },
        { label: 'Não, prazer!', onSelect: () => answerHello(false) },
      ],
    },
    name: {
      type: 'text',
      label: 'Seu nome',
      placeholder: 'Escreva seu nome...',
      value: name,
      maxLength: 30,
      autoComplete: 'given-name',
      onChange: (value) => {
        setName(value)
        setError('')
      },
      onSend: sendName,
      onEmpty: () => setError('Escreva seu nome ou apelido para continuar.'),
    },
    days: {
      type: 'custom',
      children: (
          <>
            <div className="grid w-full max-w-[32.5rem] grid-cols-4 gap-3">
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
              className="composer-card composer-form"
              onSubmit={(event) => {
                event.preventDefault()
                chooseDays(Number(customDays))
              }}
            >
              <label className="composer-input composer-sentence">
                {customDaysIntro}{' '}
                <input
                  value={customDays}
                  onChange={(event) => {
                    setCustomDays(event.target.value.replace(/\D/g, ''))
                    setError('')
                  }}
                  aria-invalid={error ? true : undefined}
                  autoComplete="off"
                  inputMode="numeric"
                  enterKeyHint="send"
                  maxLength={3}
                />{' '}
                {Number(customDays) === 1 ? 'dia' : 'dias'}
              </label>
              <SendButton isEmpty={!customDays} />
            </form>
          </>
      ),
    },
    goal: {
      type: 'text',
      label: 'Seu desafio (opcional)',
      placeholder: 'Conte seu desafio...',
      value: title,
      maxLength: 80,
      onChange: setTitle,
      onSend: () => answerGoal(title),
      alternative: { label: 'Guardar segredo', onSelect: () => answerGoal('') },
    },
  }

  // A conversa cresce a partir do centro: cada parte desliza até o novo lugar.
  const growth = {
    layout: 'position',
    layoutDependency: `${messages.length}-${isTyping}-${hasContract}`,
    transition: { type: 'spring', stiffness: 260, damping: 30 },
  } as const

  return (
    <main ref={screen} className="chat-screen" data-stage={step === 'hello' ? 'intro' : 'chat'}>
      {step !== 'hello' && <BackButton onClick={goBack} />}
      <div className="chat-stage">
        <div className="chat-mascot">
          <Mascot scene={scenes[spokenStep]} />
        </div>
        {/* Cabeçalho de contato, só no celular; o "digitando" já é anunciado na conversa. */}
        {step !== 'hello' && (
          <div aria-hidden className="chat-contact">
            <strong>PoStep</strong>
            <span>{isTyping || isSendingContract ? 'digitando...' : 'online'}</span>
          </div>
        )}
      </div>

      <div className="chat-column">
        {/* tabIndex: a conversa também rola pelo teclado. */}
        <motion.div
          {...growth}
          ref={thread}
          role="log"
          aria-label="Conversa com o PoStep"
          tabIndex={0}
          className="chat-thread"
          onScroll={onScroll}
        >
          {messages.map(({ id, from, text }, index) => (
            <SpeechBubble key={id} from={from} startsTurn={messages[index - 1]?.from !== from}>
              {text}
            </SpeechBubble>
          ))}
          {hasContract && (
            <ContractMessage ref={contract} onOpen={() => store.completeOnboarding(title)} />
          )}
          {(isTyping || isSendingContract) && <TypingBubble />}
        </motion.div>
        {step !== 'done' && (
          <motion.div {...growth} className="chat-answer">
            <ChatComposer
              key={step}
              ref={composer}
              expects={isTyping || !isIntroOver ? null : replies[step]}
              error={error}
            />
          </motion.div>
        )}
      </div>
    </main>
  )
}
