import React, { useState, useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const SESSIONS_KEY = 'aidam_sessions'
const CURRENT_SESSION_KEY = 'aidam_current_session'

export default function App() {
  const [sessions, setSessions] = useState([])
  const [currentSessionId, setCurrentSessionId] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [streaming, setStreaming] = useState(false)
  const [showSidebar, setShowSidebar] = useState(false)
  const [modelInfo, setModelInfo] = useState(null)
  const [availableModels, setAvailableModels] = useState([])
  const [selectedModel, setSelectedModel] = useState(null)
  const messagesEndRef = useRef(null)

  // Load sessions and current session on mount
  useEffect(() => {
    const savedSessions = localStorage.getItem(SESSIONS_KEY)
    const savedCurrentId = localStorage.getItem(CURRENT_SESSION_KEY)
    
    if (savedSessions) {
      try {
        const parsed = JSON.parse(savedSessions)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSessions(parsed)
          const targetId = savedCurrentId || parsed[0].id
          setCurrentSessionId(targetId)
          const targetSession = parsed.find(s => s.id === targetId)
          if (targetSession) setMessages(targetSession.messages || [])
        } else {
          createNewSession()
        }
      } catch (e) {
        console.warn('Failed to load sessions', e)
        createNewSession()
      }
    } else {
      createNewSession()
    }

    // Fetch model info from backend
    fetch(`${API_URL}/health`)
      .then(res => res.json())
      .then(data => {
        setModelInfo(data)
        setSelectedModel(data.model)
      })
      .catch(err => console.warn('Failed to fetch model info', err))

    // Fetch available models
    fetch(`${API_URL}/models`)
      .then(res => res.json())
      .then(data => {
        if (data.models && data.models.length > 0) {
          setAvailableModels(data.models)
        }
      })
      .catch(err => console.warn('Failed to fetch models', err))
  }, [])

  // Save sessions to localStorage when they change
  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions))
    }
  }, [sessions])

  // Save current session ID
  useEffect(() => {
    if (currentSessionId) {
      localStorage.setItem(CURRENT_SESSION_KEY, currentSessionId)
    }
  }, [currentSessionId])

  // Update current session messages when messages change
  useEffect(() => {
    if (currentSessionId && messages.length >= 0) {
      setSessions(prev => prev.map(s => 
        s.id === currentSessionId 
          ? { ...s, messages, updatedAt: Date.now() }
          : s
      ))
    }
  }, [messages, currentSessionId])

  const createNewSession = () => {
    const newSession = {
      id: `session_${Date.now()}`,
      title: 'New Chat',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    setSessions(prev => [newSession, ...prev])
    setCurrentSessionId(newSession.id)
    setMessages([])
  }

  const switchSession = (sessionId) => {
    const session = sessions.find(s => s.id === sessionId)
    if (session) {
      setCurrentSessionId(sessionId)
      setMessages(session.messages || [])
      setShowSidebar(false)
    }
  }

  const deleteSession = (sessionId) => {
    if (!confirm('Delete this conversation?')) return
    
    setSessions(prev => {
      const filtered = prev.filter(s => s.id !== sessionId)
      if (filtered.length === 0) {
        const newSession = {
          id: `session_${Date.now()}`,
          title: 'New Chat',
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now()
        }
        setCurrentSessionId(newSession.id)
        setMessages([])
        return [newSession]
      }
      if (sessionId === currentSessionId) {
        setCurrentSessionId(filtered[0].id)
        setMessages(filtered[0].messages || [])
      }
      return filtered
    })
  }

  const renameSession = (sessionId, newTitle) => {
    setSessions(prev => prev.map(s => 
      s.id === sessionId ? { ...s, title: newTitle } : s
    ))
  }

  // Auto-generate title from first user message
  useEffect(() => {
    if (messages.length === 1 && messages[0].role === 'user') {
      const title = messages[0].content.slice(0, 30) + (messages[0].content.length > 30 ? '...' : '')
      renameSession(currentSessionId, title)
    }
  }, [messages])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async (useStreaming = true) => {
    const text = input.trim()
    if (!text || loading) return
    const userMsg = { role: 'user', content: text }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    // Prepare assistant message slot for streaming
    const assistantIdx = messages.length + 1
    setMessages(prev => [...prev, { role: 'assistant', content: '', streaming: true }])

    if (useStreaming) {
      setStreaming(true)
      try {
        const resp = await fetch(`${API_URL}/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })),
            stream: true,
            temperature: 0.7,
            max_tokens: 2048,
            model: selectedModel
          })
        })

        if (!resp.ok) throw new Error(`HTTP ${resp.status}`)

        const reader = resp.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() || ''

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6)
              if (data === '[DONE]') break
              try {
                const parsed = JSON.parse(data)
                if (parsed.content) {
                  setMessages(prev => {
                    const updated = [...prev]
                    if (updated[assistantIdx]) {
                      updated[assistantIdx].content += parsed.content
                    }
                    return updated
                  })
                }
              } catch (e) {
                // skip
              }
            }
          }
        }

        setMessages(prev => {
          const updated = [...prev]
          if (updated[assistantIdx]) delete updated[assistantIdx].streaming
          return updated
        })
      } catch (err) {
        console.error(err)
        setMessages(prev => {
          const updated = [...prev]
          if (updated[assistantIdx]) {
            updated[assistantIdx].content = 'Error: ' + String(err)
            delete updated[assistantIdx].streaming
          }
          return updated
        })
      } finally {
        setLoading(false)
        setStreaming(false)
      }
    } else {
      // Non-streaming fallback
      try {
        const resp = await fetch(`${API_URL}/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })),
            stream: false,
            model: selectedModel
          })
        })
        const data = await resp.json()
        setMessages(prev => {
          const updated = [...prev]
          if (updated[assistantIdx]) {
            updated[assistantIdx].content = data.reply || 'No reply'
            delete updated[assistantIdx].streaming
          }
          return updated
        })
      } catch (err) {
        console.error(err)
        setMessages(prev => {
          const updated = [...prev]
          if (updated[assistantIdx]) {
            updated[assistantIdx].content = 'Error: ' + String(err)
            delete updated[assistantIdx].streaming
          }
          return updated
        })
      } finally {
        setLoading(false)
      }
    }
  }

  const clearHistory = () => {
    if (confirm('Delete current conversation?')) {
      deleteSession(currentSessionId)
    }
  }

  return (
    <div className="app">
      <div className={`sidebar ${showSidebar ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h3>Sessions</h3>
          <button className="new-chat-btn" onClick={createNewSession} title="New Chat">➕</button>
        </div>
        <ul className="session-list">
          {sessions.map(session => (
            <li 
              key={session.id} 
              className={`session-item ${session.id === currentSessionId ? 'active' : ''}`}
            >
              <div className="session-info" onClick={() => switchSession(session.id)}>
                <div className="session-title">{session.title}</div>
                <div className="session-meta">
                  {session.messages.length} messages · {new Date(session.updatedAt).toLocaleDateString()}
                </div>
              </div>
              <button 
                className="delete-session-btn" 
                onClick={(e) => { e.stopPropagation(); deleteSession(session.id) }}
                title="Delete"
              >
                🗑️
              </button>
            </li>
          ))}
        </ul>
      </div>
      
      <div className="main-content">
        <header className="header">
          <button className="menu-btn" onClick={() => setShowSidebar(!showSidebar)} title="Sessions">☰</button>
          <div className="header-center">
            <span className="app-title">AiDam Chat</span>
            {availableModels.length > 0 && (
              <select 
                className="model-selector" 
                value={selectedModel || ''} 
                onChange={(e) => setSelectedModel(e.target.value)}
                title="Select Model"
              >
                {availableModels.map(model => (
                  <option key={model.id} value={model.id}>
                    {model.name}
                  </option>
                ))}
              </select>
            )}
            {modelInfo && !availableModels.length && (
              <span className="model-badge" title={`Provider: ${modelInfo.provider}\nHost: ${modelInfo.host || 'N/A'}`}>
                {modelInfo.model || 'Unknown Model'}
              </span>
            )}
          </div>
          <button className="clear-btn" onClick={clearHistory} title="Delete current chat">🗑️</button>
        </header>
        <main className="chat">
          <ul className="messages">
            {messages.map((m, idx) => (
              <li key={idx} className={`message ${m.role} ${m.streaming ? 'streaming' : ''}`}>
                <div className="role">{m.role}</div>
                <div className="content">
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm]}
                    components={{
                      code({node, inline, className, children, ...props}) {
                        return inline ? (
                          <code className="inline-code" {...props}>{children}</code>
                        ) : (
                          <pre className="code-block">
                            <code className={className} {...props}>{children}</code>
                          </pre>
                        )
                      },
                      a({node, children, ...props}) {
                        return <a {...props} target="_blank" rel="noopener noreferrer">{children}</a>
                      }
                    }}
                  >
                    {m.content || '...'}
                  </ReactMarkdown>
                </div>
              </li>
            ))}
            <div ref={messagesEndRef} />
          </ul>
        </main>
        <footer className="composer">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Type a message..."
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
            disabled={loading}
          />
          <button onClick={() => send()} disabled={loading}>
            {streaming ? '⏸' : (loading ? '...' : 'Send')}
          </button>
        </footer>
      </div>
    </div>
  )
}
