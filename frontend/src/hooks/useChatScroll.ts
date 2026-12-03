import { useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'

/**
 * Acompanha as mensagens novas, mas não puxa quem subiu para reler a conversa.
 * @param contentKey muda sempre que o conteúdo da conversa muda
 */
export function useChatScroll(contentKey: string) {
  const thread = useRef<HTMLDivElement>(null)
  const isFollowing = useRef(true)
  const lastTop = useRef(0)
  const prefersCalm = useReducedMotion()

  const onScroll = useCallback(() => {
    const box = thread.current
    if (!box) return
    const distance = box.scrollHeight - box.scrollTop - box.clientHeight
    if (distance < 40) isFollowing.current = true
    // Só subir conta como "estou relendo"; a rolagem suave para baixo, não.
    else if (box.scrollTop < lastTop.current - 2) isFollowing.current = false
    lastTop.current = box.scrollTop
  }, [])

  useLayoutEffect(() => {
    const box = thread.current
    if (!box || !isFollowing.current) return
    box.scrollTo?.({ top: box.scrollHeight, behavior: prefersCalm ? 'auto' : 'smooth' })
  }, [contentKey, prefersCalm])

  // A área de resposta ou o teclado virtual mudaram a altura visível.
  useEffect(() => {
    const box = thread.current
    if (!box || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      if (isFollowing.current) box.scrollTop = box.scrollHeight
    })
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  /** Quem acabou de responder quer ver a própria mensagem. */
  const follow = useCallback(() => {
    isFollowing.current = true
  }, [])

  return { thread, onScroll, follow }
}
