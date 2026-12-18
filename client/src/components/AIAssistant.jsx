
import { useState } from 'react'
import API_URL from '../api'

function cleanAIOutput(text) {
  if (!text) return ''

  let cleaned = text

  // Remove HTML tags
  cleaned = cleaned.replace(/<\/?[^>]+>/g, '')

  // Remove markdown code fences
  cleaned = cleaned.replace(/```[\w-]*\s*/g, '')
  cleaned = cleaned.replace(/```/g, '')

  // Remove markdown images and links
  cleaned = cleaned.replace(/!\[[^\]]*\]\([^)]*\)/g, '')
  cleaned = cleaned.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')

  // Remove markdown formatting
  cleaned = cleaned.replace(/^#{1,6}\s*/gm, '')
  cleaned = cleaned.replace(/\*\*(.*?)\*\*/g, '$1')
  cleaned = cleaned.replace(/\*(.*?)\*/g, '$1')
  cleaned = cleaned.replace(/__(.*?)__/g, '$1')
  cleaned = cleaned.replace(/`([^`]+)`/g, '$1')

  // Remove decorative lines and emojis
  cleaned = cleaned.replace(/^\s*[-*_]{3,}\s*$/gm, '')
  cleaned = cleaned.replace(
    /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu,
    ''
  )

  // Add new lines before section headings
  const headings = [
    'Description',
    'Features',
    'Technologies Used',
    'Project Modules',
    'Installation',
    'Usage'
  ]

  headings.forEach((heading) => {
    const regex = new RegExp(`\\s*${heading}\\s*`, 'gi')
    cleaned = cleaned.replace(regex, `\n\n${heading}\n`)
  })

  // Add new lines before module headings
  const moduleNames = [
    'Authentication Module:',
    'Project Management Module:',
    'Notes Management Module:',
    'AI Assistant Module:',
    'File Management Module:',
    'Project Analytics Module:',
    'Sharing Module:',
    'Dashboard Module:'
  ]

  moduleNames.forEach((name) => {
    cleaned = cleaned.replace(
      new RegExp(`\\s*${name}`, 'gi'),
      `\n\n${name}`
    )
  })

  // Format bullet points
  cleaned = cleaned.replace(/\s*•\s*/g, '\n• ')

  // Clean extra spaces and blank lines
  cleaned = cleaned.replace(/[ \t]+/g, ' ')
  cleaned = cleaned.replace(/\n[ \t]+/g, '\n')
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n')

  return cleaned.trim()
}

function AIAssistant() {
  const [activeTab, setActiveTab] = useState('explain')
  const [input, setInput] = useState('')
  const [projectName, setProjectName] = useState('')
  const [description, setDescription] = useState('')
  const [technologies, setTechnologies] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleGenerate = async (e) => {
    e.preventDefault()

    setLoading(true)
    setResult('')
    setMessage('')

    let endpoint = ''
    let body = {}

    if (activeTab === 'explain') {
      endpoint = '/explain'
      body = { code: input }
    } else if (activeTab === 'docs') {
      endpoint = '/docs'
      body = { content: input }
    } else {
      endpoint = '/readme'
      body = {
        projectName,
        description,
        technologies
      }
    }

    try {
      const response = await fetch(
        `${API_URL}/api/gemini${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(body)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.error || data.message || 'Something went wrong.'
        )
      }

      const generatedResult =
        data.explanation || data.documentation || data.readme

      setResult(cleanAIOutput(generatedResult))
      setMessage(data.message || 'Success!')

    } catch (error) {
      console.error('AI Assistant Error:', error)
      setMessage(error.message || 'Unable to connect to AI Assistant.')

    } finally {
      setLoading(false)
    }
  }

  const changeTab = (tab) => {
    setActiveTab(tab)
    setInput('')
    setProjectName('')
    setDescription('')
    setTechnologies('')
    setResult('')
    setMessage('')
  }

  return (
    <div className="ai-assistant">

      <div className="ai-heading">
        <h2>AI Assistant</h2>
        <p>Your smart helper for code and documentation.</p>
      </div>

      <div className="ai-tabs">
        <button
          type="button"
          className={activeTab === 'explain' ? 'active' : ''}
          onClick={() => changeTab('explain')}
        >
          Explain Code
        </button>

        <button
          type="button"
          className={activeTab === 'docs' ? 'active' : ''}
          onClick={() => changeTab('docs')}
        >
          Generate Docs
        </button>

        <button
          type="button"
          className={activeTab === 'readme' ? 'active' : ''}
          onClick={() => changeTab('readme')}
        >
          Generate README
        </button>
      </div>

      <form className="ai-form" onSubmit={handleGenerate}>

        {activeTab === 'readme' ? (
          <>
            <input
              type="text"
              placeholder="Project name"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              required
            />

            <textarea
              placeholder="Describe your project..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />

            <input
              type="text"
              placeholder="Technologies (React, Node.js, MongoDB)"
              value={technologies}
              onChange={(e) => setTechnologies(e.target.value)}
            />
          </>
        ) : (
          <textarea
            placeholder={
              activeTab === 'explain'
                ? 'Paste your code here...'
                : 'Paste your content here...'
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            required
          />
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Generating...' : 'Generate with AI'}
        </button>

      </form>

      {message && (
        <p className="ai-message">{message}</p>
      )}

      {result && (
        <div className="ai-result">
          <h3>AI Response</h3>

          <pre
            style={{
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere'
            }}
          >
            {result}
          </pre>
        </div>
      )}

    </div>
  )
}

export default AIAssistant
