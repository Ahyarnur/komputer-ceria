// Efek suara asli (MP3) diunduh dari myinstants.com dan di-bundle lokal,
// jadi aplikasi tetap bekerja offline tanpa internet.
import clickUrl from './sounds/click.mp3'
import correctUrl from './sounds/correct.mp3'
import wrongUrl from './sounds/wrong.mp3'
import popUrl from './sounds/pop.mp3'
import winUrl from './sounds/win.mp3'

let enabled = true

export function setSoundEnabled(value: boolean) {
  enabled = value
}

// Pool kecil instance Audio per suara, agar efek yang diputar cepat
// berturutan (mis. membalon 10 balon) tidak saling memotong.
const pools = new Map<string, HTMLAudioElement[]>()

function makePool(url: string, size: number, volume: number): HTMLAudioElement[] {
  return Array.from({ length: size }, () => {
    const a = new Audio(url)
    a.volume = volume
    a.preload = 'auto'
    return a
  })
}

function play(url: string, volume = 0.9, poolSize = 3) {
  if (!enabled || typeof window === 'undefined') return
  try {
    if (!pools.has(url)) pools.set(url, makePool(url, poolSize, volume))
    const pool = pools.get(url)!
    const audio = pool.find((a) => a.ended || a.paused) ?? pool[0]
    audio.volume = volume
    audio.currentTime = 0
    void audio.play().catch(() => {
      /* autoplay bisa diblokir browser; abaikan */
    })
  } catch {
    /* audio adalah fitur pelengkap, bukan inti */
  }
}

export const sfx = {
  click: () => play(clickUrl, 0.9, 4),
  pop: () => play(popUrl, 1, 6),
  correct: () => play(correctUrl, 0.9, 2),
  wrong: () => play(wrongUrl, 0.9, 2),
  win: () => play(winUrl, 1, 1),
}
