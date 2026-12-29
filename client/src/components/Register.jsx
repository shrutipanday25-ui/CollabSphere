
import { useState } from 'react'
import API_URL from '../api'

function Register({ onNavigate }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.')
      }

      setMessage(data.message || 'Account created successfully!')
      setName('')
      setEmail('')
      setPassword('')

      // Registration ke baad Login page open hoga.
      setTimeout(() => {
        onNavigate('login')
      }, 1000)

    } catch (error) {
      setMessage(error.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-container">
      <h2>Create Account</h2>
      <p>Join CollabSphere and start collaborating.</p>

      <form onSubmit={handleRegister}>
        <input
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Creating Account...' : 'Register'}
        </button>
      </form>

      {message && <p role="status">{message}</p>}

      <p>
        Already have an account?{' '}
        <button
          type="button"
          className="auth-link"
          onClick={() => onNavigate('login')}
        >
          Login
        </button>
      </p>

      <button
        type="button"
        className="auth-link"
        onClick={() => onNavigate('home')}
      >
        Back to Home
      </button>
    </div>
  )
}

export default Register
