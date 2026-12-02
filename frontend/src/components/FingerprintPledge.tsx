import {
  animate,
  type AnimationPlaybackControls,
  motion,
  useMotionTemplate,
  useMotionValue,
  useTransform,
} from 'framer-motion'
import { Fingerprint } from 'lucide-react'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { BackButton } from './BackButton'
import { Mascot } from './Mascot'

const HOLD_SECONDS = 1.8
/** Tempo para a pessoa ver a tela tomada pela cor antes de entrar no quarto. */
const SEALED_PAUSE_MS = 1300
const HALO_RADIUS = 92

interface FingerprintPledgeProps {
  userName: string
  totalDays: number
  onSealed: () => void
  onBack: () => void
}

export function FingerprintPledge({ userName, totalDays, onSealed, onBack }: FingerprintPledgeProps) {
  const [sealed, setSealed] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const motionRef = useRef<AnimationPlaybackControls | null>(null)

  const progress = useMotionValue(0)
  const centerX = useMotionValue(0)
  const centerY = useMotionValue(0)
  const reach = useMotionValue(0)
  const radius = useTransform(() => HALO_RADIUS + progress.get() ** 2 * reach.get())
  const clipPath = useMotionTemplate`circle(${radius}px at ${centerX}px ${centerY}px)`
  const waveOpacity = useTransform(progress, [0, 0.35], [0, 1])
  const printScale = useTransform(progress, [0, 1], [1, 1.12])

  // A onda sai do centro da digital e alcança o canto mais distante da tela.
  useEffect(() => {
    const measure = () => {
      const box = buttonRef.current?.getBoundingClientRect()
      if (!box) return
      const x = box.left + box.width / 2
      const y = box.top + box.height / 2
      centerX.set(x)
      centerY.set(y)
      reach.set(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)))
    }
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(document.body)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure)
    }
  }, [centerX, centerY, reach])

  useEffect(() => () => motionRef.current?.stop(), [])

  const onSealedRef = useRef(onSealed)
  useEffect(() => {
    onSealedRef.current = onSealed
  })
  useEffect(() => {
    if (!sealed) return
    const timer = setTimeout(() => onSealedRef.current(), SEALED_PAUSE_MS)
    return () => clearTimeout(timer)
  }, [sealed])

  const seal = () => {
    progress.set(1)
    // O Safari não tem vibração; lá o retorno é só visual.
    navigator.vibrate?.(60)
    setSealed(true)
  }

  const press = () => {
    if (sealed) return
    motionRef.current?.stop()
    motionRef.current = animate(progress, 1, {
      duration: HOLD_SECONDS * (1 - progress.get()),
      ease: 'linear',
      onComplete: seal,
    })
  }

  const release = () => {
    if (sealed) return
    motionRef.current?.stop()
    motionRef.current = animate(progress, 0, { duration: 0.4, ease: 'easeOut' })
  }

  const isHoldKey = (event: KeyboardEvent) => event.key === ' ' || event.key === 'Enter'

  return (
    <main className="relative min-h-dvh overflow-hidden bg-[#FFF7D6] select-none">
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[#F3C8D4]"
        style={{ clipPath, opacity: waveOpacity }}
      />

      {!sealed && <BackButton onClick={onBack} />}

      <div className="relative mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center p-safe text-center with-back-navigation">
        <Mascot mood={sealed ? 'excited' : 'proud'} className="w-[clamp(6.5rem,21dvh,10rem)]" />
        <div aria-live="polite" className="mt-2 flex flex-col items-center gap-3">
          <h1 className="text-[clamp(2rem,5vw,3.25rem)] leading-[1.05] font-black tracking-tight text-balance">
            {sealed ? 'Combinado!' : 'Seu compromisso começa agora'}
          </h1>
          <p className="max-w-sm text-base leading-relaxed font-semibold text-balance sm:text-lg">
            {sealed
              ? `${userName}, eu vou estar na sua parede.`
              : `${userName}, ${totalDays === 1 ? 'será 1 dia' : `serão ${totalDays} dias`}. Eu fico com você até o último post-it.`}
          </p>
        </div>

        <button
          ref={buttonRef}
          type="button"
          aria-label="Segure a digital para se comprometer"
          aria-describedby="pledge-instructions"
          className={`relative mt-6 grid size-44 touch-none place-items-center rounded-full border-[3px] border-ink bg-paper shadow-[4px_4px_0_var(--color-ink)] transition-[translate,box-shadow,opacity] duration-150 active:translate-x-1 active:translate-y-1 active:shadow-none motion-reduce:transition-none ${sealed ? 'opacity-0' : ''}`}
          style={{ WebkitTouchCallout: 'none' }}
          onPointerDown={(event) => {
            if (event.button !== 0) return
            // Mantém o gesto mesmo se o dedo escorregar para fora do botão.
            event.currentTarget.setPointerCapture?.(event.pointerId)
            press()
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onContextMenu={(event) => event.preventDefault()}
          onKeyDown={(event) => {
            if (!isHoldKey(event)) return
            event.preventDefault()
            if (!event.repeat) press()
          }}
          onKeyUp={(event) => {
            if (!isHoldKey(event)) return
            event.preventDefault()
            release()
          }}
          onBlur={release}
          // Leitores de tela ativam com um clique sem ponteiro, sem como segurar.
          onClick={(event) => {
            if (event.detail === 0 && !sealed) press()
          }}
        >
          <svg aria-hidden="true" viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full">
            <circle cx="50" cy="50" r="42" fill="none" stroke="#F3C8D4" strokeWidth="3" />
            <motion.circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              transform="rotate(-90 50 50)"
              style={{ pathLength: progress }}
              initial={false}
            />
          </svg>
          <motion.span
            style={{ scale: printScale }}
            className="pointer-events-none"
          >
            <Fingerprint aria-hidden="true" size={100} strokeWidth={1.5} />
          </motion.span>
        </button>

        <div className={`mt-5 flex w-full max-w-sm flex-col gap-6 ${sealed ? 'invisible' : ''}`}>
          <div id="pledge-instructions" className="space-y-1">
            <p className="font-black">Pressione e segure para começar</p>
            <p className="text-sm text-ink/75">Segure até a confirmação preencher a tela.</p>
          </div>
        </div>
      </div>
    </main>
  )
}
