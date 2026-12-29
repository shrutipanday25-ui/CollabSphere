
import { useEffect, useState } from 'react'
import API_URL from '../api'

function Notes({ projectId }) {
  const [notes, setNotes] = useState([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const token = localStorage.getItem('token')

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  }

  const fetchNotes = async () => {
    if (!projectId) return

    try {
      const response = await fetch(
        `${API_URL}/api/notes/${projectId}`,
        { headers }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load notes')
      }

      setNotes(
        Array.isArray(data) ? data : data.notes || []
      )
    } catch (error) {
      setMessage(error.message)
    }
  }

  useEffect(() => {
    setNotes([])
    setMessage('')
    setTitle('')
    setContent('')
    setEditingId(null)

    fetchNotes()
  }, [projectId])

  const handleSave = async (e) => {
    e.preventDefault()

    if (!projectId) {
      setMessage('Please select a project.')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      const url = editingId
        ? `${API_URL}/api/notes/note/${editingId}`
        : `${API_URL}/api/notes/${projectId}`

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers,
        body: JSON.stringify({ title, content })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save note')
      }

      setMessage(
        editingId
          ? 'Note updated successfully!'
          : 'Note created successfully!'
      )

      setTitle('')
      setContent('')
      setEditingId(null)

      await fetchNotes()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (note) => {
    setEditingId(note._id)
    setTitle(note.title)
    setContent(note.content)
  }

  const handleDelete = async (noteId) => {
    if (!window.confirm('Are you sure you want to delete this note?')) {
      return
    }

    try {
      const response = await fetch(
        `${API_URL}/api/notes/note/${noteId}`,
        {
          method: 'DELETE',
          headers
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete note')
      }

      setMessage('Note deleted successfully!')
      await fetchNotes()
    } catch (error) {
      setMessage(error.message)
    }
  }

  const cancelEdit = () => {
    setEditingId(null)
    setTitle('')
    setContent('')
  }

  return (
    <section className="notes-page">
      <div className="notes-heading">
        <h2>Project Notes</h2>
        <p>Create and manage notes for this project.</p>
      </div>

      {message && (
        <p className="notes-message">{message}</p>
      )}

      <div className="notes-content">
        <form className="note-form" onSubmit={handleSave}>
          <h3>{editingId ? 'Edit Note' : 'Create New Note'}</h3>

          <div className="note-form-fields">
            <input
              type="text"
              placeholder="Note title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <textarea
              placeholder="Write your notes here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>

          <div className="note-form-actions">
            <button type="submit" disabled={loading}>
              {loading
                ? 'Saving...'
                : editingId
                  ? 'Update Note'
                  : 'Save Note'}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-note-button"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="notes-list">
          <h3>All Notes ({notes.length})</h3>

          {notes.length === 0 ? (
            <p className="empty-notes">
              No notes found. Create your first note!
            </p>
          ) : (
            notes.map((note) => (
              <div className="note-card" key={note._id}>
                <h3>{note.title}</h3>

                <p>{note.content}</p>

                <div className="note-actions">
                  <button onClick={() => handleEdit(note)}>
                    Edit
                  </button>

                  <button
                    className="delete-note-button"
                    onClick={() => handleDelete(note._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  )
}

export default Notes
