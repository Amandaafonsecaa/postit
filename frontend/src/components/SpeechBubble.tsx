import type { ReactNode } from 'react'

export function SpeechBubble({ children }: { children: ReactNode }) {
  return (
    <div
      aria-live="polite"
      className="brutal relative w-full border-2 bg-paper px-6 py-5 sm:px-7 sm:py-6 text-2xl leading-snug font-black text-balance sm:text-3xl"
    >
      {/* Rabicho: aponta para baixo no celular e para o mascote, à esquerda, em telas largas. */}
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-[11px] left-1/2 size-5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-ink bg-paper md:top-1/2 md:bottom-auto md:-left-[11px] md:translate-x-0 md:-translate-y-1/2 md:rotate-[135deg]"
      />
      <span className="relative">{children}</span>
    </div>
  )
}
