import { useState, useEffect } from 'react'
import API_URL from '../api'
import AIAssistant from './AIAssistant'
import Notes from './Notes'
import FileUpload from './FileUpload'
import Analytics from './Analytics'

function Dashboard({ user, onLogout }) {
  const [activeSection, setActiveSection] = useState('Overview')
  const [projects, setProjects] = useState([])
  const [selectedProject, setSelectedProject] = useState(null)
  const [projectWorkspaceTab, setProjectWorkspaceTab] = useState('Notes')

  const [projectName, setProjectName] = useState('')
  const [description, setDescription] = useState('')
  const [memberEmails, setMemberEmails] = useState({})
  const [shareLinks, setShareLinks] = useState({})
  const [sharingProject, setSharingProject] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [deletingProject, setDeletingProject] = useState('')

  const [totalNotes, setTotalNotes] = useState(0)
  const [totalFiles, setTotalFiles] = useState(0)
  const [activities, setActivities] = useState([])
  const [overviewLoading, setOverviewLoading] = useState(false)

  const token = localStorage.getItem('token')

  const menuItems = [
    'Overview',
    'Projects',
    'History',
    'File Upload',
    'Analytics',
    'Share Project'
  ]

  const getProjectList = (data) => {
    if (Array.isArray(data)) return data
    if (Array.isArray(data.projects)) return data.projects
    if (Array.isArray(data.data)) return data.data
    if (Array.isArray(data.data?.projects)) return data.data.projects
    if (Array.isArray(data.myProjects)) return data.myProjects
    return []
  }

  const fetchProjects = async () => {
    try {
      const response = await fetch(`${API_URL}/api/projects`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load projects')
      }

      const projectList = getProjectList(data)
      setProjects(projectList)

      const savedShareLinks = {}

      projectList.forEach((project) => {
        if (project.shareId && project.isPublic) {
          savedShareLinks[project._id] =
            `${window.location.origin}/shared/${project.shareId}`
        }
      })

      setShareLinks((previous) => ({
        ...savedShareLinks,
        ...previous
      }))

      return projectList
    } catch (error) {
      setMessage(error.message)
      return []
    }
  }

  const fetchActivities = async () => {
    try {
      const response = await fetch(`${API_URL}/api/activities`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load history')
      }

      setActivities(
        Array.isArray(data) ? data : data.activities || []
      )
    } catch (error) {
      setMessage(error.message)
    }
  }

  const fetchOverviewData = async () => {
    setOverviewLoading(true)

    try {
      const headers = {
        Authorization: `Bearer ${token}`
      }

      const projectsResponse = await fetch(
        `${API_URL}/api/projects`,
        { headers }
      )

      const projectsData = await projectsResponse.json()

      if (!projectsResponse.ok) {
        throw new Error(projectsData.message || 'Unable to load projects')
      }

      const projectList = getProjectList(projectsData)
      setProjects(projectList)

      const savedShareLinks = {}

      projectList.forEach((project) => {
        if (project.shareId && project.isPublic) {
          savedShareLinks[project._id] =
            `${window.location.origin}/shared/${project.shareId}`
        }
      })

      setShareLinks((previous) => ({
        ...savedShareLinks,
        ...previous
      }))

      const projectDetails = await Promise.all(
        projectList.map(async (project) => {
          const [notesResponse, filesResponse] = await Promise.all([
            fetch(`${API_URL}/api/notes/${project._id}`, { headers }),
            fetch(`${API_URL}/api/files/${project._id}`, { headers })
          ])

          const notesData = await notesResponse.json()
          const filesData = await filesResponse.json()

          if (!notesResponse.ok) {
            throw new Error(notesData.message || 'Unable to load notes')
          }

          if (!filesResponse.ok) {
            throw new Error(filesData.message || 'Unable to load files')
          }

          return {
            notes: Array.isArray(notesData)
              ? notesData
              : notesData.notes || [],
            files: Array.isArray(filesData)
              ? filesData
              : filesData.files || []
          }
        })
      )

      setTotalNotes(
        projectDetails.reduce(
          (total, item) => total + item.notes.length,
          0
        )
      )

      setTotalFiles(
        projectDetails.reduce(
          (total, item) => total + item.files.length,
          0
        )
      )
    } catch (error) {
      setMessage(error.message)
    } finally {
      setOverviewLoading(false)
    }
  }

  useEffect(() => {
    if (activeSection === 'Overview') {
      fetchOverviewData()
    }

    if (
      activeSection === 'Projects' ||
      activeSection === 'Share Project'
    ) {
      fetchProjects()
    }

    if (activeSection === 'History') {
      fetchActivities()
    }
  }, [activeSection])

  const handleCreateProject = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const response = await fetch(`${API_URL}/api/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: projectName,
          description
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Project creation failed')
      }

      setMessage('Project created successfully!')
      setProjectName('')
      setDescription('')
      setShowForm(false)

      await fetchProjects()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleInviteMember = async (projectId) => {
    const email = memberEmails[projectId]

    if (!email || !email.trim()) {
      setMessage('Please enter member email.')
      return
    }

    try {
      const response = await fetch(
        `${API_URL}/api/projects/${projectId}/members`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            email: email.trim()
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to invite member')
      }

      setMessage('Team member added successfully!')

      setMemberEmails((previous) => ({
        ...previous,
        [projectId]: ''
      }))

      await fetchProjects()
    } catch (error) {
      setMessage(error.message)
    }
  }

  const handleDeleteProject = async (projectId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this project? This action cannot be undone.'
    )

    if (!confirmed) return

    setDeletingProject(projectId)
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/api/projects/${projectId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete project')
      }

      setProjects((previous) =>
        previous.filter((project) => project._id !== projectId)
      )

      if (selectedProject?._id === projectId) {
        setSelectedProject(null)
        setProjectWorkspaceTab('Notes')
        setActiveSection('Projects')
      }

      setMessage('Project deleted successfully!')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setDeletingProject('')
    }
  }

  const handleGenerateShareLink = async (projectId) => {
    setSharingProject(projectId)
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/api/share/${projectId}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to create share link')
      }

      const shareId = data.shareId

      if (!shareId) {
        throw new Error('Share ID was not returned by the server.')
      }

      const shareUrl = data.shareUrl
        ? new URL(data.shareUrl).pathname
          ? `${window.location.origin}${new URL(data.shareUrl).pathname}`
          : `${window.location.origin}/shared/${shareId}`
        : `${window.location.origin}/shared/${shareId}`

      setShareLinks((previous) => ({
        ...previous,
        [projectId]: shareUrl
      }))

      setMessage('Share link generated successfully!')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSharingProject('')
    }
  }

  const handleCopyShareLink = async (shareUrl) => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setMessage('Share link copied successfully!')
    } catch {
      setMessage('Unable to copy link. Please copy it manually.')
    }
  }

  const getActivityText = (action) => {
    const activityMessages = {
      note_created: 'created a note',
      note_updated: 'updated a note',
      file_uploaded: 'uploaded a file'
    }

    return activityMessages[action] || action
  }

  const renderOverview = () => (
    <section className="overview-page">
      <div className="overview-welcome">
        <h2>Your Developer Workspace</h2>
        <p>
          Manage projects, collaborate with your team and organize your work in one place.
        </p>
      </div>

      {message && <p className="ai-message">{message}</p>}

      {overviewLoading ? (
        <p>Loading dashboard data...</p>
      ) : (
        <div className="overview-stats">
          <div className="dashboard-card">
            <h3>Total Projects</h3>
            <h2>{projects.length}</h2>
            <p>Your collaborative projects</p>
          </div>

          <div className="dashboard-card">
            <h3>Total Notes</h3>
            <h2>{totalNotes}</h2>
            <p>Notes created in your projects</p>
          </div>

          <div className="dashboard-card">
            <h3>Uploaded Files</h3>
            <h2>{totalFiles}</h2>
            <p>Files shared in your projects</p>
          </div>
        </div>
      )}

      <div className="overview-modules-section">
        <h2>Quick Actions</h2>

        <div className="overview-modules-grid">
          <div>
            <h3>Create a Project</h3>
            <p>Start a new collaborative workspace.</p>
            <button onClick={() => {
              setActiveSection('Projects')
              setShowForm(true)
            }}>
              Create Project
            </button>
          </div>

          <div>
            <h3>Upload a File</h3>
            <p>Share project files with your team.</p>
            <button onClick={() => setActiveSection('File Upload')}>
              Upload File
            </button>
          </div>

          <div>
            <h3>View Analytics</h3>
            <p>Check your team's contributions.</p>
            <button onClick={() => setActiveSection('Analytics')}>
              View Analytics
            </button>
          </div>
        </div>
      </div>
    </section>
  )

  const renderProjects = () => (
    <section className="projects-page">
      <div className="projects-heading projects-header">
        <div>
          <h2>My Projects</h2>
          <p>Create projects and collaborate with your team.</p>
        </div>

        <button
          className="create-project-button"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : '+ Create Project'}
        </button>
      </div>

      {message && <p className="ai-message">{message}</p>}

      {showForm && (
        <form className="project-form" onSubmit={handleCreateProject}>
          <h3>Create New Project</h3>

          <input
            type="text"
            placeholder="Project Name"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            required
          />

          <textarea
            placeholder="Project Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Project'}
          </button>
        </form>
      )}

      {projects.length === 0 ? (
        <div className="section-placeholder">
          <h3>No Projects Yet</h3>
          <p>Create your first project to get started.</p>
        </div>
      ) : (
        <div className="dashboard-cards">
          {projects.map((project) => (
            <div className="dashboard-card project-card" key={project._id}>
              <div className="project-card-top">
                <h3>{project.name}</h3>

                <button
                  className="btn-delete"
                  onClick={() => handleDeleteProject(project._id)}
                  disabled={deletingProject === project._id}
                >
                  {deletingProject === project._id
                    ? 'Deleting...'
                    : 'Delete'}
                </button>
              </div>

              <p>{project.description}</p>

              <p>
                <strong>Owner:</strong>{' '}
                {project.owner?.name || 'Project Owner'}
              </p>

              <p>
                <strong>Members:</strong>{' '}
                {project.members?.length || 0}
              </p>

              <div className="project-member-form">
                <input
                  type="email"
                  placeholder="Member email"
                  value={memberEmails[project._id] || ''}
                  onChange={(e) =>
                    setMemberEmails((previous) => ({
                      ...previous,
                      [project._id]: e.target.value
                    }))
                  }
                />

                <button
                  type="button"
                  className="small-project-button"
                  onClick={() => handleInviteMember(project._id)}
                >
                  Add Member
                </button>

                <button
                  type="button"
                  className="small-project-button open-project-button"
                  onClick={() => {
                    setSelectedProject(project)
                    setProjectWorkspaceTab('Notes')
                    setActiveSection('Project Details')
                    setMessage('')
                  }}
                >
                  Open
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )

    const renderHistory = () => (
    <section className="overview-activity-section">
      <h2>Activity History</h2>

      {message && <p className="ai-message">{message}</p>}

      {activities.length === 0 ? (
        <p>No history found.</p>
      ) : (
        <div className="overview-activity-list">
          {activities.map((activity) => (
            <div className="overview-activity-item" key={activity._id}>
              <p>
                <strong>{activity.user?.name || 'A team member'}</strong>{' '}
                {getActivityText(activity.action)}
              </p>

              <p>
                Project: <strong>{activity.project?.name || 'Project'}</strong>
              </p>

              <small>
                {new Date(activity.createdAt).toLocaleString()}
              </small>

              {activity.description && (
                <p>{activity.description}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )

  const renderProjectDetails = () => (
    <section className="project-workspace">
      <button
        type="button"
        className="secondary-button workspace-back-button"
        onClick={() => {
          setActiveSection('Projects')
          setProjectWorkspaceTab('Notes')
          setMessage('')
        }}
      >
        ← Back to Projects
      </button>

      {selectedProject ? (
        <>
          <div className="project-workspace-header">
            <div className="workspace-title">
              <h2>{selectedProject.name}</h2>
              <p>
                {selectedProject.description || 'No description available'}
              </p>
            </div>

            <div className="project-meta">
              <div className="project-meta-item">
                <strong>Project Owner:</strong>
                <span>
                  {selectedProject.owner?.name || 'Project Owner'}
                </span>
              </div>

              <div className="project-meta-item">
                <strong>Team Members:</strong>
                <span>
                  {selectedProject.members?.length || 0}
                </span>
              </div>
            </div>
          </div>

          <div className="workspace-header">
            <h3>Workspace Tools</h3>
            <p className="project-workspace-intro">
              Select a feature to manage this project.
            </p>
          </div>

          <div className="project-workspace-tabs">
            <button
              type="button"
              className={`workspace-tab ${projectWorkspaceTab === 'Notes' ? 'active' : ''}`}
              onClick={() => setProjectWorkspaceTab('Notes')}
            >
              <span>📝</span>
              Notes
            </button>

            <button
              type="button"
              className={`workspace-tab ${projectWorkspaceTab === 'AI Assistant' ? 'active' : ''}`}
              onClick={() => setProjectWorkspaceTab('AI Assistant')}
            >
              <span>🤖</span>
              AI Assistant
            </button>

            <button
              type="button"
              className={`workspace-tab ${projectWorkspaceTab === 'File Upload' ? 'active' : ''}`}
              onClick={() => setProjectWorkspaceTab('File Upload')}
            >
              <span>📁</span>
              File Upload
            </button>
          </div>

          <div className="project-workspace-content">
            {projectWorkspaceTab === 'Notes' && (
              <Notes
                key={selectedProject._id}
                projectId={selectedProject._id}
              />
            )}

            {projectWorkspaceTab === 'AI Assistant' && (
              <AIAssistant
                key={selectedProject._id}
                project={selectedProject}
              />
            )}

            {projectWorkspaceTab === 'File Upload' && (
              <FileUpload
                key={selectedProject._id}
                projectId={selectedProject._id}
              />
            )}
          </div>
        </>
      ) : (
        <div className="section-placeholder">
          <h3>No Project Selected</h3>
          <p>Please go back and open a project.</p>
        </div>
      )}
    </section>
  )

  const renderShareProject = () => (
    <section className="share-page">
      <div className="projects-heading">
        <div>
          <h2>Share Your Projects</h2>
          <p>Generate a public link to share your projects.</p>
        </div>
      </div>

      {message && <p className="ai-message">{message}</p>}

      {projects.length === 0 ? (
        <p>No projects available. Create a project first.</p>
      ) : (
        <div className="dashboard-cards">
          {projects.map((project) => {
            const ownerId = typeof project.owner === 'object'
              ? project.owner?._id
              : project.owner

            const currentUserId = user?._id || user?.id

            const isOwner = ownerId && currentUserId &&
              ownerId.toString() === currentUserId.toString()

            return (
              <div className="dashboard-card" key={project._id}>
                <h3>{project.name}</h3>
                <p>{project.description}</p>

                {isOwner ? (
                  <button
                    onClick={() => handleGenerateShareLink(project._id)}
                    disabled={sharingProject === project._id}
                  >
                    {sharingProject === project._id
                      ? 'Generating...'
                      : 'Generate Share Link'}
                  </button>
                ) : (
                  <p>Only the project owner can generate a share link.</p>
                )}

                {shareLinks[project._id] && (
                  <div className="share-link-container">
                    <p className="share-link-title">Share Link</p>

                    <div className="share-link-row">
                      <a
                        href={shareLinks[project._id]}
                        target="_blank"
                        rel="noreferrer"
                        className="share-link-anchor"
                      >
                        {shareLinks[project._id]}
                      </a>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopyShareLink(shareLinks[project._id])
                        }
                      >
                        Copy Link
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <svg
              viewBox="0 0 24 24"
              width="25"
              height="25"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="8" r="3" />
              <circle cx="17" cy="9" r="2.5" />
              <path d="M3 19c0-3.3 2.7-5 6-5s6 1.7 6 5" />
              <path d="M16 14c2.8 0 5 1.5 5 4" />
            </svg>
          </span>

          <span className="brand-name">CollabSphere</span>
        </div>

        <p className="menu-heading">WORKSPACE</p>

        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <button
              key={item}
              className={activeSection === item ? 'active' : ''}
              onClick={() => {
                setActiveSection(item)
                setMessage('')
              }}
            >
              {item}
            </button>
          ))}
        </nav>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>CollabSphere</h1>
            <p>
              {activeSection === 'Project Details' && selectedProject
                ? `${selectedProject.name} · Project Workspace`
                : `${activeSection} · Welcome back, ${
                    user?.name
                      ?.toLowerCase()
                      .replace(/\b\w/g, (char) => char.toUpperCase()) || 'User'
                  }!`}
            </p>
          </div>

          <div className="header-right">
            <div className="user-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>

            <button
              className="header-logout-button"
              onClick={onLogout}
            >
              Logout
            </button>
          </div>
        </header>

        <div className="dashboard-content">
          {activeSection === 'Overview' && renderOverview()}
          {activeSection === 'Projects' && renderProjects()}
          {activeSection === 'History' && renderHistory()}
          {activeSection === 'Project Details' && renderProjectDetails()}
          {activeSection === 'File Upload' && <FileUpload />}
          {activeSection === 'Analytics' && <Analytics />}
          {activeSection === 'Share Project' && renderShareProject()}
        </div>
      </main>
    </div>
  )
}

export default Dashboard