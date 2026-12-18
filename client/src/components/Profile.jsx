
import { useEffect, useState } from 'react'
import API_URL from '../api'

function Profile() {
  const [user, setUser] = useState(null)
  const [name, setName] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [message, setMessage] = useState('Loading profile...')

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token')

      const response = await fetch(`${API_URL}/api/users/profile`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (response.ok) {
        const profileData = data.user || data

        setUser(profileData)
        setName(profileData.name || '')

        const savedUser = JSON.parse(localStorage.getItem('user') || '{}')

        localStorage.setItem(
          'user',
          JSON.stringify({ ...savedUser, ...profileData })
        )

        setMessage('')
      } else {
        setMessage(data.message || 'Unable to load profile.')
      }
    } catch (error) {
      setMessage('Something went wrong. Please try again.')
    }
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault()

    try {
      const token = localStorage.getItem('token')

      const response = await fetch(`${API_URL}/api/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name })
      })

      const data = await response.json()

      if (response.ok) {
        const updatedUser = { ...user, name }

        setUser(updatedUser)

        const savedUser = JSON.parse(localStorage.getItem('user') || '{}')

        localStorage.setItem(
          'user',
          JSON.stringify({ ...savedUser, name })
        )

        setMessage(data.message || 'Profile updated successfully.')
        setIsEditing(false)
      } else {
        setMessage(data.message || 'Unable to update profile.')
      }
    } catch (error) {
      setMessage('Something went wrong. Please try again.')
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  return (
    <div className="profile-container">
      <h2>My Profile</h2>

      {message && <p>{message}</p>}

      {user && (
        <div>
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>

          {!isEditing ? (
            <button onClick={() => setIsEditing(true)}>
              Edit Profile
            </button>
          ) : (
            <form onSubmit={handleUpdateProfile}>
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <button type="submit">Save Changes</button>

              <button
                type="button"
                onClick={() => {
                  setName(user.name)
                  setIsEditing(false)
                }}
              >
                Cancel
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  )
}

export default Profile
