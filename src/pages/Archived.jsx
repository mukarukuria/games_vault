import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchArchivedGames, restoreGame } from '../lib/api'
import { formatTime, timeAgo } from '../lib/format'
import ArchivedGameModal from '../components/ArchivedGameModal'

export default function Archived() {
  const [games, setGames] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [restoringId, setRestoringId] = useState(null)
  const [previewGame, setPreviewGame] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      const { data, error } = await fetchArchivedGames()
      if (cancelled) return
      if (error) setError(error.message)
      else setGames(data || [])
      setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [])

  async function handleRestore(game) {
    setRestoringId(game.id)
    const { error } = await restoreGame(game.id)
    if (error) {
      setError(error.message)
      setRestoringId(null)
      return
    }
    setGames((prev) => prev.filter((g) => g.id !== game.id))
    setPreviewGame(null)
    setRestoringId(null)
  }

  return (
    <div className="page">
      <Link to="/library" className="back-link">← Back to library</Link>
      <h1>Archived games</h1>
      <p className="muted">
        {loading
          ? 'Loading…'
          : `${games.length} archived game${games.length === 1 ? '' : 's'}`}
      </p>

      {error && <p className="error">{error}</p>}

      {!loading && !error && games.length === 0 && (
        <p className="muted">
          No archived games yet. Games you archive from the library will appear here.
        </p>
      )}

      {games.length > 0 && (
        <ul className="dash-list">
          {games.map((g) => (
            <li key={g.id}>
              <div className="dash-list-item" style={{ flexWrap: 'wrap', gap: 10 }}>
                <button
                  className="dash-list-title link-btn"
                  style={{ textAlign: 'left', font: 'inherit', padding: 0 }}
                  onClick={() => setPreviewGame(g)}
                >
                  <div>{g.name}</div>
                  <div className="dash-list-meta" style={{ marginTop: 4 }}>
                    {g.categories?.name} · {formatTime(g.play_minutes_min, g.play_minutes_max)} · archived {timeAgo(g.updated_at)}
                  </div>
                </button>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn-small" onClick={() => setPreviewGame(g)}>
                    Preview
                  </button>
                  <button
                    className="btn-small"
                    onClick={() => handleRestore(g)}
                    disabled={restoringId === g.id}
                  >
                    {restoringId === g.id ? 'Restoring…' : 'Restore'}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {previewGame && (
        <ArchivedGameModal
          game={previewGame}
          onClose={() => setPreviewGame(null)}
          onRestore={handleRestore}
          restoring={restoringId === previewGame.id}
        />
      )}
    </div>
  )
}