
import { useState } from 'react'
import Register from './components/Register'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import SharedProject from './components/SharedProject'
import './App.css'

function App() {
  const [page, setPage] = useState(() => {
    const path = window.location.pathname
    return path.startsWith('/shared/') ? 'shared' : 'home'
  })

  const shareId = window.location.pathname.startsWith('/shared/')
    ? window.location.pathname.split('/')[2]
    : null

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null
    } catch {
      return null
    }
  })

  const handleLoginSuccess = (userData) => {
    setUser(userData)
    setPage('dashboard')
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setPage('home')
  }

  return (
    <div className="app">
      {page === 'shared' && shareId && (
        <SharedProject shareId={shareId} />
      )}

      {page === 'shared' && !shareId && (
        <h2>Invalid share link.</h2>
      )}

      {page === 'home' && (
        <main className="home">
          <span className="home-badge">
            ✨ Your Developer Workspace
          </span>

          <h1>
            Build Projects.
            <br />
            Collaborate Smarter.
          </h1>

          <p>
            Bring your ideas, code, notes and team together.
            Manage your development work in one simple workspace.
          </p>

          <div className="home-actions">
            <button onClick={() => setPage('register')}>
              Get Started →
            </button>

            <button
              className="secondary-button"
              onClick={() => setPage('login')}
            >
              Login
            </button>
          </div>

          <div className="home-features">
            <div>
              <span>📁</span>
              <h3>Projects</h3>
              <p>Organize your development projects.</p>
            </div>

            <div>
              <span>📝</span>
              <h3>Smart Notes</h3>
              <p>Keep all your important ideas together.</p>
            </div>

            <div>
              <span>🤖</span>
              <h3>AI Assistant</h3>
              <p>Get help with code and documentation.</p>
            </div>
          </div>
        </main>
      )}

      {page === 'register' && <Register />}

      {page === 'login' && (
        <Login onLoginSuccess={handleLoginSuccess} />
      )}

      {page === 'dashboard' && user && (
        <Dashboard user={user} onLogout={handleLogout} />
      )}
    </div>
  )
}

export default App
