import { CARD_COLORS } from '../data'
import type { CardData } from '../types'

export function GreetingCard({
  card,
  team,
}: {
  card: CardData
  team: string | null
}) {
  const color = CARD_COLORS[card.color]
  const message = card.text.trim() || 'Tulis ucapanmu di sini...'
  const from = card.from.trim() || 'aku'
  return (
    <div className="greeting-card">
      <span className="greeting-card__stripes" aria-hidden="true" />
      <p
        className="greeting-card__msg"
        style={{
          color: color.value,
          fontWeight: card.bold ? 900 : 500,
        }}
      >
        {message}
      </p>
      <p className="greeting-card__from" style={{ color: '#231629' }}>
        <span>Dari {from}</span>
        <span style={{ display: 'block' }}>
          Tim {team ?? '...'}
        </span>
      </p>
    </div>
  )
}
