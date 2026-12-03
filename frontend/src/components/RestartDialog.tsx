import { motion } from 'framer-motion'
import { type KeyboardEvent, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

interface RestartDialogProps {
  totalDays: number
  onRestart: () => void
  onCreateNew: () => void
  onClose: () => void
}

export function RestartDialog({ totalDays, onRestart, onCreateNew, onClose }: RestartDialogProps) {
  const card = useRef<HTMLDivElement>(null)
  const keep = useRef<HTMLButtonElement>(null)
  // O foco começa na saída segura: Enter sem querer não apaga nada.
  useEffect(() => keep.current?.focus(), [])

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') onClose()
    if (event.key !== 'Tab') return
    event.preventDefault()
    const buttons = [...(card.current?.querySelectorAll('button') ?? [])]
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement)
    buttons.at((current + (event.shiftKey ? -1 : 1)) % buttons.length)?.focus()
  }

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="restart-title"
      className="photo-focus"
      initial={{ backgroundColor: 'rgb(37 35 33 / 0)' }}
      animate={{ backgroundColor: 'rgb(37 35 33 / 0.6)' }}
      exit={{ backgroundColor: 'rgb(37 35 33 / 0)' }}
      onClick={onClose}
      onKeyDown={onKeyDown}
    >
      <motion.div
        ref={card}
        className="restart-card"
        initial={{ opacity: 0, y: 40, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, transition: { duration: 0.16 } }}
        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="restart-title">Começar de novo?</h2>
        <button type="button" className="restart-option" data-color="yellow" onClick={onRestart}>
          <strong>Reiniciar este desafio</strong>
          <span>{totalDays === 1 ? 'O post-it volta' : `Os ${totalDays} post-its voltam`} para a parede.</span>
        </button>
        <button type="button" className="restart-option" data-color="pink" onClick={onCreateNew}>
          <strong>Criar outro desafio</strong>
          <span>O atual é apagado e você escolhe outra duração. Seu nome fica guardado.</span>
        </button>
        <button ref={keep} type="button" className="restart-keep" onClick={onClose}>
          Continuar como está
        </button>
      </motion.div>
    </motion.div>,
    document.body,
  )
}
