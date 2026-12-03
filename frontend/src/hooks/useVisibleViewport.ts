import { type RefObject, useEffect } from 'react'

/**
 * No iOS o teclado virtual cobre a página sem mudar 100dvh. Publica em CSS a
 * área realmente visível, para a resposta nunca ficar atrás do teclado.
 */
export function useVisibleViewport(target: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const viewport = window.visualViewport
    const element = target.current
    if (!viewport || !element) return
    const update = () => {
      // Com zoom de pinça a área visível encolhe sem haver teclado.
      if (viewport.scale > 1.01) return
      element.style.setProperty('--visible-height', `${viewport.height}px`)
      element.style.setProperty('--visible-top', `${viewport.offsetTop}px`)
      element.toggleAttribute('data-short', viewport.height < 480)
    }
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
    }
  }, [target])
}
