import { NavLink, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ThemeToggle'

export default function AppShell({ children }) {
  const { session, signOut } = useAuth()
  const isLoggedIn = Boolean(session)
  const location = useLocation()

  return (
    <div className="shell">
      {/* Sidebar — only shows on desktop via CSS */}
      <aside className="sidebar">
        <div className="sidebar-brand">Game Vault</div>
        <nav className="sidebar-nav">
          {isLoggedIn && <NavLink to="/" className="nav-item">🏠 Home</NavLink>}
          <NavLink to="/library" className="nav-item">📚 Library</NavLink>
          {isLoggedIn && <NavLink to="/review" className="nav-item">🔍 Review</NavLink>}
          {isLoggedIn && <NavLink to="/history" className="nav-item">📖 History</NavLink>}
        </nav>
          {/* <ThemeToggle /> */}
        {/* // Sign out / sign in: */}
          {isLoggedIn ? (
            <button className="link-btn sidebar-signout" onClick={signOut}>Log out</button>
          ) : (
            <button className="link-btn sidebar-signout">
              <Link to={`/login?next=${encodeURIComponent(location.pathname)}`} className="link-btn sidebar-signout">Log in</Link>
            </button>
          )} 
      </aside>

      {/* Main content area — always visible */}
      <main className="shell-main">
        {children}
      </main>

      {/* Bottom tab bar — only shows on mobile via CSS */}
      <nav className="tabbar">
        <NavLink to="/" end className="tab-item">🏠<span>Home</span></NavLink>
        <NavLink to="/library" className="tab-item">📚<span>Library</span></NavLink>
        <NavLink to="/review" className="tab-item">🔍<span>Review</span></NavLink>
        <NavLink to="/history" className="tab-item">📖<span>History</span></NavLink>
      </nav>
    </div>
  )
}