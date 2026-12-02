import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchGamesNeedingReview } from '../lib/api'
import ConfidenceBadge from '../components/ConfidenceBadge'
import { formatTime } from '../lib/format'

export default function Review() {
  const [games, setGames] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      const { data, error } = await fetchGamesNeedingReview()
      if (cancelled) return
      if (error) setError(error.message)
      else setGames(data || [])
      setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [])

  // For each game, work out what's missing so we can show why it's flagged.
  function reasonsFor(g) {
    const reasons = []
    if (g.testing_status === 'needs_review') reasons.push('testing marked needs review')
    if (g.group_size_confidence === 'unassessed') reasons.push('group size unassessed')
    return reasons
  }

  return (
    <div className="page">
      <Link to="/" className="back-link">← Back to dashboard</Link>
      <div className="page-header">
        <h1>Needs review</h1>
        <p className="muted">
          {loading ? 'Loading…' : `${games.length} game${games.length === 1 ? '' : 's'}`}
        </p>
      </div>

      {error && <p className="error">{error}</p>}

      {!loading && !error && games.length === 0 && (
        <div className="empty-state">
          <span className="empty-state-emoji">🎉</span>
          <p className="muted">Nothing to review — nice work!</p>
        </div>
      )}

      {games.length > 0 && (
        <ul className="dash-list">
          {games.map((g) => (
            <li key={g.id}>
              <div className="dash-list-item" style={{ alignItems: 'flex-start' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
                    <Link to={`/library/${g.id}`} className="dash-list-title">
                      {g.name}
                    </Link>
                    <ConfidenceBadge level={g.group_size_confidence} />
                  </div>
                  <div className="dash-list-meta" style={{ marginTop: 4 }}>
                    {g.categories?.name} · {formatTime(g.play_minutes_min, g.play_minutes_max)}
                    {' · '}
                    {reasonsFor(g).join(' · ')}
                  </div>
                </div>
                <Link to={`/library/${g.id}/edit`} className="btn-small">
                  Edit
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}