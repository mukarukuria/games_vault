import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../hooks/useTheme'
import {
  countGames,
  fetchRecentGames,
  fetchFavourites,
  fetchNeedsReview,
  countSessionsThisMonth,
  fetchSessionsPerMonth,
  fetchMostPlayed,
} from '../lib/api'
import { formatTime } from '../lib/format'
import ConfidenceBadge from '../components/ConfidenceBadge'
import MonthlySessionsChart from '../components/MonthlySessionsChart'
import MostPlayedList from '../components/MostPlayedList'
import DashboardSkeleton from '../components/DashboardSkeleton'



export default function Dashboard() {
  const { session, signOut } = useAuth()
  const isLoggedIn = Boolean(session)
  const { isDark, toggleTheme } = useTheme()
  const [stats, setStats] = useState({
    total: 0,
    favourites: 0,
    needsReview: 0,
    sessionsThisMonth: 0,
  })
  const [recent, setRecent] = useState([])
  const [perMonth, setPerMonth] = useState([])
  const [mostPlayed, setMostPlayed] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError('')

      const [
        totalRes,
        favRes,
        reviewRes,
        recentRes,
        monthCountRes,
        perMonthRes,
        mostPlayedRes,
      ] = await Promise.all([
        countGames(),
        fetchFavourites(),
        fetchNeedsReview(),
        fetchRecentGames(5),
        countSessionsThisMonth(),
        fetchSessionsPerMonth(6),
        fetchMostPlayed(5),
      ])

      if (cancelled) return

      const firstError =
        totalRes.error ||
        favRes.error ||
        reviewRes.error ||
        recentRes.error ||
        monthCountRes.error ||
        perMonthRes.error ||
        mostPlayedRes.error
      if (firstError) {
        setError(firstError.message)
        setLoading(false)
        return
      }

      setStats({
        total: totalRes.count ?? 0,
        favourites: favRes.data?.length ?? 0,
        needsReview: reviewRes.data?.length ?? 0,
        sessionsThisMonth: monthCountRes.count ?? 0,
      })
      setRecent(recentRes.data || [])
      setPerMonth(perMonthRes.data || [])
      setMostPlayed(mostPlayedRes.data || [])
      setLoading(false)
    }

    load()
    return () => { cancelled = true }
  }, [])

  // All hooks above; redirect AFTER.
  if (!isLoggedIn) return <Navigate to="/library" replace />

    return (
    <div className="page dashboard-page">
      {/* <DashboardHero /> */}
      {/* <div className="dashboard-hero"><img src={heroImage} alt="" /></div> */}

      <div className="dashboard-header">
        <h1>Dashboard</h1>  
          <div className="dashboard-header-actions">
            <button
              className="theme-toggle"
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Dark Mode"
            >
              <div className={`theme-toggle-track ${isDark ? 'dark' : ''}`}>
                <div className="theme-toggle-thumb" />
              </div>
            </button>
            <button className="link-btn" onClick={signOut}>Log out</button>
          </div>
      </div>

      {error && <p className="error">Could not load dashboard: {error}</p>}

      {loading && <DashboardSkeleton />}

      {!loading && !error && (
        <>
          {/* Stat cards — prominent */}
          <div className="stat-grid">
            <Link to="/library" className="stat-card">
              <div className="stat-icon">🎮</div>
              <div className="stat-number">{stats.total}</div>
              <div className="stat-label">Games</div>
            </Link>
            <Link to="/library?favourites=1" className="stat-card">
              <div className="stat-icon">★</div>
              <div className="stat-number">{stats.favourites}</div>
              <div className="stat-label">Favourites</div>
            </Link>
            <Link to="/review" className="stat-card">
              <div className="stat-icon">🔍</div>
              <div className="stat-number">{stats.needsReview}</div>
              <div className="stat-label">Need review</div>
            </Link>
            <div className="stat-card stat-card-accent">
              <div className="stat-icon">📅</div>
              <div className="stat-number">{stats.sessionsThisMonth}</div>
              <div className="stat-label">This month</div>
            </div>
          </div>

          {/* Hero CTA */}
          <Link to="/library" className="cta-hero">
            🎲 Find a game
          </Link>

          {/* Analytics grid — chart + most played */}
          <div className="analytics-grid">
            <section className="analytics-card">
              <h2>Sessions per month</h2>
              <MonthlySessionsChart data={perMonth} />
            </section>

            <section className="analytics-card">
              <h2>Most played</h2>
              <MostPlayedList data={mostPlayed} />
            </section>
          </div>

          {/* Secondary sections */}
          <div className="secondary-grid">
            <section className="analytics-card">
              <h2>Recently added</h2>
              {recent.length === 0 ? (
                <p className="muted">No games yet.</p>
              ) : (
                <ul className="dash-list dash-list-flat">
                  {recent.map((g) => (
                    <li key={g.id}>
                      <Link to={`/library/${g.id}`} className="dash-list-item">
                        <span className="dash-list-title">{g.name}</span>
                        <span className="dash-list-meta">
                          {formatTime(g.play_minutes_min, g.play_minutes_max)}{' '}
                          <ConfidenceBadge level={g.group_size_confidence} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {stats.needsReview > 0 && (
              <section className="analytics-card dash-nudge">
                <h2>Needs review</h2>
                <p className="muted">
                  {stats.needsReview} game{stats.needsReview === 1 ? '' : 's'} have unassessed data.
                  Playing them and recording a session improves the vault.
                </p>
                <Link to="/review" className="btn-small">Review now →</Link>
              </section>
            )}
          </div>
        </>
      )}
    </div>
  )
}