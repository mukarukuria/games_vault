import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { formatTime, formatGroupSize, capitalise, timeAgo } from '../lib/format'
import ConfidenceBadge from './ConfidenceBadge'

export default function ArchivedGameModal({ game, onClose, onRestore, restoring }) {
  // Close on Escape
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="archived-modal" onClick={(e) => e.stopPropagation()}>
        <div className="archived-modal-header">
          <div>
            <h2>{game.name}</h2>
            <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.85rem' }}>
              {game.categories?.name || 'Uncategorised'} · archived {timeAgo(game.updated_at)}
            </p>
          </div>
          <button className="link-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        {game.description && (
          <p className="archived-modal-desc">{game.description}</p>
        )}

        <div className="archived-modal-meta">
          <span>⏱ {formatTime(game.play_minutes_min, game.play_minutes_max)}</span>
          <span>
            👥 {formatGroupSize(game.ideal_players_min, game.ideal_players_max)}{' '}
            <ConfidenceBadge level={game.group_size_confidence} />
          </span>
          <span>⚡ {capitalise(game.energy_level)}</span>
        </div>

        {game.instructions && (
          <details className="archived-modal-instructions">
            <summary>Show instructions</summary>
            <p style={{ whiteSpace: 'pre-wrap' }}>{game.instructions}</p>
          </details>
        )}

        <div className="archived-modal-actions">
          <Link to={`/library/${game.id}`} className="btn-small">
            View full page
          </Link>
          <button
            className="filter-done"
            onClick={() => onRestore(game)}
            disabled={restoring}
          >
            {restoring ? 'Restoring…' : 'Restore to library'}
          </button>
        </div>
      </div>
    </div>
  )
}