import { motion } from 'framer-motion'
import { Mascot } from './Mascot'

const sheets = ['#ff3b8d', '#2ce66b', '#ff7a00', '#00d2ff', '#ff3b8d']
const CYCLE = 2.4

/** Folhas sobem uma a uma pelo espiral e voltam na ordem inversa. */
const flipTimes = (index: number) => {
  const up = index * 0.08
  const down = 0.5 + (sheets.length - 1 - index) * 0.08
  return [0, up, up + 0.14, down, down + 0.14, 1]
}

const fallingLeaves = Array.from({ length: 10 }, (_, index) => ({
  color: sheets[index % 4],
  left: 8 + ((index * 37) % 84),
  delay: -index * 0.43,
}))

export function SpiralLoader() {
  return (
    <div
      role="status"
      aria-label="Carregando"
      className="fixed inset-0 flex flex-col items-center justify-center gap-10 overflow-hidden bg-postit-yellow [@media(height<36rem)]:flex-row [@media(height<36rem)]:gap-20"
    >
      {fallingLeaves.map(({ color, left, delay }, index) => (
        <motion.span
          key={index}
          aria-hidden
          className="absolute top-0 size-9 border-[3px] border-ink"
          style={{ backgroundColor: color, left: `${left}%` }}
          initial={{ y: '-10vh' }}
          animate={{
            y: '110vh',
            x: [0, 45, 0, -45, 0, 45, 0, -45, 0],
            rotateY: 720,
            rotateZ: 360,
          }}
          transition={{ duration: 4.3, delay, repeat: Infinity, ease: 'linear' }}
        />
      ))}

      <div aria-hidden className="relative mt-32 size-44" style={{ perspective: 900 }}>
        <div className="absolute inset-0 border-[3px] border-ink bg-white" />
        <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
          {sheets.map((color, index) => (
            <motion.div
              key={index}
              className="absolute inset-0 border-[3px] border-ink"
              style={{
                backgroundColor: color,
                transformOrigin: '50% 0%',
                z: (sheets.length - index) * 2,
              }}
              // A folha vem na direção de quem olha, como num bloco de verdade.
              transformTemplate={({ rotateX, z }) => `rotateX(${rotateX ?? 0}) translateZ(${z})`}
              animate={{ rotateX: [0, 0, 180, 180, 0, 0] }}
              transition={{ duration: CYCLE, times: flipTimes(index), repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
        </div>
        <div className="absolute inset-x-3 -top-5 flex justify-between" style={{ transform: 'translateZ(40px)' }}>
          {Array.from({ length: 7 }, (_, index) => (
            <span key={index} className="h-9 w-3 rounded-full border-4 border-ink" />
          ))}
        </div>
      </div>

      <div aria-hidden className="relative grid size-52 shrink-0 place-items-center rounded-full bg-paper">
        <Mascot scene="laptop" className="w-40" />
      </div>
    </div>
  )
}
