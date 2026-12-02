import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchPlaySessions } from '../lib/api'
import { timeAgo } from '../lib/format'

export default function History() {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      const { data, error } = await fetchPlaySessions(200)
      if (cancelled) return
      if (error) setError(error.message)
      else setSessions(data || [])
      setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [])

  // Filter by game name (client-side; the list is already limited to 200)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return sessions
    return sessions.filter((s) =>
      (s.games?.name || '').toLowerCase().includes(q)
    )
  }, [sessions, query])

  // Group sessions by month ("December 2026", "November 2026", …)
  const grouped = useMemo(() => {
    const map = new Map()
    for (const s of filtered) {
      const date = new Date(s.played_on)
      const key = date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
      })
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(s)
    }
    return Array.from(map.entries())
  }, [filtered])

  return (
    <div className="page">
      <div className="page-header">
        <h1>Play history</h1>
        <p className="muted">
          {loading ? 'Loading…' : `${filtered.length} session${filtered.length === 1 ? '' : 's'}`}
        </p>
      </div>

      <div className="search-bar">
        <input
          type="search"
          placeholder="Search by game name…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="search-input"
        />
      </div>

      {error && <p className="error">{error}</p>}

      {!loading && !error && filtered.length === 0 && (
        <div className="empty-state">
          <span className="empty-state-emoji">📖</span>
          <p className="muted">
            {query
              ? 'No sessions match that search.'
              : 'No play sessions yet. Open any game and record what happened.'}
          </p>
        </div>
      )}

      {grouped.map(([month, list]) => (
        <section key={month} className="history-group">
          <h2 className="history-month">{month}</h2>
          <ul className="dash-list">
            {list.map((s) => {
              const game = s.games
              return (
                <li key={s.id}>
                  <div className="dash-list-item" style={{ alignItems: 'flex-start' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
                        {game ? (
                          <Link to={`/library/${game.id}`} className="dash-list-title">
                            {game.name}
                          </Link>
                        ) : (
                          <span className="dash-list-title">(deleted game)</span>
                        )}
                        <span className="dash-list-meta">
                          {new Date(s.played_on).toLocaleDateString(undefined, {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </span>
                      </div>

                      <div className="dash-list-meta" style={{ marginTop: 4 }}>
                        {s.group_size && <span>👥 {s.group_size}</span>}
                        {s.duration_minutes && <span>· ⏱ {s.duration_minutes} min</span>}
                        {s.notes && <span style={{ display: 'block', marginTop: 6, color: 'var(--text)' }}>{s.notes}</span>}
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}