import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

interface SpeechBubbleProps {
  from: 'mascot' | 'user'
  /** Primeira fala de uma sequência: ganha mais respiro em cima que as seguintes. */
  startsTurn?: boolean
  children: ReactNode
}

export function SpeechBubble({ from, startsTurn = true, children }: SpeechBubbleProps) {
  return (
    <motion.div
      className={`chat-bubble chat-bubble-${from}`}
      data-starts-turn={startsTurn || undefined}
      initial={{ opacity: 0, scale: 0.7, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 340, damping: 28, opacity: { duration: 0.18 } }}
      style={{ originX: from === 'mascot' ? 0 : 1, originY: 1 }}
    >
      {children}
    </motion.div>
  )
}

export function TypingBubble() {
  return (
    <SpeechBubble from="mascot">
      <span role="img" aria-label="PoStep está digitando" className="typing-dots">
        <i />
        <i />
        <i />
      </span>
    </SpeechBubble>
  )
}
