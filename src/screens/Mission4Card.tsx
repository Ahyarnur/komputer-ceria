import { useRef, useState } from 'react'
import { motion } from 'motion/react'
import { MissionShell } from '../components/MissionShell'
import { GreetingCard } from '../components/GreetingCard'
import { CARD_COLORS } from '../data'
import { useGame } from '../state'
import { sfx } from '../sfx'
import type { CardColor } from '../types'

const COLOR_KEYS = Object.keys(CARD_COLORS) as CardColor[]

export function Mission4Card() {
  const { state, updateCard, completeMission } = useGame()
  const card = state.card
  const activeName = state.players[state.activePlayer] ?? ''
  const [downloading, setDownloading] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  const effectiveCard = {
    ...card,
    from: card.from.trim() || activeName || 'aku',
  }

  const downloadPng = async () => {
    if (!cardRef.current || downloading) return
    setDownloading(true)
    try {
      const { toPng } = await import('html-to-image')
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 3,
        backgroundColor: '#ffffff',
        cacheBust: true,
      })
      const link = document.createElement('a')
      link.download = `kartu-${state.team ?? 'tim'}.png`
      link.href = dataUrl
      link.click()
      sfx.click()
    } catch {
      window.alert('Gambar belum berhasil dibuat. Coba tombol Cetak kartu.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <MissionShell id="card" step="SIMULASI WORD MINI">
      <div className="mb-4 bg-accent px-4 py-3 text-accent-ink">
        <h2 className="font-body text-xl font-black md:text-2xl">
          Tulis satu kalimat, pilih warna, lalu tebalkan teksnya
        </h2>
      </div>

      <div className="grid gap-6 lg:grid-cols-[7fr_5fr]">
        <div className="flex flex-col gap-4">
          <div className="well flex flex-wrap items-center gap-3 p-3">
            <div className="flex gap-2" role="group" aria-label="Pilih warna teks">
              {COLOR_KEYS.map((key) => {
                const c = CARD_COLORS[key]
                const on = card.color === key
                return (
                  <motion.button
                    key={key}
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    aria-label={`Warna ${c.label}`}
                    aria-pressed={on}
                    onClick={() => {
                      updateCard({ color: key })
                      sfx.click()
                    }}
                    style={{ background: c.swatch }}
                    className={`h-12 w-12 cursor-pointer border-2 border-ink ${
                      on ? 'shadow-[4px_4px_0_var(--color-accent-2)] -translate-y-1' : ''
                    }`}
                  />
                )
              })}
            </div>
            <button
              type="button"
              aria-pressed={card.bold}
              aria-label="Tebalkan teks"
              onClick={() => {
                updateCard({ bold: !card.bold })
                sfx.click()
              }}
              className={`grid h-12 w-12 cursor-pointer place-items-center border-2 font-body text-xl font-black ${
                card.bold
                  ? 'border-ink bg-accent-2 text-accent-ink'
                  : 'border-rule bg-paper-3 text-ink hover:border-ink'
              }`}
            >
              B
            </button>
            <span className="ml-auto text-sm font-bold text-muted">
              {card.bold ? 'Teks tebal' : 'Teks biasa'}
            </span>
          </div>

          <label className="block">
            <span className="mb-2 block font-body text-lg font-black">
              Kalimat ucapanmu
            </span>
            <textarea
              value={card.text}
              onChange={(e) => updateCard({ text: e.target.value })}
              maxLength={80}
              rows={3}
              placeholder="Contoh: Selamat ulang tahun, ibu!"
              className="well w-full resize-none p-4 text-xl font-bold text-ink placeholder:text-muted/50 focus:border-ink focus:outline-none"
            />
            <span className="mt-1 block text-right text-xs text-muted">
              {card.text.length}/80
            </span>
          </label>

          <label className="block max-w-sm">
            <span className="mb-2 block font-body text-lg font-black">
              Nama pembuat
            </span>
            <input
              value={card.from}
              onChange={(e) => updateCard({ from: e.target.value })}
              maxLength={20}
              placeholder={activeName || 'namamu'}
              className="well h-14 w-full px-4 text-lg font-bold text-ink placeholder:text-muted/50 focus:border-ink focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="btn"
              onClick={() => {
                sfx.correct()
                completeMission('card', 3)
              }}
            >
              Selesai!
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                sfx.click()
                window.print()
              }}
            >
              Cetak kartu
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={downloading}
              onClick={() => void downloadPng()}
            >
              {downloading ? 'Menyiapkan...' : 'Unduh gambar PNG'}
            </button>
          </div>
        </div>

        <div className="well flex flex-col gap-3 p-4">
          <p className="font-pixel text-sm font-bold text-muted">
            Pratinjau kartu (inilah yang dicetak)
          </p>
          <motion.div
            key={card.color}
            initial={{ scale: 0.98 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.18 }}
            ref={cardRef}
          >
            <GreetingCard card={effectiveCard} team={state.team} />
          </motion.div>
          <p className="text-sm text-muted">
            Kartu tampil dengan nama tim kalian. Cetak di kertas A4, lalu potong
            mengikuti garis kartu.
          </p>
        </div>
      </div>
    </MissionShell>
  )
}
