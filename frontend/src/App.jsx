import React, { useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export default function App() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const send = async () => {
    const text = input.trim()
    if (!text) return
    const userMsg = { role: 'user', content: text }
    setMessages(prev => [...prev, { ...userMsg }])
    setInput('')
    setLoading(true)

    try {
      const resp = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages.map(m => ({role: m.role, content: m.content})), userMsg] })
      })
      const data = await resp.json()
      const assistant = { role: 'assistant', content: data.reply || 'No reply' }
      setMessages(prev => [...prev, assistant])
    } catch (err) {
      console.error(err)
      setMessages(prev => [...prev, { role: 'assistant', content: 'Error: ' + String(err) }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="header">AiDam Chat</header>
      <main className="chat">
        <ul className="messages">
          {messages.map((m, idx) => (
            <li key={idx} className={`message ${m.role}`}>
              <div className="role">{m.role}</div>
              <div className="content">{m.content}</div>
            </li>
          ))}
        </ul>
      </main>
      <footer className="composer">
        <input value={input} onChange={e => setInput(e.target.value)} placeholder="Type a message..." onKeyDown={e => { if (e.key === 'Enter') send() }} />
        <button onClick={send} disabled={loading}>{loading ? '...' : 'Send'}</button>
      </footer>
    </div>
  )
}
