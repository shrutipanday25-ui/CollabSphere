
import { useEffect, useState } from 'react'

function Notes() {
  const [projects, setProjects] = useState([])
  const [selectedProject, setSelectedProject] = useState('')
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

  useEffect(() => {
    fetchProjects()
  }, [])

  useEffect(() => {
    if (selectedProject) {
      fetchNotes()
    } else {
      setNotes([])
    }
  }, [selectedProject])

  const fetchProjects = async () => {
    try {
      const response = await fetch(
        'http://localhost:5000/api/projects',
        { headers }
      )
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load projects')
      }

      const list = Array.isArray(data) ? data : data.projects || []
      setProjects(list)

      if (list.length > 0) {
        setSelectedProject(list[0]._id)
      }
    } catch (error) {
      setMessage(error.message)
    }
  }

  const fetchNotes = async () => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/notes/${selectedProject}`,
        { headers }
      )
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load notes')
      }

      setNotes(Array.isArray(data) ? data : data.notes || [])
    } catch (error) {
      setMessage(error.message)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const url = editingId
        ? `http://localhost:5000/api/notes/note/${editingId}`
        : `http://localhost:5000/api/notes/${selectedProject}`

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
        `http://localhost:5000/api/notes/note/${noteId}`,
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
        <p>Create and manage your project notes.</p>
      </div>

      {message && (
        <p className="notes-message">{message}</p>
      )}

      <div className="project-selector">
        <label htmlFor="project-select">Select Project</label>

        <select
          id="project-select"
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
        >
          {projects.length === 0 && (
            <option value="">No projects available</option>
          )}

          {projects.map((project) => (
            <option key={project._id} value={project._id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      {selectedProject && (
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
      )}

    </section>
  )
}

export default Notes
