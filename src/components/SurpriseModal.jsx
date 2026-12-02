import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatTime, formatGroupSize, capitalise } from '../lib/format'
import ConfidenceBadge from './ConfidenceBadge'

export default function SurpriseModal({ game, onClose, onReroll }) {
  const [revealed, setRevealed] = useState(false)
  const [spinKey, setSpinKey] = useState(0)

  // Small delay so the dice spin plays before the name appears.
  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 600)
    return () => clearTimeout(t)
  }, [])

  const handleReroll = () => {
    setRevealed(false)
    setSpinKey(prev => prev + 1) // Forces CSS animation restart
    onReroll()
  }

  // Reset reveal if the game changes (reroll)
  useEffect(() => {
    setRevealed(false)
    const t = setTimeout(() => setRevealed(true), 1000)
    return () => clearTimeout(t)
  }, [game.id])

  if (!game) return null

  return (
    <div className="modal-backdrop surprise-backdrop" onClick={onClose}>
      <div className="surprise-modal" onClick={(e) => e.stopPropagation()}>
        <div className="surprise-dice" key={spinKey}>🎲</div>

        {!revealed && (
          <p className="surprise-revealing">Choosing…</p>
        )}

        {revealed && (
          <div className="surprise-reveal">
            <h2>{game.name}</h2>
            <p className="muted">{game.categories?.name || 'Uncategorised'}</p>

            {game.description && (
              <p className="surprise-desc">{game.description}</p>
            )}

            <div className="surprise-meta">
              <span>⏱ {formatTime(game.play_minutes_min, game.play_minutes_max)}</span>
              <span>
                👥 {formatGroupSize(game.ideal_players_min, game.ideal_players_max)}{' '}
                <ConfidenceBadge level={game.group_size_confidence} />
              </span>
              <span>⚡ {capitalise(game.energy_level)}</span>
            </div>

            <div className="surprise-actions">
              <button className="btn-small" onClick={handleReroll}>🎲 Spin again</button>
              <Link to={`/library/${game.id}`} className="filter-done" onClick={onClose}>
                Open game
              </Link>
            </div>
          </div>
        )}

        <button className="link-btn surprise-close" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  )
}