import { AnimatePresence, motion } from 'framer-motion'
import { bearArt } from './bearArt'

export type MascotScene = keyof typeof bearArt

/** `fit` põe cada desenho, vetorizado em escalas diferentes, no mesmo quadro de 240 × 190. */
const scenes: Record<MascotScene, { label: string; fit: string }> = {
  cup: { label: 'Urso tranquilo, segurando uma xícara de café', fit: 'translate(-2 10) scale(0.125)' },
  laptop: { label: 'Urso atento, usando o notebook', fit: 'translate(-2 10) scale(0.125)' },
  pour: { label: 'Urso passando um café com calma', fit: 'translate(9 2) scale(0.1)' },
  cake: { label: 'Urso comemorando com um pedaço de bolo', fit: 'translate(-2 4) scale(0.125)' },
}

interface MascotProps {
  scene: MascotScene
  className?: string
}

/** O urso da ilustração, traço a traço: só o movimento é nosso. */
export function Mascot({ scene, className }: MascotProps) {
  const { label } = scenes[scene]
  return (
    <svg viewBox="0 0 240 190" role="img" aria-label={label} data-scene={scene} className={className} fill="var(--color-ink)">
      <AnimatePresence mode="wait" initial={false}>
        <motion.g
          key={scene}
          initial={{ opacity: 0, scale: 0.92, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.16 } }}
          transition={{ type: 'spring', stiffness: 240, damping: 20 }}
        >
          <Drawing scene={scene} />
        </motion.g>
      </AnimatePresence>
    </svg>
  )
}

function Drawing({ scene }: { scene: MascotScene }) {
  const { body, face, eyes, moving } = bearArt[scene]
  return (
    <g transform={scenes[scene].fit} fillRule="evenodd">
      <path d={body} />
      <g className="bear-face">
        <path d={face} />
        {eyes.map((eye) => (
          <path key={eye} d={eye} className="mascot-blink" />
        ))}
      </g>
      {/* Fio de água na cena do café; faíscas nas outras. */}
      {moving.map((part, index) => (
        <path
          key={part}
          d={part}
          className={scene === 'pour' ? 'bear-water' : 'bear-spark'}
          style={{ animationDelay: `${index * -0.35}s` }}
        />
      ))}
    </g>
  )
}
