import React, { useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export default function AgentDashboard() {
  const [view, setView] = useState('main') // 'main', 'history'
  const [chatInput, setChatInput] = useState('')
  const [messages, setMessages] = useState([])
  const [processing, setProcessing] = useState(false)
  const [currentReport, setCurrentReport] = useState(null)
  const [reports, setReports] = useState([])
  const [selectedReportId, setSelectedReportId] = useState(null)

  useEffect(() => {
    loadReports()
  }, [])

  const loadReports = async () => {
    try {
      const resp = await fetch(`${API_URL}/reports`)
      const data = await resp.json()
      setReports(data.reports || [])
    } catch (err) {
      console.error('Failed to load reports:', err)
    }
  }

  const parseMessages = (text) => {
    const lines = text.trim().split('\n')
    const msgs = []
    
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed) continue
      
      // Try to parse as "role: content" format
      const match = trimmed.match(/^(user|assistant|system):\s*(.+)$/i)
      if (match) {
        msgs.push({
          role: match[1].toLowerCase(),
          content: match[2].trim()
        })
      } else if (msgs.length > 0) {
        // Append to last message
        msgs[msgs.length - 1].content += '\n' + trimmed
      } else {
        // First line without role prefix, assume user
        msgs.push({
          role: 'user',
          content: trimmed
        })
      }
    }
    
    return msgs
  }

  const handleProcess = async () => {
    if (!chatInput.trim() && messages.length === 0) {
      alert('Please paste chat conversation data')
      return
    }

    let parsedMessages = messages
    if (chatInput.trim() && messages.length === 0) {
      parsedMessages = parseMessages(chatInput)
      if (parsedMessages.length === 0) {
        alert('No valid messages found. Format: "role: content" per line')
        return
      }
      setMessages(parsedMessages)
    }

    setProcessing(true)

    try {
      const resp = await fetch(`${API_URL}/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: parsedMessages,
          metadata: {
            source: 'manual_upload',
            uploaded_at: new Date().toISOString()
          }
        })
      })

      const data = await resp.json()

      if (data.success) {
        setCurrentReport(data)
        setSelectedReportId(data.reportId)
        await loadReports()
        setProcessing(false)
      } else {
        throw new Error(data.error || 'Processing failed')
      }
    } catch (err) {
      console.error('Process error:', err)
      alert(`Error: ${err.message}`)
      setProcessing(false)
    }
  }

  const viewReport = async (reportId) => {
    try {
      const resp = await fetch(`${API_URL}/reports/${reportId}`)
      const data = await resp.json()
      
      if (data.success) {
        setCurrentReport({
          reportId: data.report.id,
          analysis: data.report.analysis,
          report: data.report.content,
          created_at: data.report.created_at
        })
        setMessages(data.report.messages || [])
        setSelectedReportId(reportId)
        setView('main')
      }
    } catch (err) {
      console.error('Failed to load report:', err)
      alert('Failed to load report')
    }
  }

  const deleteReport = async (reportId, e) => {
    e.stopPropagation()
    
    if (!confirm('Delete this report?')) return
    
    try {
      const resp = await fetch(`${API_URL}/reports/${reportId}`, {
        method: 'DELETE'
      })
      
      if (resp.ok) {
        await loadReports()
        if (currentReport && currentReport.reportId === reportId) {
          setCurrentReport(null)
          setMessages([])
          setSelectedReportId(null)
        }
      }
    } catch (err) {
      console.error('Failed to delete report:', err)
      alert('Failed to delete report')
    }
  }

  const clearCurrentConversation = () => {
    setMessages([])
    setChatInput('')
    setCurrentReport(null)
    setSelectedReportId(null)
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const text = event.target.result
        
        // Try to parse as JSON first (exported chat format)
        try {
          const json = JSON.parse(text)
          if (Array.isArray(json) && json[0]?.role && json[0]?.content) {
            setMessages(json)
            setChatInput(json.map(m => `${m.role}: ${m.content}`).join('\n'))
            return
          }
        } catch {}
        
        // Otherwise treat as plain text
        setChatInput(text)
      } catch (err) {
        alert('Failed to read file')
      }
    }
    reader.readAsText(file)
  }

  const exportMessages = () => {
    const dataStr = JSON.stringify(messages, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `conversation_${Date.now()}.json`
    link.click()
  }

  return (
    <div className="agent-app">
      <header className="agent-header">
        <div className="header-left">
          <h1>🤖 AiDam Agent</h1>
          <span className="subtitle">대화 분석 및 보고서 생성</span>
        </div>
        <div className="header-right">
          <nav className="nav-tabs">
            <button 
              className={view === 'main' ? 'active' : ''} 
              onClick={() => setView('main')}
            >
              💬 분석
            </button>
            <button 
              className={view === 'history' ? 'active' : ''} 
              onClick={() => setView('history')}
            >
              📚 히스토리 ({reports.length})
            </button>
          </nav>
        </div>
      </header>

      <main className="agent-main">
        {view === 'main' && (
          <div className="split-view">
            {/* 좌측: 대화 입력 및 표시 */}
            <div className="left-panel">
              <div className="panel-header">
                <h2>💬 고객 상담 대화록</h2>
                <div className="panel-actions">
                  <label className="file-upload-btn">
                    📁 파일 업로드
                    <input type="file" accept=".txt,.json" onChange={handleFileUpload} hidden />
                  </label>
                  {messages.length > 0 && (
                    <>
                      <button onClick={exportMessages} className="icon-btn" title="Export">
                        💾
                      </button>
                      <button onClick={clearCurrentConversation} className="icon-btn" title="Clear">
                        🗑️
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="conversation-input">
                <textarea
                  className="chat-input"
                  placeholder="대화 내용을 입력하세요:&#10;&#10;user: 안녕하세요, 제품 문의드립니다.&#10;assistant: 네, 무엇을 도와드릴까요?&#10;user: 배송은 얼마나 걸리나요?&#10;assistant: 보통 2-3일 정도 소요됩니다.&#10;&#10;또는 파일을 업로드하세요."
                  value={chatInput}
                  onChange={(e) => {
                    setChatInput(e.target.value)
                    if (e.target.value.trim()) {
                      setMessages(parseMessages(e.target.value))
                    }
                  }}
                  rows={10}
                />
              </div>

              {messages.length > 0 && (
                <div className="conversation-display">
                  <div className="conversation-header">
                    <strong>대화 내역 ({messages.length}개 메시지)</strong>
                  </div>
                  <div className="messages-list">
                    {messages.map((msg, idx) => (
                      <div key={idx} className={`message-item ${msg.role}`}>
                        <div className="message-role">
                          {msg.role === 'user' ? '👤 고객' : '🎧 상담사'}
                        </div>
                        <div className="message-content">{msg.content}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="analyze-section">
                <button 
                  className="analyze-btn" 
                  onClick={handleProcess}
                  disabled={processing || messages.length === 0}
                >
                  {processing ? (
                    <>
                      <span className="spinner-small"></span>
                      분석 중...
                    </>
                  ) : (
                    <>
                      🔍 대화 분석 및 보고서 생성
                    </>
                  )}
                </button>
                {messages.length === 0 && (
                  <p className="help-text-small">
                    대화 내용을 입력하거나 파일을 업로드해주세요.
                  </p>
                )}
              </div>
            </div>

            {/* 우측: 분석 결과 및 보고서 */}
            <div className="right-panel">
              <div className="panel-header">
                <h2>📊 분석 결과 및 보고서</h2>
              </div>

              {!currentReport ? (
                <div className="empty-report">
                  <div className="empty-icon">📋</div>
                  <p>대화를 분석하면 결과가 여기에 표시됩니다.</p>
                  <p className="empty-help">
                    좌측에 대화 내용을 입력하고<br/>
                    "대화 분석 및 보고서 생성" 버튼을 클릭하세요.
                  </p>
                </div>
              ) : (
                <div className="report-content">
                  {/* 분석 요약 카드 */}
                  <div className="summary-cards">
                    <div className="summary-card">
                      <div className="card-label">전체 요약</div>
                      <div className="card-value">{currentReport.analysis?.summary}</div>
                    </div>
                    
                    <div className="summary-card">
                      <div className="card-label">감정 분석</div>
                      <div className="card-value">
                        <span className={`sentiment-badge ${currentReport.analysis?.sentiment}`}>
                          {currentReport.analysis?.sentiment === 'positive' ? '😊 긍정적' :
                           currentReport.analysis?.sentiment === 'negative' ? '😞 부정적' :
                           currentReport.analysis?.sentiment === 'mixed' ? '😐 복합적' : '😶 중립적'}
                        </span>
                      </div>
                    </div>

                    <div className="summary-card">
                      <div className="card-label">주요 주제</div>
                      <div className="card-value">
                        <div className="topic-tags">
                          {currentReport.analysis?.main_topics?.map((topic, i) => (
                            <span key={i} className="topic-tag">{topic}</span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="summary-card">
                      <div className="card-label">통계</div>
                      <div className="card-value stats-grid">
                        <div className="stat-item">
                          <span className="stat-label">전체</span>
                          <span className="stat-number">{currentReport.analysis?.statistics?.total_messages}</span>
                        </div>
                        <div className="stat-item">
                          <span className="stat-label">고객</span>
                          <span className="stat-number">{currentReport.analysis?.statistics?.user_messages}</span>
                        </div>
                        <div className="stat-item">
                          <span className="stat-label">상담사</span>
                          <span className="stat-number">{currentReport.analysis?.statistics?.assistant_messages}</span>
                        </div>
                        <div className="stat-item">
                          <span className="stat-label">평균 길이</span>
                          <span className="stat-number">{currentReport.analysis?.statistics?.average_message_length}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 상세 보고서 */}
                  <div className="detailed-report">
                    <h3>📝 상세 보고서</h3>
                    <div className="markdown-content">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {currentReport.report}
                      </ReactMarkdown>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'history' && (
          <div className="history-view">
            <div className="history-header">
              <h2>📚 보고서 히스토리</h2>
              <button onClick={() => setView('main')} className="secondary-btn">
                ← 돌아가기
              </button>
            </div>
            
            {reports.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <p>아직 생성된 보고서가 없습니다.</p>
                <button onClick={() => setView('main')} className="primary-btn">
                  첫 보고서 생성하기
                </button>
              </div>
            ) : (
              <div className="reports-grid">
                {reports.map(report => (
                  <div 
                    key={report.id} 
                    className={`report-card ${selectedReportId === report.id ? 'selected' : ''}`}
                    onClick={() => viewReport(report.id)}
                  >
                    <div className="report-card-header">
                      <h3>{report.summary.substring(0, 60)}...</h3>
                      <button 
                        className="delete-btn"
                        onClick={(e) => deleteReport(report.id, e)}
                        title="삭제"
                      >
                        🗑️
                      </button>
                    </div>
                    <div className="report-card-body">
                      <div className="report-topics">
                        {report.topics?.slice(0, 3).map((topic, i) => (
                          <span key={i} className="topic-tag">{topic}</span>
                        ))}
                      </div>
                      <div className="report-date">
                        {new Date(report.created_at).toLocaleString('ko-KR')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
