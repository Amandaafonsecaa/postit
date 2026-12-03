import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ChallengeStore } from '../hooks/useChallengeStorage'
import { fitNotes } from '../utils/fitNotes'
import { PostItNote } from './PostItNote'
import { RestartDialog } from './RestartDialog'
import { Bookshelf, DeskThings, PersonalBoard, WindowLight } from './RoomScenery'

interface RoomWallProps {
  store: ChallengeStore
  /** Abre o quarto a partir da cor do juramento. */
  reveal: boolean
}

export function RoomWall({ store, reveal }: RoomWallProps) {
  const { userName, challengeTitle, totalDays, currentDay } = store.challenge
  const [flash, setFlash] = useState(0)
  const prefersCalm = useReducedMotion()
  const [isChoosingRestart, setIsChoosingRestart] = useState(false)
  const lastTorn = currentDay - 1

  const freeWall = useRef<HTMLDivElement>(null)
  const notesList = useRef<HTMLOListElement>(null)
  const restartButton = useRef<HTMLButtonElement>(null)
  const shouldMoveFocus = useRef(false)
  const [space, setSpace] = useState({ width: 340, height: 440 })

  // Mede só a parede livre, que não depende dos post-its: não há laço de medição.
  useLayoutEffect(() => {
    const area = freeWall.current
    if (!area || typeof ResizeObserver === 'undefined') return
    const measure = () => setSpace({ width: area.clientWidth, height: area.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(area)
    return () => observer.disconnect()
  }, [])

  const { rows, size, gap } = useMemo(
    () => fitNotes(totalDays, Math.max(space.width, 60), Math.max(space.height, 60)),
    [totalDays, space],
  )

  // Cada papel ocupa 2 colunas; fileiras mais curtas começam meia casa adiante.
  const rowStarts = useMemo(() => {
    const starts = new Map<number, number>()
    let day = 1
    for (const length of rows) {
      starts.set(day, rows[0] - length + 1)
      day += length
    }
    return starts
  }, [rows])

  // O post-it focado some da parede; sem isto o teclado perderia o lugar.
  useLayoutEffect(() => {
    if (!shouldMoveFocus.current) return
    shouldMoveFocus.current = false
    const nextNote = notesList.current?.children[currentDay - 1]?.querySelector('button')
    ;(nextNote ?? restartButton.current)?.focus({ preventScroll: true })
  }, [currentDay])

  const tear = (day: number) => {
    shouldMoveFocus.current = true
    store.completeDay(day)
  }

  const restore = () => {
    // No dia 1 o próprio botão some; nos outros, o foco fica para desfazer mais de um.
    shouldMoveFocus.current = lastTorn === 1
    store.restoreDay(lastTorn)
  }

  const closeRestart = () => {
    setIsChoosingRestart(false)
    restartButton.current?.focus({ preventScroll: true })
  }

  return (
    <div className="min-h-dvh bg-[#F3C8D4]">
      <motion.main
        className="room"
        initial={reveal ? { clipPath: 'circle(0% at 50% 70%)' } : false}
        animate={{ clipPath: 'circle(150% at 50% 70%)' }}
        transition={{ duration: 1.1, ease: [0.7, 0, 0.3, 1] }}
      >
        <WindowLight />
        <PersonalBoard />
        <Bookshelf onFlash={() => setFlash((count) => count + 1)} />

        <div className="room-wall">
          <header className="room-label">
            <h1 className={challengeTitle ? 'room-label-title' : 'sr-only'}>
              {challengeTitle || `Parede de ${userName}`}
            </h1>
            <p aria-live="polite">
              {currentDay - 1} de {totalDays} {totalDays === 1 ? 'dia concluído' : 'dias concluídos'}
            </p>
          </header>

          <div className="room-notes-area">
            <div ref={freeWall} aria-hidden className="room-free-wall" />
            <ol
              ref={notesList}
              className="wall-notes"
              style={
                {
                  '--note': `${size}px`,
                  gap: `${gap}px`,
                  gridTemplateColumns: `repeat(${rows[0] * 2}, ${(size - gap) / 2}px)`,
                } as React.CSSProperties
              }
            >
              {Array.from({ length: totalDays }, (_, index) => index + 1).map((day) => {
                const start = rowStarts.get(day)
                return (
                  // O espaço do dia arrancado continua ali: a parede vai ficando vazia.
                  <li
                    key={day}
                    aria-hidden={day < currentDay || undefined}
                    style={{ gridColumn: start ? `${start} / span 2` : 'span 2' }}
                  >
                    <AnimatePresence initial={false}>
                      {day >= currentDay && (
                        <PostItNote key={day} day={day} isNext={day === currentDay} onTear={() => tear(day)} />
                      )}
                    </AnimatePresence>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>

        <div className="room-desk">
          <DeskThings />
          <div className="room-tags">
            {lastTorn > 0 && (
              <button type="button" className="room-tag" onClick={restore}>
                Colar o dia {lastTorn} de volta
              </button>
            )}
            <button ref={restartButton} type="button" className="room-tag" onClick={() => setIsChoosingRestart(true)}>
              Começar de novo
            </button>
          </div>
        </div>
      </motion.main>

      <AnimatePresence>
        {isChoosingRestart && (
          <RestartDialog
            totalDays={totalDays}
            onRestart={() => {
              store.restartChallenge()
              closeRestart()
            }}
            onCreateNew={store.startNewChallenge}
            onClose={closeRestart}
          />
        )}
      </AnimatePresence>

      {flash > 0 && (
        <motion.div
          key={flash}
          aria-hidden
          data-testid="camera-flash"
          className="camera-flash"
          initial={{ opacity: prefersCalm ? 0.35 : 0.95 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          onAnimationComplete={() => setFlash(0)}
        />
      )}
    </div>
  )
}
