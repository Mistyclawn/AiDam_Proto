import React, { useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export default function AgentDashboard() {
  const [view, setView] = useState('main') // 'main', 'history'
  const [messages, setMessages] = useState([])
  const [processing, setProcessing] = useState(false)
  const [currentReport, setCurrentReport] = useState(null)
  const [reports, setReports] = useState([])
  const [selectedReportId, setSelectedReportId] = useState(null)
  const [autoAnalyze, setAutoAnalyze] = useState(true)

  useEffect(() => {
    loadReports()
    // 자동으로 최신 보고서 로드
    if (reports.length > 0 && !selectedReportId) {
      viewReport(reports[0].id)
    }
  }, [])

  // 메시지 변경 시 자동 분석
  useEffect(() => {
    if (autoAnalyze && messages.length > 0 && !processing && !currentReport) {
      const timer = setTimeout(() => {
        handleProcess()
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [messages, autoAnalyze])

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

  const loadSampleConversation = async () => {
    try {
      const resp = await fetch('/sample-conversations/conversation-delivery.json')
      const data = await resp.json()
      setMessages(data)
    } catch (err) {
      console.error('Failed to load sample:', err)
    }
  }

  const handleProcess = async () => {
    if (messages.length === 0) {
      return
    }

    setProcessing(true)

    try {
      const resp = await fetch(`${API_URL}/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messages,
          metadata: {
            source: 'auto_analysis',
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
    setCurrentReport(null)
    setSelectedReportId(null)
  }

  const addMessage = (role, content) => {
    setMessages(prev => [...prev, { role, content }])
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
            return
          }
        } catch {}
        
        // Otherwise treat as plain text
        const parsed = parseMessages(text)
        if (parsed.length > 0) {
          setMessages(parsed)
        }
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
          <h1>💼 AiDam Agent</h1>
          <span className="subtitle">고객 상담 분석 시스템</span>
        </div>
        <div className="header-center">
          {messages.length > 0 && (
            <span className="message-count">
              총 {messages.length}개 메시지 (고객 {messages.filter(m => m.role === 'user').length} / 상담사 {messages.filter(m => m.role === 'assistant').length})
            </span>
          )}
        </div>
        <div className="header-right">
          <button onClick={loadSampleConversation} className="header-btn">
            📝 샘플 로드
          </button>
          <label className="header-btn file-upload-label">
            📁 파일 업로드
            <input type="file" accept=".txt,.json" onChange={handleFileUpload} hidden />
          </label>
          <button 
            className={`header-btn ${view === 'history' ? 'active' : ''}`}
            onClick={() => setView(view === 'history' ? 'main' : 'history')}
          >
            📚 히스토리 ({reports.length})
          </button>
        </div>
      </header>

      <main className="agent-main">
        {view === 'main' && (
          <div className="split-view">
            {/* 좌측: 채팅 UI */}
            <div className="left-panel chat-panel">
              <div className="panel-header">
                <h2>💬 고객 상담 대화</h2>
                <div className="panel-actions">
                  {messages.length > 0 && (
                    <>
                      <button onClick={exportMessages} className="icon-btn" title="내보내기">
                        💾
                      </button>
                      <button onClick={clearCurrentConversation} className="icon-btn" title="초기화">
                        🔄
                      </button>
                    </>
                  )}
                </div>
              </div>

              {messages.length === 0 ? (
                <div className="empty-chat">
                  <div className="empty-icon">💬</div>
                  <p>상담 대화가 표시됩니다</p>
                  <div className="empty-actions">
                    <button onClick={loadSampleConversation} className="sample-btn">
                      📝 샘플 대화 불러오기
                    </button>
                    <label className="sample-btn">
                      📁 파일에서 불러오기
                      <input type="file" accept=".txt,.json" onChange={handleFileUpload} hidden />
                    </label>
                  </div>
                </div>
              ) : (
                <>
                  <div className="chat-messages">
                    {messages.map((msg, idx) => (
                      <div key={idx} className={`chat-message ${msg.role}`}>
                        <div className="message-avatar">
                          {msg.role === 'user' ? '👤' : '🎧'}
                        </div>
                        <div className="message-bubble">
                          <div className="message-author">
                            {msg.role === 'user' ? '고객' : '상담사'}
                          </div>
                          <div className="message-text">{msg.content}</div>
                          <div className="message-time">
                            {new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {processing && (
                    <div className="analysis-indicator">
                      <span className="spinner-small"></span>
                      <span>AI가 대화를 분석하고 있습니다...</span>
                    </div>
                  )}
                </>
              )}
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
