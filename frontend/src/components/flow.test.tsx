import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { playMessageReceived, playMessageSent } from '../utils/sounds'
import { clearChallenge } from '../utils/storage'
import { useChallengeStorage } from '../hooks/useChallengeStorage'
import { FingerprintPledge } from './FingerprintPledge'
import { MascotOnboarding } from './MascotOnboarding'

vi.mock('../utils/sounds', () => ({ playMessageReceived: vi.fn(), playMessageSent: vi.fn() }))

function Conversation() {
  const store = useChallengeStorage()
  if (store.challenge.status !== 'onboarding') return <p>{JSON.stringify(store.challenge)}</p>
  return <MascotOnboarding store={store} />
}

// O mascote "digita" antes de responder, então cada passo espera o controle aparecer.
const patience = { timeout: 3000 }
const click = async (name: string | RegExp) =>
  fireEvent.click(await screen.findByRole('button', { name }, patience))
const type = async (label: RegExp, value: string) =>
  fireEvent.change(await screen.findByLabelText(label, {}, patience), { target: { value } })
const chat = () => screen.getByRole('log').textContent

beforeEach(() => {
  vi.clearAllMocks()
  clearChallenge()
  localStorage.clear()
})
afterEach(cleanup)

describe('MascotOnboarding', () => {
  it('a conversa fica inteira na tela, com as falas na ordem', async () => {
    render(<Conversation />)
    await click('Não, prazer!')
    expect(chat()).toMatch(/a gente se conhece\?.*Não, prazer!/)
    await type(/seu nome/i, ' Nina ')
    await click('Enviar resposta')
    await click('21 dias')
    await type(/seu desafio/i, 'ler')
    await click('Enviar resposta')
    await screen.findByRole('button', { name: /^Abrir contrato/ }, patience)
    expect(chat()).toMatch(
      /a gente se conhece\?.*Não, prazer!.*qual é o seu nome\?.*Meu nome é Nina.*Quantos dias.*21 dias.*qual é o desafio\?.*Meu desafio é ler.*combinado/,
    )
    await click(/^Abrir contrato/)
    expect(screen.getByText(/"userName":"Nina"/).textContent).toMatch(
      /"challengeTitle":"ler","totalDays":21/,
    )
  }, 15000)

  it('primeiro ele fala, depois chegam as opções, e a tela só se divide ao meio até a resposta', async () => {
    render(<Conversation />)
    expect(chat()).toMatch(/a gente se conhece\?/)
    expect(screen.queryByRole('button', { name: 'Não, prazer!' })).toBeNull()
    expect(screen.getByRole('main').dataset.stage).toBe('intro')
    await click('Não, prazer!')
    expect(screen.getByRole('main').dataset.stage).toBe('chat')
  })

  it('toca um som ao enviar e outro quando ele responde', async () => {
    render(<Conversation />)
    await click('Não, prazer!')
    expect(playMessageSent).toHaveBeenCalledTimes(1)
    expect(playMessageReceived).not.toHaveBeenCalled()
    await screen.findByLabelText(/seu nome/i, {}, patience)
    expect(playMessageReceived).toHaveBeenCalledTimes(1)
    await click('Voltar')
    expect(playMessageSent).toHaveBeenCalledTimes(1)
  })

  it('a resposta dele depende de a pessoa já ser de casa', async () => {
    render(<Conversation />)
    await click('Sim, já sou de casa!')
    await screen.findByLabelText(/seu nome/i, {}, patience)
    expect(chat()).toMatch(/Sim, já sou de casa!.*Eu sabia!/)
  })

  it('mostra que ele está digitando antes de responder', async () => {
    render(<Conversation />)
    await click('Não, prazer!')
    expect(screen.getByLabelText('PoStep está digitando')).toBeTruthy()
    expect(screen.queryByLabelText(/seu nome/i)).toBeNull()
    await screen.findByLabelText(/seu nome/i, {}, patience)
    expect(screen.queryByLabelText('PoStep está digitando')).toBeNull()
  })

  it('aceita outra duração e deixa o desafio em segredo', async () => {
    render(<Conversation />)
    await click('Sim, já sou de casa!')
    await type(/seu nome/i, 'Nina')
    await click('Enviar resposta')
    await type(/eu quero fazer o desafio de/i, '12')
    await click('Enviar resposta')
    expect(chat()).toMatch(/Na verdade, eu quero fazer o desafio de 12 dias/)
    await click('Guardar segredo')
    await click(/^Abrir contrato/)
    expect(screen.getByText(/"challengeTitle":"","totalDays":12/)).toBeTruthy()
  }, 15000)

  it('explica o limite quando a quantidade de dias está vazia ou passa do máximo', async () => {
    render(<Conversation />)
    await click('Não, prazer!')
    await type(/seu nome/i, 'Nina')
    await click('Enviar resposta')
    await screen.findByRole('button', { name: '21 dias' }, patience)
    await click('Enviar resposta')
    expect(screen.getByRole('alert').textContent).toMatch(/1 a 365/)
    await type(/desafio de/i, '366')
    expect(screen.queryByRole('alert')).toBeNull()
    await click('Enviar resposta')
    expect(screen.getByRole('alert').textContent).toMatch(/1 a 365/)
  }, 15000)

  it('o contrato chega depois da última fala, como arquivo na conversa, e some ao voltar', async () => {
    render(<Conversation />)
    await click('Não, prazer!')
    await type(/seu nome/i, 'Nina')
    await click('Enviar resposta')
    await click('21 dias')
    await click('Guardar segredo')
    await screen.findByText(/Agora só falta selar/, {}, patience)
    expect(screen.queryByRole('button', { name: /^Abrir contrato/ })).toBeNull()
    const contract = await screen.findByRole('button', { name: /^Abrir contrato/ }, patience)
    expect(screen.getByRole('log').contains(contract)).toBe(true)
    expect(document.activeElement).toBe(contract)
    // A prévia é só um borrão: não promete um texto que a próxima tela não mostra.
    expect(contract.textContent).toBe('Contrato.pdfPDF, 1 página')
    expect(playMessageReceived).toHaveBeenCalledTimes(5)
    await click('Voltar')
    expect(screen.queryByRole('button', { name: /^Abrir contrato/ })).toBeNull()
  }, 15000)

  it('o urso vive uma história em ordem: notebook, fazer café, beber café e bolo', async () => {
    const { container } = render(<Conversation />)
    const scene = () => container.querySelector('[data-scene]')?.getAttribute('data-scene')
    const seen = [scene()]
    await click('Não, prazer!')
    await type(/seu nome/i, 'Nina')
    seen.push(scene())
    await click('Enviar resposta')
    await screen.findByRole('button', { name: '21 dias' }, patience)
    seen.push(scene())
    await click('21 dias')
    await screen.findByRole('button', { name: 'Guardar segredo' }, patience)
    seen.push(scene())
    await click('Guardar segredo')
    await screen.findByText(/Agora só falta selar/, {}, patience)
    seen.push(scene())
    expect(seen).toEqual(['laptop', 'pour', 'cup', 'cup', 'cake'])
  }, 15000)

  it('o contato se chama PoStep e mostra quando está digitando', async () => {
    const { container } = render(<Conversation />)
    const contact = () => container.querySelector('.chat-contact')?.textContent
    await click('Não, prazer!')
    expect(contact()).toBe('PoStepdigitando...')
    await screen.findByLabelText(/seu nome/i, {}, patience)
    expect(contact()).toBe('PoSteponline')
    expect(chat()).toMatch(/Eu sou o PoStep/)
  })

  it('leva o foco ao campo e não envia um nome só com espaços', async () => {
    render(<Conversation />)
    await click('Não, prazer!')
    const field = await screen.findByLabelText(/seu nome/i, {}, patience)
    expect(document.activeElement).toBe(field)
    await type(/seu nome/i, '   ')
    await click('Enviar resposta')
    expect(chat()).not.toMatch(/Meu nome é/)
    expect(screen.getByRole('alert')).toBeTruthy()
  })

  it('com respostas prontas não há campo de digitação, e elas somem após o envio', async () => {
    render(<Conversation />)
    expect(await screen.findByText('Escolha sua resposta...', {}, patience)).toBeTruthy()
    expect(screen.queryByRole('textbox')).toBeNull()
    await click('Não, prazer!')
    expect(chat()).toMatch(/Não, prazer!/)
    expect(screen.queryByRole('button', { name: 'Não, prazer!' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Sim, já sou de casa!' })).toBeNull()
  })

  it('desafio vazio não é enviado, mas pode ficar em segredo', async () => {
    localStorage.setItem(
      'postit_wall_challenge_v1',
      JSON.stringify({
        userName: 'Nina',
        challengeTitle: '',
        totalDays: 7,
        currentDay: 1,
        halfwayCelebrated: false,
        onboardingCompleted: false,
        startedAt: null,
        status: 'onboarding',
      }),
    )
    render(<Conversation />)
    await click('Enviar resposta')
    expect(chat()).not.toMatch(/Meu desafio é|segredo$/)
    await click('Guardar segredo')
    expect(chat()).toMatch(/Vou guardar segredo/)
  })

  it('Enter sem nome não avança e explica o que falta', async () => {
    render(<Conversation />)
    await click('Não, prazer!')
    fireEvent.submit((await screen.findByLabelText(/seu nome/i, {}, patience)).closest('form')!)
    expect(screen.getByLabelText(/seu nome/i)).toBeTruthy()
    expect(screen.getByRole('alert')).toBeTruthy()
  })

  it('retoma a conversa na pergunta em que parou, sem inventar respostas', async () => {
    const first = render(<Conversation />)
    await click('Não, prazer!')
    await type(/seu nome/i, 'Nina')
    await click('Enviar resposta')
    first.unmount()
    render(<Conversation />)
    expect(screen.getByRole('button', { name: '21 dias' })).toBeTruthy()
    expect(chat()).toMatch(/você voltou, Nina/)
    expect(chat()).not.toMatch(/prazer/i)
  })

  it('voltar desfaz só a última resposta', async () => {
    render(<Conversation />)
    await click('Não, prazer!')
    await type(/seu nome/i, 'Nina')
    await click('Enviar resposta')
    await screen.findByRole('button', { name: '21 dias' }, patience)
    await click(/voltar/i)
    expect((screen.getByLabelText(/seu nome/i) as HTMLInputElement).value).toBe('Nina')
    expect(chat()).toMatch(/Não, prazer!/)
    expect(chat()).not.toMatch(/Meu nome é Nina/)
  }, 10000)
})

describe('FingerprintPledge', () => {
  const setup = () => {
    const onSealed = vi.fn()
    render(<FingerprintPledge userName="Nina" totalDays={7} onSealed={onSealed} onBack={() => {}} />)
    return { onSealed, button: screen.getByRole('button', { name: /digital/i }) }
  }
  const wait = (ms: number) => act(() => new Promise<void>((done) => setTimeout(done, ms)))

  it('segurar até o fim sela o compromisso uma vez', async () => {
    const { onSealed, button } = setup()
    fireEvent.pointerDown(button, { button: 0 })
    await waitFor(() => expect(onSealed).toHaveBeenCalledTimes(1), { timeout: 5000 })
    fireEvent.pointerUp(button)
    await wait(300)
    expect(onSealed).toHaveBeenCalledTimes(1)
  }, 8000)

  it('soltar antes do fim não sela', async () => {
    const { onSealed, button } = setup()
    fireEvent.pointerDown(button, { button: 0 })
    await wait(400)
    fireEvent.pointerUp(button)
    await wait(3600)
    expect(onSealed).not.toHaveBeenCalled()
  }, 8000)

  it('funciona segurando espaço no teclado', async () => {
    const { onSealed, button } = setup()
    fireEvent.keyDown(button, { key: ' ' })
    await waitFor(() => expect(onSealed).toHaveBeenCalledTimes(1), { timeout: 5000 })
  }, 8000)
})
