import { NavLink, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ThemeToggle'

export default function AppShell({ children }) {
  const { session, signOut } = useAuth()
  const isLoggedIn = Boolean(session)
  const location = useLocation()

  return (
    <div className="shell">
      {/* <ThemeToggle /> */}
      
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
        {isLoggedIn && <NavLink to="/" end className="tab-item">🏠<span>Home</span></NavLink>}
        <NavLink to="/library" className="tab-item">📚<span>Library</span></NavLink>
        {isLoggedIn && <NavLink to="/review" className="tab-item">🔍<span>Review</span></NavLink>}
        {isLoggedIn && <NavLink to="/history" className="tab-item">📖<span>History</span></NavLink>}
      
        {isLoggedIn ?( 
          <div></div>
          ) : (
            <Link to="/login" className="tab-item" title="Log in">
              <span>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                  <polyline points="10 17 15 12 10 7"></polyline>
                  <line x1="15" y1="12" x2="3" y2="12"></line>
                </svg>
              </span>
              <span>Log in</span>
            </Link>
            // <button className="link-btn sidebar-signout">
            //   <Link to={`/login?next=${encodeURIComponent(location.pathname)}`} className="link-btn sidebar-signout">Log in</Link>
            // </button>
          )
        }
      </nav>

    </div>
  )
}