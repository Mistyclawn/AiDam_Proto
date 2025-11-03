import React, { useState, useEffect, useRef } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const STORAGE_KEY = 'aidam_chat_history'

export default function App() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [streaming, setStreaming] = useState(false)
  const messagesEndRef = useRef(null)

  // Load conversation from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setMessages(parsed)
      } catch (e) {
        console.warn('Failed to load chat history', e)
      }
    }
  }, [])

  // Save conversation to localStorage when messages change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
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
            max_tokens: 512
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
            stream: false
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
    if (confirm('Clear conversation history?')) {
      setMessages([])
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  return (
    <div className="app">
      <header className="header">
        <span>AiDam Chat (Ollama)</span>
        <button className="clear-btn" onClick={clearHistory} title="Clear history">🗑️</button>
      </header>
      <main className="chat">
        <ul className="messages">
          {messages.map((m, idx) => (
            <li key={idx} className={`message ${m.role} ${m.streaming ? 'streaming' : ''}`}>
              <div className="role">{m.role}</div>
              <div className="content">{m.content || '...'}</div>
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
  )
}
