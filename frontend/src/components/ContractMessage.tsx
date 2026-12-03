import { ArrowDown, FileText } from 'lucide-react'
import type { Ref } from 'react'
import { SpeechBubble } from './SpeechBubble'

interface ContractMessageProps {
  onOpen: () => void
  ref?: Ref<HTMLButtonElement>
}

/** O contrato enviado como arquivo na conversa; abrir leva ao compromisso. */
export function ContractMessage({ onOpen, ref }: ContractMessageProps) {
  return (
    <SpeechBubble from="mascot" startsTurn={false}>
      <button ref={ref} type="button" aria-label="Abrir contrato, PDF de 1 página" className="contract" onClick={onOpen}>
        {/* Como um arquivo ainda não baixado: só o borrão da página. */}
        <span aria-hidden className="contract-preview">
          <span className="contract-page">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="contract-download">
            <ArrowDown size={22} strokeWidth={2.25} />
          </span>
        </span>
        <span className="contract-file">
          <FileText aria-hidden size={30} strokeWidth={1.75} />
          <span>
            <strong>Contrato.pdf</strong>
            <small>PDF, 1 página</small>
          </span>
        </span>
      </button>
    </SpeechBubble>
  )
}
