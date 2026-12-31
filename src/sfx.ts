// Efek suara lokal agar tetap berfungsi offline. Semua audio dipanaskan saat
// interaksi pertama; browser biasanya menolak pemutaran sebelum gesture pengguna.
import clickUrl from './sounds/click.mp3'
import correctUrl from './sounds/correct.mp3'
import wrongUrl from './sounds/wrong.mp3'
import popUrl from './sounds/pop.mp3'
import winUrl from './sounds/win.mp3'
import backgroundUrl from './sounds/background.mp3'

let enabled = true
let unlocked = false
let musicStarted = false
let musicStarting = false
let background: HTMLAudioElement | null = null

const urls = [clickUrl, correctUrl, wrongUrl, popUrl, winUrl]
const pools = new Map<string, HTMLAudioElement[]>()

function makePool(url: string, size: number, volume: number): HTMLAudioElement[] {
  return Array.from({ length: size }, () => {
    const audio = new Audio()
    audio.src = url
    audio.volume = volume
    audio.preload = 'auto'
    audio.load()
    return audio
  })
}

function warmSounds() {
  if (typeof window === 'undefined') return
  for (const url of urls) {
    if (!pools.has(url)) pools.set(url, makePool(url, url === popUrl ? 6 : 3, 0.8))
  }
}

function play(url: string, volume = 0.9, poolSize = 3) {
  if (!enabled || typeof window === 'undefined') return
  try {
    if (!pools.has(url)) pools.set(url, makePool(url, poolSize, volume))
    const pool = pools.get(url)!
    const audio = pool.find((item) => item.ended || item.paused) ?? pool[0]
    audio.volume = volume
    audio.currentTime = 0
    void audio.play().catch(() => {
      // AudioContext dan elemen audio diaktifkan kembali saat gesture berikutnya.
      unlocked = false
    })
  } catch {
    // Audio adalah pelengkap; kegagalan tidak boleh menghentikan permainan.
  }
}

// Backsound lofi kalem, berlisensi CC0 (public domain, tanpa atribusi wajib).
// File: "Lofi Hip Hop Loop" (OpenGameArt), dikonversi ke MP3 dan di-bundle lokal,
// jadi tetap berfungsi offline. Diputar berulang dengan volume lembut.
function getBackground(): HTMLAudioElement {
  if (!background) {
    background = new Audio()
    background.src = backgroundUrl
    background.loop = true
    background.volume = 0.3
    background.preload = 'auto'
    background.load()
  }
  return background
}

function startMusic() {
  if (!enabled || !unlocked || musicStarted || musicStarting || typeof window === 'undefined') return
  try {
    const audio = getBackground()
    musicStarting = true
    void audio.play().then(() => {
      musicStarted = true
      musicStarting = false
    }).catch(() => {
      // Coba lagi pada gesture berikutnya; jangan menandai audio sebagai aktif.
      musicStarted = false
      musicStarting = false
      unlocked = false
    })
  } catch {
    musicStarted = false
    musicStarting = false
  }
}

function stopMusic() {
  if (background) background.pause()
  musicStarted = false
  musicStarting = false
}

// Daftarkan unlock global sekali; browser memerlukan gesture untuk audio.
if (typeof window !== 'undefined') {
  const unlock = () => {
    warmSounds()
    unlocked = true
    if (enabled) startMusic()
  }
  window.addEventListener('pointerdown', unlock, { passive: true })
  window.addEventListener('keydown', unlock)
}

export function setSoundEnabled(value: boolean) {
  enabled = value
  if (value) {
    warmSounds()
    if (unlocked) startMusic()
  } else {
    stopMusic()
    if (background) background.pause()
    for (const pool of pools.values()) pool.forEach((audio) => audio.pause())
  }
}

export const sfx = {
  click: () => play(clickUrl, 0.9, 4),
  pop: () => play(popUrl, 1, 6),
  correct: () => play(correctUrl, 0.9, 2),
  wrong: () => play(wrongUrl, 0.9, 2),
  win: () => play(winUrl, 1, 1),
}
