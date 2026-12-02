import { motion } from 'framer-motion'
import { useId } from 'react'

export type MascotMood = 'shy' | 'curious' | 'excited' | 'proud'

const INK = '#1f1a17'
const spring = { type: 'spring', stiffness: 190, damping: 16 } as const

/** Uma folha só: quinas retas, base levemente ondulada e ponta descolando. */
const SHEET = 'M 72 56 L 328 56 L 330 246 L 262 314 Q 160 320 64 304 Q 75 190 72 56 Z'

/** Braços recolhidos atrás do papel, para quando a mãozinha aparece na frente. */
const LEFT_TUCKED = 'M 110 236 C 112 238 114 240 116 242'
const RIGHT_TUCKED = 'M 290 236 C 288 238 286 240 284 242'

interface Pose {
  label: string
  tilt: number
  /** Braços atrás do papel, sempre uma única curva para um virar o outro. */
  leftArm: string
  rightArm: string
  /** Mãozinhas na frente do papel; ausentes quando o braço está para fora. */
  leftHand?: string
  rightHand?: string
  /** Positivo vira as pontas dos pés para dentro. */
  toesIn: number
  gaze: { x: number; y: number }
  leftBrow: { y: number; rotate: number }
  rightBrow: { y: number; rotate: number }
  blush: number
}

const poses: Record<MascotMood, Pose> = {
  shy: {
    label: 'Post-it com vergonha, juntando as mãozinhas e sorrindo de lado',
    tilt: -5,
    leftArm: LEFT_TUCKED,
    rightArm: RIGHT_TUCKED,
    leftHand: 'M 142 264 L 177 276',
    rightHand: 'M 252 266 L 223 276',
    toesIn: 16,
    gaze: { x: -9, y: 5 },
    leftBrow: { y: -6, rotate: 0 },
    rightBrow: { y: -10, rotate: 4 },
    blush: 1,
  },
  curious: {
    label: 'Post-it curioso, com a mãozinha no queixo',
    tilt: 6,
    leftArm: 'M 110 236 C 66 244 48 264 44 290',
    rightArm: RIGHT_TUCKED,
    rightHand: 'M 246 278 L 226 256',
    toesIn: 0,
    gaze: { x: 8, y: -4 },
    leftBrow: { y: 0, rotate: -6 },
    rightBrow: { y: -10, rotate: 10 },
    blush: 0.55,
  },
  excited: {
    label: 'Post-it comemorando, de bracinhos para cima',
    tilt: 0,
    leftArm: 'M 110 236 C 56 228 32 190 34 146',
    rightArm: 'M 290 236 C 344 228 368 190 366 146',
    toesIn: -10,
    gaze: { x: 0, y: -4 },
    leftBrow: { y: -10, rotate: -8 },
    rightBrow: { y: -10, rotate: 8 },
    blush: 0.8,
  },
  proud: {
    label: 'Post-it sorrindo, de mãos na cintura',
    tilt: 0,
    leftArm: 'M 110 236 C 24 226 14 286 78 286',
    rightArm: 'M 290 236 C 376 226 386 286 322 286',
    toesIn: -6,
    gaze: { x: 0, y: 0 },
    leftBrow: { y: -4, rotate: -8 },
    rightBrow: { y: -4, rotate: 8 },
    blush: 0.55,
  },
}

function Arm({ d }: { d: string }) {
  const shared = { initial: false, animate: { d }, transition: spring } as const
  return (
    <g fill="none" strokeLinecap="round">
      <motion.path {...shared} stroke={INK} strokeWidth={42} />
      <motion.path {...shared} stroke="var(--mascot-color)" strokeWidth={26} />
    </g>
  )
}

function Hand({ d, resting }: { d?: string; resting: string }) {
  return (
    <motion.g
      initial={false}
      animate={{ scale: d ? 1 : 0, opacity: d ? 1 : 0 }}
      transition={{ ...spring, opacity: { duration: 0.1 } }}
    >
      <Arm d={d ?? resting} />
    </motion.g>
  )
}

function Leg({ x, toesIn, flip = false }: { x: number; toesIn: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 0) scale(${flip ? -1 : 1} 1)`} stroke={INK} strokeWidth={8} strokeLinejoin="round">
      <path d="M -12 296 V 352 H 12 V 296" fill="var(--mascot-color)" />
      <motion.path
        d="M 18 378 H -26 Q -38 378 -38 366 Q -38 344 -10 344 H 8 Q 18 344 18 354 Z"
        fill="var(--color-postit-blue)"
        initial={false}
        animate={{ rotate: toesIn, x: toesIn > 0 ? 8 : 0 }}
        transition={spring}
      />
    </g>
  )
}

function Eye({ x, happy }: { x: number; happy: boolean }) {
  if (happy) {
    return (
      <path
        d={`M ${x - 20} 178 Q ${x} 146 ${x + 20} 178`}
        fill="none"
        stroke={INK}
        strokeWidth={9}
        strokeLinecap="round"
      />
    )
  }
  return (
    <g transform={`translate(${x} 168)`}>
      <g className="mascot-blink">
        <ellipse rx={19} ry={24} fill={INK} />
        <circle cx={6} cy={-9} r={7.5} fill="#fff" />
        <circle cx={-7} cy={9} r={4} fill="#fff" />
      </g>
    </g>
  )
}

function Mouth({ mood }: { mood: MascotMood }) {
  const line = { fill: 'none', stroke: INK, strokeWidth: 7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  switch (mood) {
    case 'shy':
      return <path d="M 184 200 Q 202 222 218 196" {...line} />
    case 'curious':
      return <ellipse cx={202} cy={208} rx={9} ry={11} fill={INK} />
    case 'proud':
      return <path d="M 180 200 Q 200 224 220 200" {...line} />
    case 'excited':
      return (
        <>
          <path d="M 172 196 H 228 Q 228 240 200 240 Q 172 240 172 196 Z" {...line} fill={INK} />
          <path d="M 184 228 Q 200 208 216 228 Q 200 242 184 228 Z" fill="var(--color-postit-orange)" />
        </>
      )
  }
}

interface MascotProps {
  mood: MascotMood
  /** Qualquer cor CSS; permite montar a família com o mesmo desenho. */
  color?: string
  className?: string
}

export function Mascot({ mood, color = 'var(--color-postit-pink)', className }: MascotProps) {
  const pose = poses[mood]
  const sheetClip = useId()
  const brow = { stroke: INK, strokeWidth: 7, strokeLinecap: 'round', fill: 'none' } as const

  return (
    <motion.svg
      viewBox="0 30 400 364"
      role="img"
      aria-label={pose.label}
      className={className}
      style={{ '--mascot-color': color, overflow: 'visible' } as React.CSSProperties}
      initial={false}
      animate={{ rotate: pose.tilt }}
      transition={spring}
    >
      <clipPath id={sheetClip}>
        <path d={SHEET} />
      </clipPath>

      <Leg x={158} toesIn={-pose.toesIn} />
      <Leg x={242} toesIn={-pose.toesIn} flip />

      <Arm d={pose.leftArm} />
      <Arm d={pose.rightArm} />

      <path d={SHEET} transform="translate(8 8)" fill={INK} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={SHEET} fill="var(--mascot-color)" />
      {/* Faixa da cola */}
      <g clipPath={`url(#${sheetClip})`}>
        <rect x={60} y={50} width={280} height={40} fill={INK} fillOpacity={0.1} />
        <path
          d="M 112 126 H 340 M 112 162 H 340 M 112 198 H 340 M 112 234 H 340 M 112 270 H 340"
          stroke={INK}
          strokeOpacity={0.22}
          strokeWidth={3}
        />
      </g>
      <g fill="var(--color-paper)" stroke={INK} strokeWidth={5}>
        {[126, 174, 222, 270].map((y) => (
          <circle key={y} cx={92} cy={y} r={8} />
        ))}
      </g>
      <path d={SHEET} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {/* Ponta descolando: mostra o verso do papel */}
      <path
        d="M 330 246 Q 298 258 268 242 Q 284 280 262 314 Z"
        fill="var(--mascot-color)"
        stroke={INK}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      <path d="M 324 252 Q 298 263 275 250 Q 287 282 270 306 Z" fill="#fff" fillOpacity={0.6} />

      <Hand d={pose.leftHand} resting="M 142 264 L 177 276" />
      <Hand d={pose.rightHand} resting="M 252 266 L 223 276" />

      {/* Rosto deslocado para não encostar nos furos */}
      <g transform="translate(12 0)">
        <motion.g initial={false} animate={pose.gaze} transition={spring}>
          <motion.g initial={false} animate={{ opacity: pose.blush }} fill="#d1003f" fillOpacity={0.6}>
            <ellipse cx={122} cy={204} rx={20} ry={12} />
            <ellipse cx={278} cy={204} rx={20} ry={12} />
          </motion.g>
          <motion.path d="M 138 130 Q 151 120 164 130" {...brow} initial={false} animate={pose.leftBrow} transition={spring} />
          <motion.path d="M 236 130 Q 249 120 262 130" {...brow} initial={false} animate={pose.rightBrow} transition={spring} />
          <Eye x={152} happy={mood === 'excited'} />
          <Eye x={248} happy={mood === 'excited'} />
          <Mouth mood={mood} />
        </motion.g>
      </g>
    </motion.svg>
  )
}
