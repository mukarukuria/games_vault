import { Link } from 'react-router-dom'

export default function PublicShell({ children }) {
  return (
    <div className="public-shell">
      <header className="public-topbar">
        <Link to="/explore" className="brand">Game Vault</Link>
        <nav className="public-nav">
          <Link to="/explore" className="public-nav-link">Browse games</Link>
          <Link to="/login" className="btn-small">Log in</Link>
        </nav>
      </header>
      <main className="public-main">{children}</main>
      <footer className="public-footer">
        <span className="muted" style={{ fontSize: '0.8rem' }}>
          A curated collection of Sunday School games. Log in to see the full vault.
        </span>
      </footer>
    </div>
  )
}