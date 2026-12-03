import { expect, it } from 'vitest'
import { playCeramic, playMessageReceived, playMessageSent, playShutter } from './sounds'

it('sem suporte a áudio, os sons não quebram a tela', () => {
  expect(() => {
    playShutter()
    playCeramic()
    playMessageSent()
    playMessageReceived()
  }).not.toThrow()
})
