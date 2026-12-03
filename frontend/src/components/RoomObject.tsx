import { animate, motion, useAnimationControls, useMotionValue, useTransform } from 'framer-motion'
import { type PointerEvent, type ReactNode, useEffect, useRef } from 'react'
import { line, SAGE } from './roomStyle'

interface RoomObjectProps {
  label: string
  onPress: (element: SVGGElement) => void
  pressed?: boolean
  children: ReactNode
}

/**
 * Objeto do cenário que responde a mouse, toque e teclado. Os filhos animam
 * com as variantes "rest" e "hover"; foco pelo teclado conta como hover.
 */
export function RoomObject({ label, onPress, pressed, children }: RoomObjectProps) {
  return (
    <motion.g
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={pressed}
      className="room-object"
      initial={false}
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
      onClick={(event) => onPress(event.currentTarget as SVGGElement)}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        if (!event.repeat) onPress(event.currentTarget as SVGGElement)
      }}
    >
      {children}
    </motion.g>
  )
}

interface LeafProps {
  x: number
  y: number
  turn: number
  size?: number
  /** Muda a cada toque na planta inteira. */
  shake: number
}

/** Folha presa pela base: balança quando o ponteiro passa ou a planta é tocada. */
export function Leaf({ x, y, turn, size = 1, shake }: LeafProps) {
  const controls = useAnimationControls()
  const sway = (strength: number, delay = 0) =>
    void controls.start({
      rotate: [0, 20, -15, 9, -4, 0].map((angle) => angle * strength),
      transition: { duration: 1.1, delay, ease: 'easeInOut' },
    })

  const swayRef = useRef(sway)
  useEffect(() => {
    swayRef.current = sway
  })
  useEffect(() => {
    if (shake > 0) swayRef.current(1.2, (Math.abs(turn) % 5) * 0.03)
  }, [shake, turn])

  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
      <motion.g animate={controls} style={{ originX: 0.5, originY: 0 }} onHoverStart={() => sway(1)}>
        <path d="M 0 0 C -17 8 -15 28 0 38 C 15 28 17 8 0 0 Z" fill={SAGE} {...line} />
        <path d="M 0 4 V 27" fill="none" {...line} strokeWidth={2} />
      </motion.g>
    </g>
  )
}

/** Lápis que pode ser levado para qualquer canto e sempre volta para a caneca. */
export function Pencil({ label, d, fill }: { label: string; d: string; fill: string }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotate = useTransform(x, [-400, 0, 400], [-50, 0, 50])
  const grab = useRef<{ x: number; y: number; scale: number } | null>(null)

  const goHome = () => {
    grab.current = null
    const spring = { type: 'spring', stiffness: 170, damping: 17 } as const
    animate(x, 0, spring)
    animate(y, 0, spring)
  }

  const pick = (event: PointerEvent<SVGGElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture?.(event.pointerId)
    x.stop()
    y.stop()
    // O SVG é redimensionado: converte pixels da tela para unidades do desenho.
    const scale = event.currentTarget.ownerSVGElement?.getScreenCTM?.()?.a || 1
    grab.current = { x: event.clientX - x.get() * scale, y: event.clientY - y.get() * scale, scale }
  }

  return (
    <motion.g
      role="button"
      tabIndex={0}
      aria-label={label}
      className="room-object room-object-grab"
      style={{ x, y, rotate }}
      whileHover={{ scale: 1.06 }}
      onPointerDown={pick}
      onPointerMove={(event) => {
        if (!grab.current) return
        x.set((event.clientX - grab.current.x) / grab.current.scale)
        y.set((event.clientY - grab.current.y) / grab.current.scale)
      }}
      onPointerUp={goHome}
      onPointerCancel={goHome}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        animate(y, [0, -34, 0], { duration: 0.7 })
      }}
    >
      <path d={d} fill={fill} {...line} />
    </motion.g>
  )
}
