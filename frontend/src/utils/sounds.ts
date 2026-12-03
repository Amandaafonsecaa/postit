/** Sons sintetizados na hora: nenhum arquivo para baixar, funciona offline. */
let context: AudioContext | null = null

/** Só é chamado dentro de um gesto, como o Safari exige para liberar o áudio. */
function withAudio(play: (audio: AudioContext, start: number) => void) {
  try {
    context ??= new AudioContext()
    const audio = context
    if (audio.state === 'running') return play(audio, audio.currentTime)
    void audio.resume().then(
      () => play(audio, audio.currentTime),
      () => {},
    )
  } catch {
    // Sem áudio disponível, o objeto continua reagindo visualmente.
  }
}

function noise(audio: AudioContext, start: number, length: number, frequency: number, volume: number) {
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * length), audio.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 2

  const source = audio.createBufferSource()
  source.buffer = buffer
  const filter = audio.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = frequency
  filter.Q.value = 0.8
  const gain = audio.createGain()
  gain.gain.value = volume
  source.connect(filter).connect(gain).connect(audio.destination)
  source.start(start)
}

function ring(audio: AudioContext, start: number, frequency: number, volume: number, decay: number) {
  const oscillator = audio.createOscillator()
  oscillator.frequency.value = frequency
  const gain = audio.createGain()
  gain.gain.setValueAtTime(volume, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + decay)
  oscillator.connect(gain).connect(audio.destination)
  oscillator.start(start)
  oscillator.stop(start + decay)
}

/** Clique de câmera antiga: espelho sobe, cortina fecha. */
export function playShutter() {
  withAudio((audio, start) => {
    noise(audio, start, 0.03, 3200, 0.7)
    ring(audio, start, 170, 0.22, 0.05)
    noise(audio, start + 0.09, 0.045, 2100, 0.6)
    ring(audio, start + 0.09, 120, 0.2, 0.06)
  })
}

/** Caneca de louça tocando a superfície: parciais desafinados que somem rápido. */
export function playCeramic() {
  withAudio((audio, start) => {
    for (const [delay, strength] of [
      [0, 1],
      [0.11, 0.55],
      [0.19, 0.3],
    ]) {
      const pitch = 0.97 + Math.random() * 0.06
      noise(audio, start + delay, 0.012, 4500, 0.25 * strength)
      ring(audio, start + delay, 1240 * pitch, 0.12 * strength, 0.16)
      ring(audio, start + delay, 2910 * pitch, 0.09 * strength, 0.22)
      ring(audio, start + delay, 4730 * pitch, 0.05 * strength, 0.12)
    }
  })
}

/** Mensagem saindo: um sopro curto que sobe. */
export function playMessageSent() {
  withAudio((audio, start) => {
    const oscillator = audio.createOscillator()
    oscillator.frequency.setValueAtTime(380, start)
    oscillator.frequency.exponentialRampToValueAtTime(1150, start + 0.15)
    const gain = audio.createGain()
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(0.13, start + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2)
    oscillator.connect(gain).connect(audio.destination)
    oscillator.start(start)
    oscillator.stop(start + 0.2)
    noise(audio, start, 0.16, 1900, 0.12)
  })
}

/** Mensagem chegando: duas notas suaves. Fora de um gesto, só toca com o áudio já liberado. */
export function playMessageReceived() {
  if (context?.state !== 'running') return
  withAudio((audio, start) => {
    for (const [delay, frequency] of [
      [0, 988],
      [0.1, 1319],
    ]) {
      ring(audio, start + delay, frequency, 0.12, 0.35)
      ring(audio, start + delay, frequency * 2, 0.03, 0.18)
    }
  })
}
