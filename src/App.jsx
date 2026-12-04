import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import AppShell from './components/AppShell'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Library from './pages/Library'
import GameDetail from './pages/GameDetail'
import GameForm from './pages/GameForm'
import Archived from './pages/Archived'
import History from './pages/History'
import Review from './pages/Review'
import { useTheme } from './hooks/useTheme'

// import PublicShell from './components/PublicShell'
// import PublicExplore from './pages/Test'
// import PublicGameDetail from './pages/PublicGameDetail'

// Wraps every protected route in the shell + login check.
// Defined once so we don't repeat it three times below.
function PrivatePage({ children }) {
  return (
    <ProtectedRoute>
      <AppShell>{children}</AppShell>
    </ProtectedRoute>
  )
}

export default function App() {
  useTheme() // Apply theme from localStorage on app load
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/"              element={<AppShell><Dashboard /></AppShell>} />
          <Route path="/library"       element={<AppShell><Library /></AppShell>} />
          <Route path="/library/archived" element={<PrivatePage><Archived /></PrivatePage>} />
          <Route path="/library/:id"   element={<AppShell><GameDetail /></AppShell>} />
          <Route path="/library/new"     element={<PrivatePage><GameForm /></PrivatePage>} />
          <Route path="/library/:id/edit" element={<PrivatePage><GameForm /></PrivatePage>} />
          <Route path="/history" element={<PrivatePage><History /></PrivatePage>} />
          <Route path="/review"  element={<PrivatePage><Review /></PrivatePage>} />
          {/* <Route path="/explore" element={<PublicShell><PublicExplore /></PublicShell>} /> */}
          <Route path="/explore/:id"   element={<AppShell><GameDetail /></AppShell>} />
          {/* <Route path="*" element={<Navigate to="/library" replace />} /> */}
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
