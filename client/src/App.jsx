
import { useState } from 'react'
import Register from './components/Register'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import SharedProject from './components/SharedProject'
import './App.css'

function getSavedUser() {
  try {
    const token = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')

    if (!token || !savedUser) {
      return null
    }

    return JSON.parse(savedUser)
  } catch {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    return null
  }
}

function App() {
  const path = window.location.pathname
  const isSharedPage = path.startsWith('/shared/')
  const shareId = isSharedPage ? path.split('/')[2] : null

  const [user, setUser] = useState(getSavedUser)

  const [page, setPage] = useState(() => {
    if (isSharedPage) return 'shared'

    const savedUser = getSavedUser()
    return savedUser ? 'dashboard' : 'home'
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

      {page === 'register' && (
        <Register onNavigate={setPage} />
      )}

      {page === 'login' && (
        <Login
          onLoginSuccess={handleLoginSuccess}
          onNavigate={setPage}
        />
      )}

      {page === 'dashboard' && user && (
        <Dashboard
          user={user}
          onLogout={handleLogout}
        />
      )}

      {page === 'dashboard' && !user && (
        <Login
          onLoginSuccess={handleLoginSuccess}
          onNavigate={setPage}
        />
      )}

    </div>
  )
}

export default App
