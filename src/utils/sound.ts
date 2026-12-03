// Petits sons synthétisés avec la Web Audio API : aucun fichier audio à télécharger.
let ctx: AudioContext | null = null

function audio(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null
  ctx ??= new AudioContext()
  return ctx
}

function tone(freq: number, duration: number, type: OscillatorType, delay = 0, volume = 0.08) {
  const ac = audio()
  if (!ac) return
  const start = ac.currentTime + delay
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  gain.gain.setValueAtTime(volume, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(gain).connect(ac.destination)
  osc.start(start)
  osc.stop(start + duration)
}

/** Battement d'ailes : un souffle de bruit filtré. */
function whoosh() {
  const ac = audio()
  if (!ac) return
  const length = ac.sampleRate * 0.35
  const buffer = ac.createBuffer(1, length, ac.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length)
  const source = ac.createBufferSource()
  const filter = ac.createBiquadFilter()
  const gain = ac.createGain()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(400, ac.currentTime)
  filter.frequency.exponentialRampToValueAtTime(1800, ac.currentTime + 0.3)
  gain.gain.value = 0.15
  source.buffer = buffer
  source.connect(filter).connect(gain).connect(ac.destination)
  source.start()
}

/**
 * Ambiance de Gotham : pluie (bruit filtré) + grondement grave lointain, en boucle.
 * Fondu à l'entrée et à la sortie.
 */
let ambientGain: GainNode | null = null

export function setAmbient(on: boolean) {
  const ac = audio()
  if (!ac) return
  if (ac.state === 'suspended') void ac.resume()

  if (!ambientGain) {
    ambientGain = ac.createGain()
    ambientGain.gain.value = 0
    ambientGain.connect(ac.destination)

    // Pluie : 4 s de bruit blanc en boucle, passe-haut + passe-bas.
    const length = ac.sampleRate * 4
    const buffer = ac.createBuffer(2, length, ac.sampleRate)
    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c)
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
    }
    const rain = ac.createBufferSource()
    rain.buffer = buffer
    rain.loop = true
    const high = ac.createBiquadFilter()
    high.type = 'highpass'
    high.frequency.value = 900
    const low = ac.createBiquadFilter()
    low.type = 'lowpass'
    low.frequency.value = 7000
    const rainGain = ac.createGain()
    rainGain.gain.value = 0.05
    rain.connect(high).connect(low).connect(rainGain).connect(ambientGain)
    rain.start()

    // Grondement : deux sinusoïdes graves légèrement désaccordées.
    for (const freq of [48, 50.5]) {
      const osc = ac.createOscillator()
      osc.frequency.value = freq
      const g = ac.createGain()
      g.gain.value = 0.035
      osc.connect(g).connect(ambientGain)
      osc.start()
    }
  }

  const now = ac.currentTime
  ambientGain.gain.cancelScheduledValues(now)
  ambientGain.gain.setValueAtTime(ambientGain.gain.value, now)
  ambientGain.gain.linearRampToValueAtTime(on ? 1 : 0, now + 1.5)
}

/** Les navigateurs exigent un geste de l'utilisateur avant de jouer du son. */
export function resumeAudioOnGesture(onResume: () => void) {
  const handler = () => {
    onResume()
    window.removeEventListener('pointerdown', handler)
    window.removeEventListener('keydown', handler)
  }
  window.addEventListener('pointerdown', handler)
  window.addEventListener('keydown', handler)
}

export const sounds = {
  whoosh,
  success: () => {
    tone(523, 0.15, 'triangle')
    tone(784, 0.25, 'triangle', 0.12)
  },
  error: () => tone(150, 0.3, 'sawtooth', 0, 0.05),
  key: () => tone(1200, 0.03, 'square', 0, 0.02),
  alarm: () => {
    for (let i = 0; i < 3; i++) tone(880, 0.18, 'square', i * 0.25, 0.04)
  },
}

export type SoundName = keyof typeof sounds
