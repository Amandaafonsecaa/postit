import { motion } from 'framer-motion'
import { type ReactNode, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

interface PhotoFocusProps {
  label: string
  kind: 'photo' | 'ticket' | 'letter'
  /** Centro do objeto na parede, de onde a ampliação parte. */
  from: { x: number; y: number }
  onClose: () => void
  children: ReactNode
}

export function PhotoFocus({ label, kind, from, onClose, children }: PhotoFocusProps) {
  const closeButton = useRef<HTMLButtonElement>(null)
  useEffect(() => closeButton.current?.focus(), [])

  const origin = { x: from.x - innerWidth / 2, y: from.y - innerHeight / 2, scale: 0.2, rotate: -6 }

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="photo-focus"
      initial={{ backgroundColor: 'rgb(37 35 33 / 0)' }}
      animate={{ backgroundColor: 'rgb(37 35 33 / 0.6)' }}
      exit={{ backgroundColor: 'rgb(37 35 33 / 0)' }}
      onClick={onClose}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose()
        // Só existe um controle aqui: o foco não deve escapar para a parede.
        if (event.key === 'Tab') event.preventDefault()
      }}
    >
      <motion.div
        className={`photo-focus-card photo-focus-${kind}`}
        initial={origin}
        animate={{ x: 0, y: 0, scale: 1, rotate: -2 }}
        exit={{ ...origin, opacity: 0, transition: { duration: 0.22 } }}
        transition={{ type: 'spring', stiffness: 210, damping: 22 }}
      >
        {children}
        {/* Invisível: quem usa leitor de tela precisa de um controle para fechar. */}
        <button ref={closeButton} type="button" aria-label="Fechar" className="sr-only" onClick={onClose} />
      </motion.div>
    </motion.div>,
    document.body,
  )
}
