
import { useState, useEffect } from 'react'
import AIAssistant from './AIAssistant'
import Notes from './Notes'
import FileUpload from './FileUpload'
import Analytics from './Analytics'

function Dashboard({ user, onLogout }) {
  const [activeSection, setActiveSection] = useState('Overview')
  const [projects, setProjects] = useState([])
  const [projectName, setProjectName] = useState('')
  const [description, setDescription] = useState('')
  const [memberEmails, setMemberEmails] = useState({})
  const [shareLinks, setShareLinks] = useState({})
  const [sharingProject, setSharingProject] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [showForm, setShowForm] = useState(false)

  const [totalNotes, setTotalNotes] = useState(0)
  const [totalFiles, setTotalFiles] = useState(0)
  const [activities, setActivities] = useState([])
  const [overviewLoading, setOverviewLoading] = useState(false)

  const token = localStorage.getItem('token')

  const menuItems = [
    'Overview',
    'Projects',
    'Notes',
    'AI Assistant',
    'File Upload',
    'Analytics',
    'Share Project'
  ]

  const fetchProjects = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/projects', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load projects')
      }

      const projectList = Array.isArray(data)
        ? data
        : data.projects || []

      setProjects(projectList)
      return projectList
    } catch (error) {
      setMessage(error.message)
      return []
    }
  }

  const fetchOverviewData = async () => {
    setOverviewLoading(true)

    try {
      const headers = {
        Authorization: `Bearer ${token}`
      }

      const projectsResponse = await fetch(
        'http://localhost:5000/api/projects',
        { headers }
      )

      const projectsData = await projectsResponse.json()

      if (!projectsResponse.ok) {
        throw new Error(projectsData.message || 'Unable to load projects')
      }

      const projectList = Array.isArray(projectsData)
        ? projectsData
        : projectsData.projects || []

      setProjects(projectList)

      const projectDetails = await Promise.all(
        projectList.map(async (project) => {
          const [notesResponse, filesResponse] = await Promise.all([
            fetch(`http://localhost:5000/api/notes/${project._id}`, { headers }),
            fetch(`http://localhost:5000/api/files/${project._id}`, { headers })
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
            notes: Array.isArray(notesData) ? notesData : notesData.notes || [],
            files: Array.isArray(filesData) ? filesData : filesData.files || []
          }
        })
      )

      setTotalNotes(
        projectDetails.reduce((total, item) => total + item.notes.length, 0)
      )

      setTotalFiles(
        projectDetails.reduce((total, item) => total + item.files.length, 0)
      )

      const activitiesResponse = await fetch(
        'http://localhost:5000/api/activities',
        { headers }
      )

      const activitiesData = await activitiesResponse.json()

      if (!activitiesResponse.ok) {
        throw new Error(activitiesData.message || 'Unable to load activities')
      }

      setActivities(activitiesData.activities || [])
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

    if (activeSection === 'Projects' || activeSection === 'Share Project') {
      fetchProjects()
    }
  }, [activeSection])

  const handleCreateProject = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const response = await fetch('http://localhost:5000/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: projectName, description })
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
        `http://localhost:5000/api/projects/${projectId}/members`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ email: email.trim() })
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

  const handleGenerateShareLink = async (projectId) => {
    setSharingProject(projectId)
    setMessage('')

    try {
      const response = await fetch(
        `http://localhost:5000/api/share/${projectId}`,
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

      const shareUrl = `${window.location.origin}/shared/${data.shareId}`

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
        <>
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

          <div className="overview-activity-section">
            <h2>Recent Activities</h2>

            {activities.length === 0 ? (
              <p>No recent activities found.</p>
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

                    {activity.description && <p>{activity.description}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      <div className="overview-modules-section">
        <h2>Workspace Modules</h2>

        <div className="overview-modules-grid">
          {[
            ['Projects', 'Manage your projects'],
            ['Notes', 'Create and organize notes'],
            ['AI Assistant', 'Get help with your code'],
            ['File Upload', 'Upload your project files'],
            ['Analytics', 'Track team contributions'],
            ['Share Project', 'Generate public project links']
          ].map(([title, text]) => (
            <div className="dashboard-card" key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
              <button onClick={() => setActiveSection(title)}>
                Open {title}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )

  const renderProjects = () => (
    <section className="projects-page">
      <div className="projects-heading">
        <div>
          <h2>My Projects</h2>
          <p>Create projects and collaborate with your team.</p>
        </div>

        <button onClick={() => setShowForm(!showForm)}>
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
            <div className="dashboard-card" key={project._id}>
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <p><strong>Owner:</strong> {project.owner?.name || 'Project Owner'}</p>
              <p><strong>Members:</strong> {project.members?.length || 0}</p>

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

                <button onClick={() => handleInviteMember(project._id)}>
                  Add Member
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )

  const renderShareProject = () => (
    <section className="share-page">
      <h2>Share Your Projects</h2>
      <p>Generate a public link to share your projects.</p>

      {message && <p className="ai-message">{message}</p>}

      {projects.length === 0 ? (
        <p>No projects available. Create a project first.</p>
      ) : (
        <div className="dashboard-cards">
          {projects.map((project) => {
            const ownerId =
              typeof project.owner === 'object'
                ? project.owner?._id
                : project.owner

            const currentUserId = user?._id || user?.id

            const isOwner =
              ownerId &&
              currentUserId &&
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
                    {sharingProject === project._id ? 'Generating...' : 'Generate Share Link'}
                  </button>
                ) : (
                  <p>Only the project owner can generate a share link.</p>
                )}

                {shareLinks[project._id] && (
                  <div className="share-link-container">
                    <p>Share Link:</p>
                    <input type="text" value={shareLinks[project._id]} readOnly />

                    <button
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(shareLinks[project._id])
                          setMessage('Share link copied!')
                        } catch {
                          setMessage('Unable to copy link. Please copy it manually.')
                        }
                      }}
                    >
                      Copy Link
                    </button>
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
        <h2 className="brand">CollabSphere</h2>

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
            <p>{activeSection} · Welcome back, {user?.name || 'Developer'}!</p>
          </div>

          <div className="header-right">
            <div className="user-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>

            <button className="header-logout-button" onClick={onLogout}>
              Logout
            </button>
          </div>
        </header>

        <div className="dashboard-content">
          {activeSection === 'Overview' && renderOverview()}
          {activeSection === 'Projects' && renderProjects()}
          {activeSection === 'Notes' && <Notes />}
          {activeSection === 'AI Assistant' && <AIAssistant />}
          {activeSection === 'File Upload' && <FileUpload />}
          {activeSection === 'Analytics' && <Analytics />}
          {activeSection === 'Share Project' && renderShareProject()}
        </div>
      </main>
    </div>
  )
}

export default Dashboard
