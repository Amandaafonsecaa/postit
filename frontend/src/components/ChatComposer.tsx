import { SendHorizontal } from 'lucide-react'
import { type ReactNode, type Ref, useId } from 'react'

interface QuickReply {
  label: string
  onSelect: () => void
}

/** O que a etapa atual da conversa espera como resposta. */
export type ExpectedReply =
  | { type: 'options'; hint: string; options: QuickReply[] }
  | {
      type: 'text'
      label: string
      placeholder: string
      value: string
      maxLength: number
      onChange: (value: string) => void
      /** Só é chamado com texto de verdade. */
      onSend: () => void
      /** Presente quando a resposta é obrigatória: chamado ao tentar enviar vazio. */
      onEmpty?: () => void
      autoComplete?: string
      /** Saída pronta para quem prefere não escrever. */
      alternative?: QuickReply
    }
  | { type: 'custom'; children: ReactNode }

interface ChatComposerProps {
  /** null enquanto o mascote digita: a área continua reservada. */
  expects: ExpectedReply | null
  error?: string
  ref?: Ref<HTMLDivElement>
}

function QuickReplyButton({ label, onSelect }: QuickReply) {
  return (
    <button type="button" className="quick-reply" onClick={onSelect}>
      {label}
    </button>
  )
}

/** aria-disabled em vez de disabled: tentar enviar vazio explica o que falta. */
export function SendButton({ isEmpty }: { isEmpty: boolean }) {
  return (
    <button type="submit" className="composer-send" aria-label="Enviar resposta" aria-disabled={isEmpty}>
      <SendHorizontal aria-hidden className="send-icon" size={24} />
    </button>
  )
}

function TextReply({ reply, errorId }: { reply: Extract<ExpectedReply, { type: 'text' }>; errorId?: string }) {
  const isEmpty = !reply.value.trim()
  return (
    <>
      <form
        className="composer-form"
        onSubmit={(event) => {
          event.preventDefault()
          if (isEmpty) reply.onEmpty?.()
          else reply.onSend()
        }}
      >
        <input
          className="composer-input"
          aria-label={reply.label}
          aria-describedby={errorId}
          aria-invalid={errorId ? true : undefined}
          placeholder={reply.placeholder}
          value={reply.value}
          maxLength={reply.maxLength}
          autoComplete={reply.autoComplete ?? 'off'}
          enterKeyHint="send"
          onChange={(event) => reply.onChange(event.target.value)}
        />
        <SendButton isEmpty={isEmpty} />
      </form>
      {reply.alternative && (
        <div className="quick-replies">
          <QuickReplyButton {...reply.alternative} />
        </div>
      )}
    </>
  )
}

/** Área de resposta fixa no fim do chat, no formato que a etapa pedir. */
export function ChatComposer({ expects, error, ref }: ChatComposerProps) {
  const errorId = useId()
  return (
    <div ref={ref} role="group" aria-label="Sua resposta" className="composer" data-expects={expects?.type}>
      {error && (
        <p id={errorId} role="alert" className="composer-error">
          {error}
        </p>
      )}
      {expects?.type === 'options' && (
        <>
          <p className="composer-hint">{expects.hint}</p>
          <div className="quick-replies">
            {expects.options.map((option) => (
              <QuickReplyButton key={option.label} {...option} />
            ))}
          </div>
        </>
      )}
      {expects?.type === 'text' && <TextReply reply={expects} errorId={error ? errorId : undefined} />}
      {expects?.type === 'custom' && expects.children}
    </div>
  )
}
