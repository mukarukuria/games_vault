import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { formatTime, formatGroupSize, capitalise, timeAgo } from '../lib/format'
import { useAuth } from '../context/AuthContext'
import { categoryColors } from '../lib/format'
import {
  fetchGameFull,
  setFavourite,
  archiveGame,
  createPlaySession,
  updateGame,
} from '../lib/api'
import ConfidenceBadge from '../components/ConfidenceBadge'
import Markdown from 'react-markdown'

export default function GameDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [game, setGame] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sessionOpen, setSessionOpen] = useState(false)
  const { session } = useAuth()
  const isLoggedIn = Boolean(session)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      const { data, error } = await fetchGameFull(id)
      if (cancelled) return
      if (error) setError(error.message)
      else setGame(data)
      setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [id])

  async function handleFavourite() {
    setBusy(true)
    const { data, error } = await setFavourite(id, !game.is_favourite)
    if (!error) setGame((prev) => ({ ...prev, ...data }))
    setBusy(false)
  }

  async function handleArchive() {
    if (!confirm('Archive this game? It will be hidden from the library.')) return
    setBusy(true)
    const { error } = await archiveGame(id)
    if (error) { setError(error.message); setBusy(false); return }
    navigate('/library', { replace: true })
  }

  if (loading) return <div className="page"><p className="muted">Loading…</p></div>
  if (error)   return <div className="page"><p className="error">{error}</p></div>
  if (!game)   return <div className="page"><p className="muted">Game not found.</p></div>

  const tags = (game.game_tags || []).map((gt) => gt.tags).filter(Boolean)
  const variations = game.game_variations || []
  const adaptations = game.game_adaptations || []

  return (
    <div className="page">
      <Link to="/library" className="back-link">← Back to library</Link>

      <div className="page-header">
        <h1>{game.name}</h1>
        <span className="tooltip-wrap" data-tip={!isLoggedIn ? "LOG IN" : undefined}> 

          <div className="detail-actions">
            <button
              className={`star-btn ${game.is_favourite ? 'star-on' : ''} ${!isLoggedIn ? 'btn-disabled' : ''}`}
              onClick={handleFavourite}
              disabled={busy || !isLoggedIn}
              aria-label={game.is_favourite ? 'Remove from favourites' : 'Add to favourites'}
            >
              {game.is_favourite ? '★' : '☆'}
            </button>
            <Link
              to={isLoggedIn ? `/library/${id}/edit` : '/login'}
              className={`btn-small ${!isLoggedIn ? 'btn-disabled' : ''}`}
            >
              Edit
            </Link>
            <button
              className={`btn-small btn-danger ${!isLoggedIn ? 'btn-disabled' : ''}`}
              onClick={handleArchive}
              disabled={busy || !isLoggedIn}
            >
              Archive
            </button>
          </div>
        </span>

      </div>

      <p
        className="category-badge"
        style={{
          background: categoryColors(game.category_id).bg,
          color: categoryColors(game.category_id).text,
        }}
      >
        {game.categories?.name || 'Uncategorised'}
      </p>

      {game.description && <p>{game.description}</p>}
      {game.image_url && (
        <div className="game-image">
          <img
            src={game.image_url}
            alt={`Illustration for ${game.name}`}
            loading="lazy"
            onError={(e) => {
              e.target.parentElement.style.display = 'none'
            }}
          />
        </div>
      )}

      {game.updated_at && (
        <p className="muted" style={{ fontSize: '0.8rem' }}>
          Last edited {timeAgo(game.updated_at)}
          {/* {game.created_at && ` · added ${timeAgo(game.created_at)}`} */}
        </p>
      )}
      <div className="detail-grid">
        <div>
          <strong>Play time</strong><br />
          {formatTime(game.play_minutes_min, game.play_minutes_max)}
        </div>
        <div>
          <strong>Group size</strong><br />
          {formatGroupSize(game.ideal_players_min, game.ideal_players_max)}{' '}
          <ConfidenceBadge level={game.group_size_confidence} />
        </div>
        <div>
          <strong>Energy</strong><br />
          {capitalise(game.energy_level)}
        </div>
        <div>
          <strong>Difficulty</strong><br />
          {capitalise(game.difficulty)}
        </div>
      </div>

      {game.instructions && (
        <>
          <h2>Instructions</h2>
          <div className="instructions-body">
            <Markdown>{game.instructions}</Markdown>
          </div>
        </>
      )}

      {game.group_size_notes && (
        <>
          <h2>Group-size notes</h2>
          <p className="muted">{game.group_size_notes}</p>
        </>
      )}

      {tags.length > 0 && (
        <>
          <h2>Tags</h2>
          <div className="chip-row">
            {tags.map((t) => (
              <span key={t.id} className="chip chip-static">{t.name}</span>
            ))}
          </div>
        </>
      )}

      {variations.length > 0 && (() => {
        const themeVariations = variations.filter((v) => v.variation_type === 'theme')
        const otherVariations = variations.filter((v) => v.variation_type !== 'theme')
        return (
          <>
            <h2>Variations</h2>

            {themeVariations.length > 0 && (
              <ThemePicker themes={themeVariations} />
            )}

            {otherVariations.length > 0 && (
              <ul>
                {otherVariations.map((v) => (
                  <li key={v.id} style={{ marginBottom: '16px' }}>
                    {v.title && (
                      <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                        {v.title}
                      </div>
                    )}
                    <div className="variation-text">
                      {v.description}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )
      })()}

      {adaptations.length > 0 && (
        <>
          <h2>Classroom adaptations</h2>
          <ul>
            {adaptations.map((a) => (
              <li key={a.id}>
                {a.title && <strong>{a.title}: </strong>}
                {a.description}
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="game-detail-footer">
          <button
            className="record-session-btn"
            onClick={() => setSessionOpen(true)}
          >
            ▶ Record a play session
          </button>
        </div>

      {sessionOpen && (
        <SessionModal
          game={game}
          onClose={() => setSessionOpen(false)}
          onSaved={() => {
            setSessionOpen(false)
            // Refresh game data (stats will appear in a later chunk)
            navigate(0)
          }}
        />
      )}
    </div>
  )
}

// --- The play-session modal ---
function SessionModal({ game, onClose, onSaved }) {
  const [playedOn, setPlayedOn] = useState(
    new Date().toISOString().slice(0, 10)
  )
  const [groupSize, setGroupSize] = useState('')
  const [duration, setDuration] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // If the game is untested, offer to upgrade it with what you now know.
  const [upgradeOpen, setUpgradeOpen] = useState(false)
  const [upgradeEnergy, setUpgradeEnergy] = useState('medium')
  const [upgradeDifficulty, setUpgradeDifficulty] = useState('easy')
  const [upgradeAgeMin, setUpgradeAgeMin] = useState('')
  const [upgradeAgeMax, setUpgradeAgeMax] = useState('')
  const [upgradeGradeMin, setUpgradeGradeMin] = useState('')
  const [upgradeGradeMax, setUpgradeGradeMax] = useState('')
  const [upgradeConfidence, setUpgradeConfidence] = useState('confirmed')

  const isUntested = game.testing_status === 'untested'

  async function handleSave() {
    setSaving(true)
    setError('')

    // 1. Create the play session
    const { data: session, error: sessionErr } = await createPlaySession({
      gameId: game.id,
      playedOn,
      groupSize: groupSize ? Number(groupSize) : null,
      durationMinutes: duration ? Number(duration) : null,
      notes: notes.trim() || null,
    })
    if (sessionErr) {
      setError(sessionErr.message)
      setSaving(false)
      return
    }

    // 2. If the user expanded the upgrade panel, apply those changes
    if (upgradeOpen) {
      const payload = {
        testing_status: 'tested',
        energy_level: upgradeEnergy,
        difficulty: upgradeDifficulty,
        age_min: upgradeAgeMin ? Number(upgradeAgeMin) : null,
        age_max: upgradeAgeMax ? Number(upgradeAgeMax) : null,
        grade_min: upgradeGradeMin ? Number(upgradeGradeMin) : null,
        grade_max: upgradeGradeMax ? Number(upgradeGradeMax) : null,
        group_size_confidence: upgradeConfidence,
        // Use the session's own group size as the min/max if filled
        min_players: groupSize ? Number(groupSize) : null,
        max_players: groupSize ? Number(groupSize) : null,
        ideal_players_min: groupSize ? Number(groupSize) : null,
        ideal_players_max: groupSize ? Number(groupSize) : null,
      }

      // If the game was previously untested and had no timings, use the session duration
      if (game.play_minutes_min == null && duration) {
        payload.play_minutes_min = Number(duration)
        payload.play_minutes_max = Number(duration)
      }

      const { error: updateErr } = await updateGame(game.id, payload)
      if (updateErr) {
        setError(`Session saved, but game update failed: ${updateErr.message}`)
        setSaving(false)
        return
      }
    }

    setSaving(false)
    onSaved(session)
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <strong>Record play session</strong>
          <button className="link-btn" onClick={onClose}>Close</button>
        </div>

        {error && <p className="error">{error}</p>}

        <div className="filter-row">
          <div className="filter-group">
            <label className="filter-label">Date</label>
            <input
              type="date"
              className="filter-input"
              value={playedOn}
              onChange={(e) => setPlayedOn(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <label className="filter-label">Children</label>
            <input
              type="number"
              min="1"
              className="filter-input"
              value={groupSize}
              onChange={(e) => setGroupSize(e.target.value)}
            />
          </div>
        </div>

        <div className="filter-group">
          <label className="filter-label">Duration (minutes)</label>
          <input
            type="number"
            min="1"
            className="filter-input"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label className="filter-label">Notes</label>
          <textarea
            rows={3}
            className="filter-input"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {isUntested && (
          <div className="upgrade-panel">
            <button
              type="button"
              className="link-btn"
              onClick={() => setUpgradeOpen((v) => !v)}
              style={{ textAlign: 'left', fontWeight: 600, color: 'var(--accent)' }}
            >
              {upgradeOpen ? '− ' : '+ '}
              You just played this for the first time — fill in what you now know?
            </button>

            {upgradeOpen && (
              <div className="upgrade-fields">
                <div className="filter-row">
                  <div className="filter-group">
                    <label className="filter-label">Energy</label>
                    <select
                      className="filter-input"
                      value={upgradeEnergy}
                      onChange={(e) => setUpgradeEnergy(e.target.value)}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <div className="filter-group">
                    <label className="filter-label">Difficulty</label>
                    <select
                      className="filter-input"
                      value={upgradeDifficulty}
                      onChange={(e) => setUpgradeDifficulty(e.target.value)}
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>
                </div>

                <div className="filter-row">
                  <div className="filter-group">
                    <label className="filter-label">Age min</label>
                    <input
                      type="number"
                      className="filter-input"
                      value={upgradeAgeMin}
                      onChange={(e) => setUpgradeAgeMin(e.target.value)}
                    />
                  </div>
                  <div className="filter-group">
                    <label className="filter-label">Age max</label>
                    <input
                      type="number"
                      className="filter-input"
                      value={upgradeAgeMax}
                      onChange={(e) => setUpgradeAgeMax(e.target.value)}
                    />
                  </div>
                </div>

                <div className="filter-row">
                  <div className="filter-group">
                    <label className="filter-label">Grade min</label>
                    <input
                      type="number"
                      className="filter-input"
                      value={upgradeGradeMin}
                      onChange={(e) => setUpgradeGradeMin(e.target.value)}
                    />
                  </div>
                  <div className="filter-group">
                    <label className="filter-label">Grade max</label>
                    <input
                      type="number"
                      className="filter-input"
                      value={upgradeGradeMax}
                      onChange={(e) => setUpgradeGradeMax(e.target.value)}
                    />
                  </div>
                </div>

                <div className="filter-group">
                  <label className="filter-label">Group size confidence</label>
                  <select
                    className="filter-input"
                    value={upgradeConfidence}
                    onChange={(e) => setUpgradeConfidence(e.target.value)}
                  >
                    <option value="confirmed">Confirmed — you ran it with this group</option>
                    <option value="estimated">Estimated — this was a guess</option>
                  </select>
                </div>

                <p className="muted" style={{ fontSize: '0.8rem', margin: 0 }}>
                  Group size will be recorded as the size you just played with.
                </p>
              </div>
            )}
          </div>
        )}

        <div className="modal-footer">
          <button className="link-btn" onClick={onClose}>Cancel</button>
          <button
            className="filter-done"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving…' : 'Save session'}
          </button>
        </div>
      </div>
    </div>
  )
}
// --- Theme picker (only shown on games with theme variations) ---
function ThemePicker({ themes }) {
  const [picked, setPicked] = useState(null)

  function pick() {
    const choice = themes[Math.floor(Math.random() * themes.length)]
    setPicked(choice)
  }

  function unpick() {
    setPicked(null)
  }

  return (
    <div className="theme-picker">
      <div className="theme-picker-header">
        <span className="muted" style={{ fontSize: '0.85rem' }}>
          {picked
            ? 'Theme picked for this session.'
            : `Let the class choose — or let fate decide. ${themes.length} theme${themes.length === 1 ? '' : 's'} available.`}
        </span>
        <button className="btn-small" onClick={picked ? unpick : pick}>
          {picked ? '↺ Pick another' : '🎲 Pick a theme'}
        </button>
      </div>

      {picked && (
        <div className="theme-picked">
          <div className="theme-picked-label">Today's theme</div>
          <div className="theme-picked-title">
            {picked.title || 'Untitled theme'}
          </div>
          {picked.description && (
            <div className="theme-picked-desc">{picked.description}</div>
          )}
        </div>
      )}
    </div>
  )
}