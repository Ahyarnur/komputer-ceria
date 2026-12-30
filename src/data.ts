import type { CardColor, MissionId, MissionState } from './types'

// Nama tim & jumlah anak berasal dari config statis (src/config.ts).
// Ubah di sana, bukan di file ini.
export { TEAMS, PLAYER_SLOTS } from './config'

export const MISSION_ORDER: MissionId[] = ['laptop', 'mouse', 'keyboard', 'card', 'math']

export const MISSIONS: Record<
  MissionId,
  { title: string; blurb: string; stars: number }
> = {
  laptop: {
    title: 'Kenalan laptop',
    blurb: 'Kenali layar, keyboard, touchpad, dan mouse.',
    stars: 3,
  },
  mouse: {
    title: 'Jagoan mouse',
    blurb: 'Klik balon, lalu geser buah ke keranjang.',
    stars: 3,
  },
  keyboard: {
    title: 'Pemburu huruf',
    blurb: 'Cari tombol di keyboard, lalu ketik namamu.',
    stars: 3,
  },
  card: {
    title: 'Kartu ucapanku',
    blurb: 'Tulis kalimat, pilih warna, lalu cetak.',
    stars: 3,
  },
  math: {
    title: 'Duel berhitung',
    blurb: 'Tambah, kurang, dan kali lewat permainan.',
    stars: 3,
  },
}

export const CARD_COLORS: Record<
  CardColor,
  { label: string; value: string; swatch: string }
> = {
  orange: { label: 'Oranye', value: 'var(--color-card-orange)', swatch: 'var(--color-accent)' },
  green: { label: 'Hijau', value: 'var(--color-card-green)', swatch: 'var(--color-accent-2)' },
  blue: { label: 'Biru', value: 'var(--color-card-blue)', swatch: 'var(--color-crt-b)' },
  purple: { label: 'Ungu', value: 'var(--color-card-purple)', swatch: 'var(--color-crt-c)' },
}

export function freshMissions(): Record<MissionId, MissionState> {
  return {
    laptop: { done: false, stars: 0 },
    mouse: { done: false, stars: 0 },
    keyboard: { done: false, stars: 0 },
    card: { done: false, stars: 0 },
    math: { done: false, stars: 0 },
  }
}
