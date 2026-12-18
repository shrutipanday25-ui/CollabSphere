
import { useEffect, useState } from 'react'

function FileUpload() {
  const [projects, setProjects] = useState([])
  const [selectedProject, setSelectedProject] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const token = localStorage.getItem('token')

  useEffect(() => {
    fetchProjects()
  }, [])

  useEffect(() => {
    if (selectedProject) {
      fetchFiles()
    } else {
      setFiles([])
    }
  }, [selectedProject])

  const fetchProjects = async () => {
    try {
      const response = await fetch(
        'http://localhost:5000/api/projects',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load projects')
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

  const fetchFiles = async () => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/files/${selectedProject}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch files')
      }

      setFiles(data.files || [])
    } catch (error) {
      setMessage(error.message)
    }
  }

  const handleUpload = async (e) => {
    e.preventDefault()

    if (!selectedFile) {
      setMessage('Please select a file first.')
      return
    }

    if (!selectedProject) {
      setMessage('Please select a project.')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)

      const response = await fetch(
        `http://localhost:5000/api/files/${selectedProject}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'File upload failed')
      }

      setMessage('File uploaded successfully!')
      setSelectedFile(null)
      e.target.reset()

      await fetchFiles()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const formatSize = (bytes) => {
    if (!bytes) return '0 KB'
    return `${(bytes / 1024).toFixed(2)} KB`
  }

  return (
    <section className="file-page">

      <div className="file-heading">
        <h2>Project File Upload</h2>
        <p>Upload and manage your project files.</p>
      </div>

      {message && (
        <p className="file-message">{message}</p>
      )}

      <div className="file-project-selector">
        <label htmlFor="file-project">Select Project</label>

        <select
          id="file-project"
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
        <div className="file-content">

          <form
            className="file-upload-form"
            onSubmit={handleUpload}
          >
            <h3>Upload New File</h3>

            <div className="file-input-wrapper">
              <label htmlFor="project-file">
                Choose a file
              </label>

              <input
                id="project-file"
                type="file"
                onChange={(e) =>
                  setSelectedFile(e.target.files[0] || null)
                }
                required
              />
            </div>

            {selectedFile && (
              <p className="selected-file">
                Selected: {selectedFile.name}
              </p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? 'Uploading...' : 'Upload File'}
            </button>
          </form>

          <div className="uploaded-files-section">
            <h3>Uploaded Files ({files.length})</h3>

            {files.length === 0 ? (
              <p className="empty-files">
                No files uploaded yet.
              </p>
            ) : (
              <div className="uploaded-files-list">
                {files.map((file) => (
                  <div className="uploaded-file-card" key={file._id}>

                    <div className="uploaded-file-info">
                      <h4>{file.originalName}</h4>

                      <p>Type: {file.fileType}</p>
                      <p>Size: {formatSize(file.fileSize)}</p>
                      <p>
                        Uploaded by: {file.uploadedBy?.name || 'User'}
                      </p>
                    </div>

                    <div className="file-actions">
                      <a
                        href={`http://localhost:5000${file.fileUrl}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View / Download
                      </a>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

    </section>
  )
}

export default FileUpload
