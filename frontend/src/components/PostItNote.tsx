import { motion } from 'framer-motion'

/** Variações fixas por dia: o papel não muda de jeito ao recarregar. */
const tilts = [-2.6, 1.8, -1, 2.8, -2, 1.2, -3, 2.2]
const nudges = [1, -3, 3, -2, 4, -3, 0]
const curls = [13, 17, 11, 15, 19]

const INK = '#252321'
const spring = { type: 'spring', stiffness: 260, damping: 18 } as const

/** Folha com a ponta inferior direita levantada em `c` unidades. */
const sheet = (c: number) => `M 4 4 L 96 3 L 97 ${97 - c} L ${97 - c} 97 Q 50 99 3 95 Q 5 50 4 4 Z`
const flap = (c: number) =>
  `M 97 ${97 - c} Q ${97 - c * 0.5} ${97 - c * 0.82} ${97 - c * 0.92} ${97 - c * 1.02} Q ${97 - c * 0.72} ${97 - c * 0.45} ${97 - c} 97 Z`
/** Quanto mais solta a ponta, mais a sombra escapa por baixo dela. */
const shadow = (c: number) => `M 8 10 L 101 9 L ${101 + c * 0.1} ${103 - c * 0.5} L ${103 - c * 0.5} 103 Q 50 104 8 101 Z`

interface PostItNoteProps {
  day: number
  isNext: boolean
  onTear: () => void
}

export function PostItNote({ day, isNext, onTear }: PostItNoteProps) {
  const tilt = tilts[(day - 1) % tilts.length]
  const curl = isNext ? 27 : curls[(day - 1) % curls.length]
  const mirrored = !isNext && day % 3 === 0

  // Repouso completo: um papel colado de volta no meio da queda retorna daqui.
  const placed = { rotate: tilt, y: nudges[(day - 1) % nudges.length], x: 0, rotateX: 0, scale: 1, opacity: 1, zIndex: 0 }

  const shape = (path: (c: number) => string) => ({
    initial: false as const,
    variants: { rest: { d: path(curl) }, peel: { d: path(isNext ? 42 : curl) } },
    transition: spring,
  })

  return (
    <motion.button
      type="button"
      aria-disabled={!isNext}
      aria-label={isNext ? `Dia ${day}, arrancar post-it` : `Dia ${day}, espera a vez`}
      onClick={() => isNext && onTear()}
      className="wall-note"
      data-next={isNext || undefined}
      data-color={day % 2 ? 'yellow' : 'pink'}
      style={{ transformPerspective: 700, originY: 0 }}
      variants={{ away: { ...placed, scale: 1.35, opacity: 0, y: -24 }, rest: placed, peel: placed }}
      transition={spring}
      initial="away"
      animate="rest"
      whileHover="peel"
      whileFocus="peel"
      // Descola de baixo para cima, solta da cola e cai atrás da escrivaninha.
      exit={{
        zIndex: 5,
        rotateX: [0, 46, 60, 16],
        rotate: [tilt, tilt, tilt + 5, tilt + 32],
        y: [0, -6, 4, 1000],
        x: [0, 0, 8, 60],
        transition: { duration: 1.1, times: [0, 0.28, 0.42, 1], ease: ['easeOut', 'easeInOut', 'easeIn'] },
      }}
    >
      <svg aria-hidden viewBox="0 0 100 100" className="wall-note-art">
        {/* A sombra não espelha: a luz do quarto vem sempre da esquerda. */}
        <motion.path {...shape(shadow)} fill="#E6D0A6" />
        <g transform={mirrored ? 'translate(100 0) scale(-1 1)' : undefined} strokeLinejoin="round">
          <motion.path {...shape(sheet)} fill="var(--note-color)" />
          <path d="M 4 4 L 96 3 L 96.4 19 L 4.4 20 Z" fill="var(--note-glue)" />
          <motion.path {...shape(sheet)} className="note-line" fill="none" stroke={INK} />
          <motion.path {...shape(flap)} className="note-line" fill="var(--note-back)" stroke={INK} />
        </g>
      </svg>
      <span className="relative">{day}</span>
    </motion.button>
  )
}
