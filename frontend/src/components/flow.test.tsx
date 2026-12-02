import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearChallenge } from '../utils/storage'
import { useChallengeStorage } from '../hooks/useChallengeStorage'
import { FingerprintPledge } from './FingerprintPledge'
import { MascotOnboarding } from './MascotOnboarding'

function Conversation() {
  const store = useChallengeStorage()
  if (store.challenge.status !== 'onboarding') return <p>{JSON.stringify(store.challenge)}</p>
  return <MascotOnboarding store={store} />
}

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const type = (label: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })

beforeEach(() => {
  clearChallenge()
  localStorage.clear()
})
afterEach(cleanup)

describe('MascotOnboarding', () => {
  it('pergunta se a gente se conhece, nome, dias e desafio', () => {
    render(<Conversation />)
    expect(screen.getByText('Ei... a gente se conhece?')).toBeTruthy()
    click('Não, prazer!')
    type(/seu nome/i, 'Nina')
    click('Esse é meu nome')
    click('21 dias')
    type(/seu desafio/i, 'Ler')
    click('Contar')
    expect(screen.getByText(/"userName":"Nina"/).textContent).toMatch(
      /"challengeTitle":"Ler","totalDays":21/,
    )
  })

  it('aceita outra duração e deixa o desafio em segredo', () => {
    render(<Conversation />)
    click('Sim, já sou de casa!')
    type(/seu nome/i, 'Nina')
    click('Esse é meu nome')
    type(/outra quantidade/i, '12')
    click('Usar 12 dias')
    click('Guardar segredo')
    expect(screen.getByText(/"challengeTitle":"","totalDays":12/)).toBeTruthy()
  })

  it('não avança sem nome', () => {
    render(<Conversation />)
    click('Não, prazer!')
    type(/seu nome/i, '   ')
    click('Esse é meu nome')
    expect(screen.getByLabelText(/seu nome/i)).toBeTruthy()
    expect(screen.getByRole('alert')).toBeTruthy()
  })

  it('explica o limite quando a duração é inválida', () => {
    render(<Conversation />)
    click('Não, prazer!')
    type(/seu nome/i, 'Nina')
    click('Esse é meu nome')
    type(/outra quantidade/i, '400')
    click('Usar 400 dias')
    expect(screen.getByRole('alert').textContent).toMatch(/1 a 365/)
  })

  it('retoma a conversa na pergunta em que parou', () => {
    const first = render(<Conversation />)
    click('Não, prazer!')
    type(/seu nome/i, 'Nina')
    click('Esse é meu nome')
    first.unmount()
    render(<Conversation />)
    expect(screen.getByRole('button', { name: '21 dias' })).toBeTruthy()
  })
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
