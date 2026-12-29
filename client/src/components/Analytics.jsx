
import { useEffect, useState } from 'react'
import API_URL from '../api'

function Analytics() {
  const [projects, setProjects] = useState([])
  const [selectedProject, setSelectedProject] = useState('')
  const [analytics, setAnalytics] = useState([])
  const [loading, setLoading] = useState(false)
  const [projectsLoading, setProjectsLoading] = useState(true)
  const [message, setMessage] = useState('')

  const token = localStorage.getItem('token')

  useEffect(() => {
    fetchProjects()
  }, [])

  useEffect(() => {
    if (selectedProject) {
      fetchAnalytics(selectedProject)
    } else {
      setAnalytics([])
    }
  }, [selectedProject])

  const fetchProjects = async () => {
    setProjectsLoading(true)
    setMessage('')

    try {
      const response = await fetch(`${API_URL}/api/projects`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch projects.')
      }

      const projectList = Array.isArray(data)
        ? data
        : Array.isArray(data.projects)
          ? data.projects
          : Array.isArray(data.data)
            ? data.data
            : Array.isArray(data.data?.projects)
              ? data.data.projects
              : Array.isArray(data.myProjects)
                ? data.myProjects
                : []

      setProjects(projectList)

      if (projectList.length > 0) {
        setSelectedProject(projectList[0]._id)
      } else {
        setSelectedProject('')
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setProjectsLoading(false)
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

      setAnalytics(
        Array.isArray(data)
          ? data
          : Array.isArray(data.analytics)
            ? data.analytics
            : []
      )
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const totalNotes = analytics.reduce(
    (total, member) => total + (Number(member.notesCreated) || 0),
    0
  )

  const totalFiles = analytics.reduce(
    (total, member) => total + (Number(member.filesUploaded) || 0),
    0
  )

  return (
    <section className="analytics-section">
      <div className="ai-heading">
        <h2>Project Analytics</h2>
        <p>Track your team's project contributions.</p>
      </div>

      <div className="file-project-selector">
        <label htmlFor="analytics-project">Select Project</label>

        <select
          id="analytics-project"
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          disabled={projectsLoading || projects.length === 0}
        >
          {projectsLoading ? (
            <option value="">Loading projects...</option>
          ) : projects.length === 0 ? (
            <option value="">No projects available</option>
          ) : (
            projects.map((project) => (
              <option key={project._id} value={project._id}>
                {project.name}
              </option>
            ))
          )}
        </select>
      </div>

      {message && <p className="ai-message">{message}</p>}

      {!projectsLoading && projects.length === 0 && (
        <p>No projects found. Create a project first.</p>
      )}

      {loading ? (
        <p>Loading analytics...</p>
      ) : selectedProject ? (
        <>
          <div className="analytics-stats">
            <div className="analytics-card">
              <h3>Total Notes Created</h3>
              <h2>{totalNotes}</h2>
            </div>

            <div className="analytics-card">
              <h3>Total Files Uploaded</h3>
              <h2>{totalFiles}</h2>
            </div>

            <div className="analytics-card">
              <h3>Active Contributors</h3>
              <h2>{analytics.length}</h2>
            </div>
          </div>

          <div className="analytics-contributors">
            <h3>Team Contributions</h3>

            {analytics.length === 0 ? (
              <p>No contributions recorded for this project yet.</p>
            ) : (
              <div className="dashboard-cards">
                {analytics.map((member) => (
                  <div className="dashboard-card" key={member.userId}>
                    <h3>{member.name}</h3>
                    <p>{member.email}</p>

                    <div className="contributor-stats">
                      <span className="stat-badge">
                        Notes Created: {member.notesCreated || 0}
                      </span>

                      <span className="stat-badge">
                        Files Uploaded: {member.filesUploaded || 0}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : null}
    </section>
  )
}

export default Analytics
