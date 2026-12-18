
import { useEffect, useState } from 'react'
import API_URL from '../api'

function SharedProject({ shareId }) {
  const [projectData, setProjectData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchSharedProject = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/share/public/${shareId}`
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load project.')
        }

        setProjectData(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchSharedProject()
  }, [shareId])

  if (loading) {
    return <h2>Loading shared project...</h2>
  }

  if (error) {
    return <h2>{error}</h2>
  }

  const { project, notes, files } = projectData

  return (
    <main>
      <h1>{project.name}</h1>
      <p>{project.description}</p>

      <h2>Project Owner</h2>
      <p>{project.owner?.name || 'Unknown'}</p>

      <h2>Team Members</h2>
      {project.members?.map((member) => (
        <p key={member._id}>
          {member.user?.name || 'Unknown'}
        </p>
      ))}

      <h2>Project Notes ({notes.length})</h2>
      {notes.length === 0 ? (
        <p>No notes available.</p>
      ) : (
        notes.map((note) => (
          <article key={note._id}>
            <h3>{note.title}</h3>
            <p>{note.content}</p>
            <small>
              Created by: {note.createdBy?.name || 'Unknown'}
            </small>
          </article>
        ))
      )}

      <h2>Project Files ({files.length})</h2>
      {files.length === 0 ? (
        <p>No files available.</p>
      ) : (
        files.map((file) => (
          <div key={file._id}>
            <p>{file.originalName}</p>
            <a
              href={`${API_URL}${file.fileUrl}`}
              target="_blank"
              rel="noreferrer"
            >
              View / Download
            </a>
          </div>
        ))
      )}
    </main>
  )
}

export default SharedProject
