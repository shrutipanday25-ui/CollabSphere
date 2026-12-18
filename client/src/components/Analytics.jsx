
import { useEffect, useState } from 'react'
import API_URL from '../api'

function Analytics() {
  const [projects, setProjects] = useState([])
  const [selectedProject, setSelectedProject] = useState('')
  const [analytics, setAnalytics] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const token = localStorage.getItem('token')

  useEffect(() => {
    fetchProjects()
  }, [])

  useEffect(() => {
    if (selectedProject) {
      fetchAnalytics(selectedProject)
    }
  }, [selectedProject])

  const fetchProjects = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/projects`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch projects.')
      }

      const projectList = Array.isArray(data)
        ? data
        : data.projects || []

      setProjects(projectList)

      if (projectList.length > 0) {
        setSelectedProject(projectList[0]._id)
      }
    } catch (error) {
      setMessage(error.message)
    }
  }

  const fetchAnalytics = async (projectId) => {
    setLoading(true)
    setMessage('')
    setAnalytics([])

    try {
      const response = await fetch(
        `${API_URL}/api/analytics/${projectId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch analytics.')
      }

      setAnalytics(data.analytics || [])
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const totalNotes = analytics.reduce(
    (total, member) => total + member.notesCreated,
    0
  )

  const totalFiles = analytics.reduce(
    (total, member) => total + member.filesUploaded,
    0
  )

  return (
    <section className="analytics-section">
      <div className="ai-heading">
        <h2>Project Analytics 📊</h2>
        <p>Track your team's project contributions.</p>
      </div>

      <div>
        <label>Select Project</label>

        <select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
        >
          <option value="">Select a project</option>

          {projects.map((project) => (
            <option key={project._id} value={project._id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      {message && <p className="ai-message">{message}</p>}

      {!loading && projects.length === 0 && (
        <p>No projects found. Create a project first.</p>
      )}

      {loading ? (
        <p>Loading analytics...</p>
      ) : selectedProject ? (
        <>
          <div className="dashboard-cards">
            <div className="dashboard-card">
              <h3>Total Notes Created</h3>
              <h2>{totalNotes}</h2>
            </div>

            <div className="dashboard-card">
              <h3>Total Files Uploaded</h3>
              <h2>{totalFiles}</h2>
            </div>

            <div className="dashboard-card">
              <h3>Active Contributors</h3>
              <h2>{analytics.length}</h2>
            </div>
          </div>

          <h2>Team Contributions</h2>

          {analytics.length === 0 ? (
            <p>No contributions recorded for this project yet.</p>
          ) : (
            <div className="dashboard-cards">
              {analytics.map((member) => (
                <div className="dashboard-card" key={member.userId}>
                  <h3>{member.name}</h3>
                  <p>{member.email}</p>

                  <p>
                    Notes Created: {member.notesCreated}
                  </p>

                  <p>
                    Files Uploaded: {member.filesUploaded}
                  </p>
                </div>
              ))}
            </div>
          )}
        </>
      ) : null}
    </section>
  )
}

export default Analytics
