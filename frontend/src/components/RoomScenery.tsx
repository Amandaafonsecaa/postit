import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { type ReactNode, useState } from 'react'
import { playCeramic, playShutter } from '../utils/sounds'
import { PhotoFocus } from './PhotoFocus'
import { Leaf, Pencil, RoomObject } from './RoomObject'
import { CLAY, DUSK, INK, line, PAPER, PINK, SAGE, WALL_SHADE, WOOD, WOOD_DARK, YELLOW } from './roomStyle'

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
      {/* Área fixa: o ponteiro não "perde" o papel enquanto ele balança. */}
      <rect width={width} height={height} fill="transparent" />
      <motion.g
        style={{ originX: 0.5, originY: 0 }}
        variants={{
          rest: { rotate: 0 },
          hover: { rotate: [0, 8, -6, 4, -2, 0], transition: { duration: 1.1, ease: 'easeInOut' } },
        }}
      >
        <rect x={5} y={6} width={width} height={height} fill={WALL_SHADE} />
        <rect width={width} height={height} fill={fill} {...line} />
        {children}
      </motion.g>
      <rect x={width / 2 - 5} y={-12} width={10} height={24} rx={2} fill={WOOD} {...line} strokeWidth={2.5} />
      <path d={`M ${width / 2 - 5} 1 h 10`} {...line} strokeWidth={2} />
    </g>
  )
}

interface Photo {
  label: string
  x: number
  y: number
  tilt: number
  sky: string
  scene: ReactNode
}

const gridPath = [
  ...[40, 88, 136, 184].map((x) => `M ${x} 44 V 434`),
  ...[92, 140, 188, 236, 284, 332, 380].map((y) => `M -12 ${y} H 232`),
].join(' ')

const photos: Photo[] = [
  {
    label: 'fim de tarde no mar',
    x: 14,
    y: 78,
    tilt: -4,
    sky: '#F3C9A5',
    scene: (
      <>
        <circle cx={40} cy={34} r={12} fill={YELLOW} {...line} strokeWidth={2} />
        <path d="M -2 36 H 68 V 64 H -2 Z" fill={DUSK} {...line} strokeWidth={2} />
        <path d="M 10 45 h 14 M 34 50 h 18 M 16 55 h 10" fill="none" {...line} strokeWidth={2} />
      </>
    ),
  },
  {
    label: 'gato',
    x: 126,
    y: 112,
    tilt: 5,
    sky: SAGE,
    scene: (
      <>
        <path
          d="M 14 64 V 34 L 16 14 L 27 23 H 41 L 52 14 L 54 34 V 64 Z"
          fill="#E0A878"
          {...line}
          strokeWidth={2.5}
        />
        <path
          d="M 34 24 v 7 M 28 25 v 4 M 40 25 v 4 M 22 38 q 3 -4 6 0 M 40 38 q 3 -4 6 0 M 31 45 q 3 4 3 0 q 0 4 3 0"
          fill="none"
          {...line}
          strokeWidth={2}
        />
      </>
    ),
  },
  {
    label: 'trilha na serra',
    x: 120,
    y: 252,
    tilt: -3,
    sky: '#DDE3DC',
    scene: (
      <>
        <path d="M -4 64 L 20 22 L 36 44 L 48 30 L 72 64 Z" fill={DUSK} {...line} strokeWidth={2} />
        <path d="M 13 34 L 20 22 L 27 32 L 21 36 Z" fill={PAPER} {...line} strokeWidth={2} />
        <path d="M -4 64 Q 30 44 70 58 V 66 H -4 Z" fill={SAGE} {...line} strokeWidth={2} />
      </>
    ),
  },
]

function PhotoPrint({
  photo,
  ...box
}: {
  photo: Photo
  x?: number
  y?: number
  width?: number
  height?: number
}) {
  return (
    <svg aria-hidden viewBox="0 0 66 62" {...box}>
      <rect width={66} height={62} fill={photo.sky} />
      {photo.scene}
      <rect width={66} height={62} fill="none" stroke={INK} strokeWidth={4} />
    </svg>
  )
}

/** Ingresso de perto: mesmas cores e proporção do que está preso na grade. */
function TicketCloseUp() {
  return (
    <svg viewBox="0 0 240 420" fontFamily="var(--font-sans)" fontWeight={900} textAnchor="middle" fill={INK}>
      <rect width={240} height={420} fill={CLAY} />
      <path
        d="M 120 34 l 15 33 l 36 4 l -27 25 l 8 36 l -32 -19 l -32 19 l 8 -36 l -27 -25 l 36 -4 Z"
        fill={YELLOW}
        {...line}
        strokeWidth={4}
      />
      <text x={120} y={196} fontSize={52}>
        BRUNO
      </text>
      <text x={120} y={244} fontSize={52}>
        MARS
      </text>
      <text x={120} y={276} fontSize={19}>
        Ao vivo, na pista
      </text>
      <path d="M 8 302 H 232" fill="none" {...line} strokeWidth={4} strokeDasharray="10 14" />
      <path
        d="M 58 326 v 46 M 72 326 v 46 M 80 326 v 46 M 98 326 v 46 M 112 326 v 46 M 120 326 v 46 M 140 326 v 46 M 150 326 v 46 M 168 326 v 46 M 182 326 v 46"
        fill="none"
        stroke={INK}
        strokeWidth={5}
      />
      <text x={120} y={402} fontSize={25} fontFamily="var(--font-hand)" fontWeight={700}>
        cantei até ficar sem voz!
      </text>
    </svg>
  )
}

function LetterCloseUp() {
  return (
    <div className="letter">
      <p>Oi, eu do futuro!</p>
      <p>
        Se a parede estiver mais vazia hoje, é porque você continuou. Se não estiver, tudo bem: amanhã o
        post-it ainda vai estar aqui.
      </p>
      <p>Um dia de cada vez, combinado?</p>
      <p>
        Com carinho,
        <br />
        eu de ontem
      </p>
    </div>
  )
}

interface Keepsake {
  label: string
  kind: 'photo' | 'ticket' | 'letter'
  content: ReactNode
}

export function PersonalBoard() {
  const [shake, setShake] = useState(0)
  const [focused, setFocused] = useState<
    (Keepsake & { element: SVGGElement; from: { x: number; y: number } }) | null
  >(null)

  const zoom = (keepsake: Keepsake) => (element: SVGGElement) => {
    const box = element.getBoundingClientRect()
    setFocused({ ...keepsake, element, from: { x: box.left + box.width / 2, y: box.top + box.height / 2 } })
  }

  const closeZoom = () => {
    focused?.element.focus({ preventScroll: true })
    setFocused(null)
  }

  return (
    <>
      <svg
        role="group"
        aria-label="Mural de lembranças"
        className="room-side room-side-left"
        viewBox="0 0 270 500"
        preserveAspectRatio="xMinYMin meet"
      >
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

        {photos.map((photo) => (
          <RoomObject
            key={photo.label}
            label={`Ver foto: ${photo.label}`}
            onPress={zoom({ label: photo.label, kind: 'photo', content: <PhotoPrint photo={photo} /> })}
          >
            <Pinned x={photo.x} y={photo.y} tilt={photo.tilt} width={82} height={98}>
              <PhotoPrint photo={photo} x={8} y={10} width={66} height={62} />
            </Pinned>
          </RoomObject>
        ))}

        <RoomObject
          label="Ler cartinha"
          onPress={zoom({ label: 'Cartinha', kind: 'letter', content: <LetterCloseUp /> })}
        >
          <Pinned x={22} y={212} tilt={3} width={70} height={62}>
            <path
              d="M 12 22 q 8 -6 15 0 t 15 0 t 15 0 M 12 35 q 8 -5 15 0 t 15 0 M 12 48 q 6 -5 12 0"
              fill="none"
              {...line}
              strokeWidth={2}
            />
          </Pinned>
        </RoomObject>

        <RoomObject
          label="Ver ingresso do show do Bruno Mars"
          onPress={zoom({
            label: 'Ingresso do show do Bruno Mars',
            kind: 'ticket',
            content: <TicketCloseUp />,
          })}
        >
          <Pinned x={28} y={318} tilt={-7} width={48} height={84} fill={CLAY}>
            <path d="M 2 58 H 46" fill="none" {...line} strokeWidth={2} strokeDasharray="3 6" />
            <path
              d="M 24 22 l 4 9 l 9 1 l -7 6 l 2 10 l -8 -5 l -8 5 l 2 -10 l -7 -6 l 9 -1 Z"
              fill={YELLOW}
              {...line}
              strokeWidth={2}
            />
            <path
              d="M 13 68 v 9 M 19 68 v 9 M 24 68 v 9 M 32 68 v 9 M 36 68 v 9"
              fill="none"
              {...line}
              strokeWidth={2}
            />
          </Pinned>
        </RoomObject>

        {/* Raminho pendurado */}
        <RoomObject label="Balançar o raminho" onPress={() => setShake((count) => count + 1)}>
          <path d="M 160 380 Q 156 424 166 474" fill="none" {...line} strokeWidth={2.5} />
          <path d="M 152 382 h 16" stroke={PINK} strokeWidth={5} strokeLinecap="round" />
          <Leaf x={160} y={408} turn={62} size={0.72} shake={shake} />
          <Leaf x={160} y={424} turn={-58} size={0.72} shake={shake} />
          <Leaf x={163} y={444} turn={54} size={0.66} shake={shake} />
          <Leaf x={165} y={462} turn={-30} size={0.66} shake={shake} />
        </RoomObject>
      </svg>

      <AnimatePresence>
        {focused && (
          <PhotoFocus
            key={focused.label}
            label={focused.label}
            kind={focused.kind}
            from={focused.from}
            onClose={closeZoom}
          >
            {focused.content}
          </PhotoFocus>
        )}
      </AnimatePresence>
    </>
  )
}

interface BookProps {
  name: string
  x: number
  width: number
  height: number
  color: string
  band?: string
  lean?: number
}

const SHELF_TOP = 294

const books: BookProps[] = [
  { name: 'azul', x: 78, width: 24, height: 94, color: DUSK, band: PAPER },
  { name: 'amarelo', x: 102, width: 18, height: 78, color: YELLOW },
  { name: 'terracota', x: 120, width: 28, height: 102, color: CLAY, band: YELLOW },
  { name: 'branco', x: 148, width: 20, height: 86, color: PAPER, band: PINK },
  { name: 'verde', x: 174, width: 22, height: 90, color: SAGE, band: PAPER, lean: 13 },
]

/** Curtos o bastante para caber na etiqueta da prateleira. */
const bookTitles = [
  'Dom Casmurro',
  'A Hora da Estrela',
  'Capitães da Areia',
  'Vidas Secas',
  'O Cortiço',
  'Quarto de Despejo',
  'Orgulho e Preconceito',
  'O Pequeno Príncipe',
  'Torto Arado',
  'Cem Anos de Solidão',
  'A Metamorfose',
  'Frankenstein',
]

/** Um título sorteado por livro, que continua o mesmo enquanto a tela está aberta. */
function drawTitles() {
  const pool = [...bookTitles]
  return books.map(() => pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
}

function Book({ book, isOpen, onPress }: { book: BookProps; isOpen: boolean; onPress: () => void }) {
  const { x, width, height, color, band, lean = 0 } = book
  const top = SHELF_TOP - height
  return (
    <g transform={`rotate(${lean} ${x - 2} ${SHELF_TOP})`}>
      <RoomObject label={`Livro ${book.name}, ver título`} pressed={isOpen} onPress={onPress}>
        <rect x={x} y={top} width={width} height={height} fill="transparent" />
        <motion.g
          variants={{ rest: { y: isOpen ? -18 : 0, rotate: 0 }, hover: { y: isOpen ? -18 : -9, rotate: -2 } }}
          transition={{ type: 'spring', stiffness: 300, damping: 15 }}
        >
          <rect x={x} y={top} width={width} height={height} rx={2} fill={color} />
          {band && (
            <path
              d={`M ${x} ${top + 14} h ${width} M ${x} ${SHELF_TOP - 16} h ${width}`}
              stroke={band}
              strokeWidth={5}
            />
          )}
          <rect x={x} y={top} width={width} height={height} rx={2} fill="none" {...line} />
        </motion.g>
      </RoomObject>
    </g>
  )
}

/** Estante apoiada no chão, atrás da escrivaninha e cortada pelo enquadramento. */
export function Bookshelf({ onFlash }: { onFlash: () => void }) {
  const [titles] = useState(drawTitles)
  const [openBook, setOpenBook] = useState<number | null>(null)
  const [shake, setShake] = useState(0)
  const camera = useAnimationControls()
  const mug = useAnimationControls()

  const takePhoto = () => {
    playShutter()
    onFlash()
    void camera.start({ scale: [1, 0.94, 1.03, 1], rotate: [0, -2, 1, 0], transition: { duration: 0.35 } })
  }

  const moveMug = () => {
    playCeramic()
    void mug.start({ rotate: [0, -9, 7, -4, 2, 0], transition: { duration: 0.6 } })
  }

  return (
    <>
      <svg
        role="group"
        aria-label="Estante"
        className="room-side room-side-right"
        viewBox="0 0 270 560"
        preserveAspectRatio="xMaxYMax meet"
      >
        <path d="M 52 150 H 300 V 570 H 52 Z" fill={WOOD_DARK} {...line} strokeWidth={4} />

        {/* Prateleira de cima */}
        {books.map((book, index) => (
          <Book
            key={book.name}
            book={book}
            isOpen={openBook === index}
            onPress={() => setOpenBook(openBook === index ? null : index)}
          />
        ))}
        <g {...line}>
          <path d="M 226 294 V 252 H 300 V 294 Z" fill={PINK} />
          <circle cx={250} cy={274} r={9} fill={PAPER} />
          <path d="M 234 252 V 240 H 290" fill="none" />
        </g>

        {/* Prateleira do meio: câmera e livros deitados */}
        <RoomObject label="Tirar foto com a câmera" onPress={takePhoto}>
          <motion.g variants={{ rest: { y: 0 }, hover: { y: -4 } }}>
            <motion.g animate={camera} style={{ originY: 1 }}>
              <g {...line}>
                <path d="M 82 386 h 18 l 6 -12 h 26 l 6 12 h 22 v 48 h -78 Z" fill={INK} />
                <path d="M 82 398 h 78 v 24 h -78 Z" fill={WOOD} />
                <circle cx={120} cy={410} r={19} fill={PAPER} />
                <circle cx={120} cy={410} r={10} fill={DUSK} />
                <path d="M 92 386 v -6 h 8" fill="none" />
              </g>
            </motion.g>
          </motion.g>
        </RoomObject>

        {/* Os livros deitados seguram a caneca: não dá para tirar. */}
        <g {...line}>
          <rect x={182} y={414} width={110} height={20} rx={2} fill={YELLOW} />
          <rect x={190} y={395} width={100} height={19} rx={2} fill={DUSK} />
          <rect x={180} y={378} width={110} height={17} rx={2} fill={CLAY} />
        </g>
        <RoomObject label="Mexer na caneca de café" onPress={moveMug}>
          <rect x={200} y={344} width={58} height={36} fill="transparent" />
          <motion.g variants={{ rest: { rotate: 0 }, hover: { rotate: -4 } }} style={{ originY: 1 }}>
            <motion.g animate={mug} style={{ originY: 1 }} {...line}>
              <path d="M 240 356 q 14 0 14 9 q 0 8 -14 8" fill="none" />
              <path d="M 204 378 V 350 H 240 V 378 Z" fill={PAPER} />
            </motion.g>
          </motion.g>
        </RoomObject>

        {/* Estrutura */}
        <g fill={WOOD} {...line} strokeWidth={4}>
          <path d="M 52 150 H 70 V 570 H 52 Z" />
          <path d="M 70 294 H 300 V 310 H 70 Z" />
          <path d="M 70 434 H 300 V 450 H 70 Z" />
          <path d="M 40 134 H 300 V 154 H 40 Z" />
        </g>
        <path
          d="M 110 144 h 46 M 178 146 h 30 M 100 302 h 38 M 180 442 h 50 M 60 200 v 40 M 62 350 v 30"
          fill="none"
          stroke={WOOD_DARK}
          strokeWidth={3}
          strokeLinecap="round"
        />

        {/* Planta */}
        <RoomObject label="Balançar a planta" onPress={() => setShake((count) => count + 1)}>
          <path
            d="M 184 78 C 150 70 116 92 108 150 C 104 184 92 190 96 222 M 190 78 C 190 50 176 34 168 20 M 196 78 C 204 46 222 34 232 26 M 206 80 C 232 74 250 82 262 98"
            fill="none"
            {...line}
          />
          <Leaf x={168} y={34} turn={150} shake={shake} />
          <Leaf x={186} y={56} turn={-168} size={1.1} shake={shake} />
          <Leaf x={226} y={40} turn={-140} shake={shake} />
          <Leaf x={212} y={62} turn={-95} shake={shake} />
          <Leaf x={152} y={76} turn={110} shake={shake} />
          <Leaf x={124} y={104} turn={64} size={0.9} shake={shake} />
          <Leaf x={110} y={138} turn={-38} size={0.85} shake={shake} />
          <Leaf x={103} y={172} turn={46} size={0.8} shake={shake} />
          <Leaf x={96} y={204} turn={-8} size={0.8} shake={shake} />
          <Leaf x={250} y={84} turn={-50} shake={shake} />
          <path d="M 160 82 H 226 L 218 134 H 168 Z" fill={CLAY} {...line} strokeWidth={4} />
          <path d="M 154 74 H 232 V 90 H 154 Z" fill={CLAY} {...line} strokeWidth={4} />
        </RoomObject>

        {/* Etiqueta pendurada na prateleira com o título do livro escolhido */}
        <AnimatePresence>
          {openBook !== null && (
            <motion.g
              key={openBook}
              aria-hidden
              style={{ originY: 0 }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              exit={{ scaleY: 0 }}
              transition={{ duration: 0.16 }}
            >
              <rect x={76} y={306} width={186} height={34} fill={PAPER} {...line} />
              <text
                x={169}
                y={330}
                textAnchor="middle"
                fill={INK}
                fontSize={21}
                fontWeight={700}
                className="font-hand"
              >
                {titles[openBook]}
              </text>
            </motion.g>
          )}
        </AnimatePresence>
      </svg>
      <p role="status" className="sr-only">
        {openBook === null ? '' : titles[openBook]}
      </p>
    </>
  )
}

/** Caneca de lápis, caderno e bloquinho sobre a escrivaninha. */
export function DeskThings() {
  return (
    <svg role="group" aria-label="Escrivaninha" className="room-desk-things" viewBox="0 0 210 120">
      <Pencil label="Lápis amarelo" d="M 34 60 L 26 12 l 5 -9 l 6 8 L 45 60 Z" fill={YELLOW} />
      <Pencil label="Lápis rosa" d="M 48 60 L 50 18 l 5 -9 l 5 9 L 58 60 Z" fill={PINK} />
      <Pencil label="Lápis azul" d="M 62 60 L 72 22 l 8 -6 l 1 10 L 72 60 Z" fill={DUSK} />
      <g {...line}>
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
