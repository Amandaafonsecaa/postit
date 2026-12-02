import type { ReactNode } from 'react'

/**
 * Cenário ilustrado do quarto, em camadas. Regras que valem também para os post-its:
 * contorno INK, cor chapada, luz do alto à esquerda e sombra chapada deslocada
 * em (5, 6) na cor da parede sombreada.
 */
const INK = '#252321'
const PAPER = '#FFFDF5'
const WALL_SHADE = '#E6D0A6'
const WOOD = '#C5A485'
const WOOD_DARK = '#A58466'
const YELLOW = '#F8E68B'
const PINK = '#E59BAF'
const SAGE = '#9DB29B'
const CLAY = '#CF8A6B'
const DUSK = '#8FA3B5'

const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

/** Sol entrando pela janela: formas chapadas, sem desfoque. */
export function WindowLight() {
  return (
    <svg aria-hidden className="room-light" viewBox="0 0 600 500" preserveAspectRatio="xMidYMid meet">
      <g fill="#FFFAEA">
        <path d="M 60 30 L 250 70 L 270 240 L 80 200 Z" />
        <path d="M 268 74 L 458 114 L 478 284 L 288 244 Z" />
        <path d="M 82 218 L 272 258 L 292 428 L 102 388 Z" />
        <path d="M 290 262 L 480 302 L 500 472 L 310 432 Z" />
      </g>
    </svg>
  )
}

interface PinnedProps {
  x: number
  y: number
  tilt: number
  width: number
  height: number
  fill?: string
  children?: ReactNode
}

/** Papel preso na grade por um pregador de madeira. */
function Pinned({ x, y, tilt, width, height, fill = PAPER, children }: PinnedProps) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt} ${width / 2} 0)`}>
      <rect x={5} y={6} width={width} height={height} fill={WALL_SHADE} />
      <rect width={width} height={height} fill={fill} {...line} />
      {children}
      <rect x={width / 2 - 5} y={-12} width={10} height={24} rx={2} fill={WOOD} {...line} strokeWidth={2.5} />
      <path d={`M ${width / 2 - 5} 1 h 10`} {...line} strokeWidth={2} />
    </g>
  )
}

function Polaroid({ x, y, tilt, sky, children }: { x: number; y: number; tilt: number; sky: string; children: ReactNode }) {
  return (
    <Pinned x={x} y={y} tilt={tilt} width={82} height={98}>
      <svg x={8} y={10} width={66} height={62} viewBox="0 0 66 62">
        <rect width={66} height={62} fill={sky} />
        {children}
      </svg>
      <rect x={8} y={10} width={66} height={62} fill="none" {...line} strokeWidth={2.5} />
    </Pinned>
  )
}

const gridPath = [
  ...[40, 88, 136, 184].map((x) => `M ${x} 44 V 434`),
  ...[92, 140, 188, 236, 284, 332, 380].map((y) => `M -12 ${y} H 232`),
].join(' ')

export function PersonalBoard() {
  return (
    <svg aria-hidden className="room-side room-side-left" viewBox="0 0 270 500" preserveAspectRatio="xMinYMin meet">
      <g fill="none" stroke={WALL_SHADE} strokeLinecap="round" transform="translate(5 6)">
        <rect x={-20} y={44} width={252} height={390} rx={9} strokeWidth={6} />
        <path d={gridPath} strokeWidth={3} />
      </g>
      <g fill="none" stroke="#5E564F" strokeLinecap="round">
        <path d={gridPath} strokeWidth={2.5} />
        <rect x={-20} y={44} width={252} height={390} rx={9} stroke={INK} strokeWidth={5} />
      </g>
      <circle cx={88} cy={40} r={5} fill={PAPER} {...line} />
      <circle cx={184} cy={40} r={5} fill={PAPER} {...line} />

      {/* Fim de tarde no mar */}
      <Polaroid x={14} y={78} tilt={-4} sky="#F3C9A5">
        <circle cx={40} cy={34} r={12} fill={YELLOW} {...line} strokeWidth={2} />
        <path d="M -2 36 H 68 V 64 H -2 Z" fill={DUSK} {...line} strokeWidth={2} />
        <path d="M 10 45 h 14 M 34 50 h 18 M 16 55 h 10" fill="none" {...line} strokeWidth={2} />
      </Polaroid>

      {/* O gato da casa */}
      <Polaroid x={126} y={112} tilt={5} sky={SAGE}>
        <path
          d="M 14 64 V 34 L 16 14 L 27 23 H 41 L 52 14 L 54 34 V 64 Z"
          fill="#E0A878"
          {...line}
          strokeWidth={2.5}
        />
        <path d="M 34 24 v 7 M 28 25 v 4 M 40 25 v 4 M 22 38 q 3 -4 6 0 M 40 38 q 3 -4 6 0 M 31 45 q 3 4 3 0 q 0 4 3 0" fill="none" {...line} strokeWidth={2} />
      </Polaroid>

      {/* Trilha na serra */}
      <Polaroid x={120} y={252} tilt={-3} sky="#DDE3DC">
        <path d="M -4 64 L 20 22 L 36 44 L 48 30 L 72 64 Z" fill={DUSK} {...line} strokeWidth={2} />
        <path d="M 13 34 L 20 22 L 27 32 L 21 36 Z" fill={PAPER} {...line} strokeWidth={2} />
        <path d="M -4 64 Q 30 44 70 58 V 66 H -4 Z" fill={SAGE} {...line} strokeWidth={2} />
      </Polaroid>

      {/* Bilhete dobrado */}
      <Pinned x={22} y={212} tilt={3} width={70} height={62}>
        <path d="M 12 22 q 8 -6 15 0 t 15 0 t 15 0 M 12 35 q 8 -5 15 0 t 15 0 M 12 48 q 6 -5 12 0" fill="none" {...line} strokeWidth={2} />
      </Pinned>

      {/* Ingresso guardado */}
      <Pinned x={28} y={318} tilt={-7} width={48} height={84} fill={CLAY}>
        <path d="M 2 58 H 46" fill="none" {...line} strokeWidth={2} strokeDasharray="3 6" />
        <path d="M 24 22 l 4 9 l 9 1 l -7 6 l 2 10 l -8 -5 l -8 5 l 2 -10 l -7 -6 l 9 -1 Z" fill={YELLOW} {...line} strokeWidth={2} />
        <path d="M 13 68 v 9 M 19 68 v 9 M 24 68 v 9 M 32 68 v 9 M 36 68 v 9" fill="none" {...line} strokeWidth={2} />
      </Pinned>

      {/* Raminho seco pendurado */}
      <g fill="none" {...line} strokeWidth={2.5}>
        <path d="M 160 380 Q 156 424 166 474" />
        <path d="M 160 412 q -18 2 -20 18 q 18 2 21 -10 M 160 430 q 18 0 22 16 q -18 4 -21 -8 M 163 450 q -16 2 -18 16 q 16 2 19 -8" fill={SAGE} />
        <path d="M 152 382 h 16" strokeWidth={5} stroke={PINK} />
      </g>
    </svg>
  )
}

function Book({ x, width, height, base, color, band }: { x: number; width: number; height: number; base: number; color: string; band?: string }) {
  return (
    <g>
      <rect x={x} y={base - height} width={width} height={height} rx={2} fill={color} {...line} />
      {band && <path d={`M ${x} ${base - height + 14} h ${width} M ${x} ${base - 16} h ${width}`} stroke={band} strokeWidth={5} />}
      <rect x={x} y={base - height} width={width} height={height} rx={2} fill="none" {...line} />
    </g>
  )
}

function Leaf({ x, y, turn, size = 1 }: { x: number; y: number; turn: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
      <path d="M 0 0 C -17 8 -15 28 0 38 C 15 28 17 8 0 0 Z" fill={SAGE} {...line} />
      <path d="M 0 4 V 27" fill="none" {...line} strokeWidth={2} />
    </g>
  )
}

/** Estante apoiada no chão, atrás da escrivaninha e cortada pelo enquadramento. */
export function Bookshelf() {
  return (
    <svg aria-hidden className="room-side room-side-right" viewBox="0 0 270 560" preserveAspectRatio="xMaxYMax meet">
      <path d="M 52 150 H 300 V 570 H 52 Z" fill={WOOD_DARK} {...line} strokeWidth={4} />

      {/* Prateleira de cima */}
      <Book x={78} width={24} height={94} base={294} color={DUSK} band={PAPER} />
      <Book x={102} width={18} height={78} base={294} color={YELLOW} />
      <Book x={120} width={28} height={102} base={294} color={CLAY} band={YELLOW} />
      <Book x={148} width={20} height={86} base={294} color={PAPER} band={PINK} />
      <g transform="rotate(13 172 294)">
        <Book x={174} width={22} height={90} base={294} color={SAGE} band={PAPER} />
      </g>
      <g {...line}>
        <path d="M 226 294 V 252 H 300 V 294 Z" fill={PINK} />
        <circle cx={250} cy={274} r={9} fill={PAPER} />
        <path d="M 234 252 V 240 H 290" fill="none" />
      </g>

      {/* Prateleira do meio: câmera e livros deitados */}
      <g {...line}>
        <path d="M 82 386 h 18 l 6 -12 h 26 l 6 12 h 22 v 48 h -78 Z" fill={INK} />
        <path d="M 82 398 h 78 v 24 h -78 Z" fill={WOOD} />
        <circle cx={120} cy={410} r={19} fill={PAPER} />
        <circle cx={120} cy={410} r={10} fill={DUSK} />
        <path d="M 92 386 v -6 h 8" fill="none" />
      </g>
      <g {...line}>
        <rect x={182} y={414} width={110} height={20} rx={2} fill={YELLOW} />
        <rect x={190} y={395} width={100} height={19} rx={2} fill={DUSK} />
        <rect x={180} y={378} width={110} height={17} rx={2} fill={CLAY} />
        <path d="M 204 378 V 350 H 240 V 378 Z" fill={PAPER} />
        <path d="M 240 356 q 14 0 14 9 q 0 8 -14 8" fill="none" />
      </g>

      {/* Estrutura */}
      <g fill={WOOD} {...line} strokeWidth={4}>
        <path d="M 52 150 H 70 V 570 H 52 Z" />
        <path d="M 70 294 H 300 V 310 H 70 Z" />
        <path d="M 70 434 H 300 V 450 H 70 Z" />
        <path d="M 40 134 H 300 V 154 H 40 Z" />
      </g>
      <path d="M 110 144 h 46 M 178 146 h 30 M 100 302 h 38 M 180 442 h 50 M 60 200 v 40 M 62 350 v 30" fill="none" stroke={WOOD_DARK} strokeWidth={3} strokeLinecap="round" />

      {/* Planta */}
      <g>
        <path d="M 184 78 C 150 70 116 92 108 150 C 104 184 92 190 96 222 M 190 78 C 190 50 176 34 168 20 M 196 78 C 204 46 222 34 232 26 M 206 80 C 232 74 250 82 262 98" fill="none" {...line} />
        <Leaf x={168} y={34} turn={150} />
        <Leaf x={186} y={56} turn={-168} size={1.1} />
        <Leaf x={226} y={40} turn={-140} />
        <Leaf x={212} y={62} turn={-95} />
        <Leaf x={152} y={76} turn={110} />
        <Leaf x={124} y={104} turn={64} size={0.9} />
        <Leaf x={110} y={138} turn={-38} size={0.85} />
        <Leaf x={103} y={172} turn={46} size={0.8} />
        <Leaf x={96} y={204} turn={-8} size={0.8} />
        <Leaf x={250} y={84} turn={-50} />
        <path d="M 160 82 H 226 L 218 134 H 168 Z" fill={CLAY} {...line} strokeWidth={4} />
        <path d="M 154 74 H 232 V 90 H 154 Z" fill={CLAY} {...line} strokeWidth={4} />
      </g>
    </svg>
  )
}

/** Caneca de lápis, caderno e bloquinho sobre a escrivaninha. */
export function DeskThings() {
  return (
    <svg aria-hidden className="room-desk-things" viewBox="0 0 210 120">
      <g {...line}>
        <path d="M 34 60 L 26 12 l 5 -9 l 6 8 L 45 60 Z" fill={YELLOW} />
        <path d="M 48 60 L 50 18 l 5 -9 l 5 9 L 58 60 Z" fill={PINK} />
        <path d="M 62 60 L 72 22 l 8 -6 l 1 10 L 72 60 Z" fill={DUSK} />
        <path d="M 22 54 H 82 V 112 H 22 Z" fill={PAPER} />
        <path d="M 22 68 q 15 10 30 0 t 30 0" fill="none" />
        <path d="M 82 66 q 20 0 20 15 q 0 14 -20 14" fill="none" />
        <rect x={112} y={98} width={92} height={14} rx={2} fill={SAGE} />
        <rect x={120} y={84} width={78} height={14} rx={2} fill={PAPER} />
        <path d="M 130 84 V 76 H 182 V 84 Z" fill={PINK} />
      </g>
    </svg>
  )
}
