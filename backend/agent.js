require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use((req, res, next) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  next();
});

const LOCAL_LLM_PROVIDER = process.env.LOCAL_LLM_PROVIDER || 'ollama';
const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'gpt-oss-uncensored:20b';
const PORT = process.env.PORT || 3000;

// Reports storage directory
const REPORTS_DIR = path.join(__dirname, 'reports');
if (!fs.existsSync(REPORTS_DIR)) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
}

// Health check
app.get('/health', (req, res) => {
  res.json({
    ok: true,
    mode: 'agent',
    provider: LOCAL_LLM_PROVIDER,
    model: OLLAMA_MODEL,
    host: OLLAMA_HOST
  });
});

// Get available models
app.get('/models', async (req, res) => {
  try {
    if (LOCAL_LLM_PROVIDER === 'ollama') {
      const resp = await fetch(`${OLLAMA_HOST.replace(/\/$/, '')}/api/tags`);
      if (!resp.ok) throw new Error(`Ollama error ${resp.status}`);
      const data = await resp.json();
      
      const models = (data.models || []).map(m => ({
        id: m.name,
        name: m.name,
        size: m.size,
        modified: m.modified_at
      }));
      
      res.json({ models });
    } else {
      res.json({ models: [] });
    }
  } catch (err) {
    console.error('Error fetching models:', err);
    res.status(500).json({ error: 'Failed to fetch models' });
  }
});

// Analyze chat conversation
app.post('/analyze', async (req, res) => {
  try {
    const { messages, metadata } = req.body;
    
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    // Format conversation for analysis
    const conversationText = messages.map((m, idx) => {
      return `[${idx + 1}] ${m.role.toUpperCase()}: ${m.content}`;
    }).join('\n\n');

    // Create analysis prompt
    const analysisPrompt = `Analyze the following conversation and provide a detailed analysis in JSON format.

Conversation:
${conversationText}

Provide analysis in this exact JSON structure:
{
  "summary": "Brief overall summary (2-3 sentences)",
  "main_topics": ["topic1", "topic2", ...],
  "key_points": ["point1", "point2", ...],
  "sentiment": "positive/negative/neutral/mixed",
  "participant_roles": {
    "user": "description of user's behavior and intent",
    "assistant": "description of assistant's behavior and responses"
  },
  "conversation_flow": "Description of how the conversation evolved",
  "insights": ["insight1", "insight2", ...],
  "statistics": {
    "total_messages": number,
    "user_messages": number,
    "assistant_messages": number,
    "average_message_length": number
  }
}

Respond ONLY with valid JSON, no additional text.`;

    // Call LLM for analysis
    const analysisResult = await callLLM(analysisPrompt, OLLAMA_MODEL);
    
    // Parse JSON response
    let analysis;
    try {
      // Extract JSON from response
      const jsonMatch = analysisResult.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse LLM response as JSON:', parseError);
      // Fallback: create basic analysis
      analysis = {
        summary: analysisResult.substring(0, 200),
        main_topics: ['conversation analysis'],
        key_points: ['Analysis completed'],
        sentiment: 'neutral',
        participant_roles: {
          user: 'User participant',
          assistant: 'AI assistant'
        },
        conversation_flow: 'Conversation analyzed',
        insights: ['See full response for details'],
        statistics: {
          total_messages: messages.length,
          user_messages: messages.filter(m => m.role === 'user').length,
          assistant_messages: messages.filter(m => m.role === 'assistant').length,
          average_message_length: Math.round(messages.reduce((sum, m) => sum + m.content.length, 0) / messages.length)
        }
      };
    }

    // Add metadata
    analysis.metadata = {
      analyzed_at: new Date().toISOString(),
      model_used: OLLAMA_MODEL,
      ...metadata
    };

    res.json({ success: true, analysis });
  } catch (err) {
    console.error('Analysis error:', err);
    res.status(500).json({ error: err.message || 'Analysis failed' });
  }
});

// Generate report from analysis
app.post('/generate-report', async (req, res) => {
  try {
    const { analysis, format = 'markdown' } = req.body;
    
    if (!analysis) {
      return res.status(400).json({ error: 'analysis object is required' });
    }

    const reportPrompt = `Create a comprehensive, professional report based on this conversation analysis.

Analysis Data:
${JSON.stringify(analysis, null, 2)}

Generate a detailed report in Markdown format with the following sections:
1. Executive Summary
2. Conversation Overview
3. Key Topics and Themes
4. Detailed Analysis
5. Participant Behavior
6. Insights and Observations
7. Statistics
8. Recommendations (if applicable)

Make the report clear, professional, and actionable. Use proper Markdown formatting with headers, lists, tables, and emphasis where appropriate.`;

    const reportContent = await callLLM(reportPrompt, OLLAMA_MODEL);

    // Save report
    const reportId = `report_${Date.now()}`;
    const reportData = {
      id: reportId,
      created_at: new Date().toISOString(),
      analysis,
      content: reportContent,
      format
    };

    const reportPath = path.join(REPORTS_DIR, `${reportId}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(reportData, null, 2));

    res.json({ 
      success: true, 
      report: {
        id: reportId,
        content: reportContent,
        created_at: reportData.created_at
      }
    });
  } catch (err) {
    console.error('Report generation error:', err);
    res.status(500).json({ error: err.message || 'Report generation failed' });
  }
});

// Get list of reports
app.get('/reports', (req, res) => {
  try {
    const files = fs.readdirSync(REPORTS_DIR);
    const reports = files
      .filter(f => f.endsWith('.json'))
      .map(f => {
        const data = JSON.parse(fs.readFileSync(path.join(REPORTS_DIR, f), 'utf-8'));
        return {
          id: data.id,
          created_at: data.created_at,
          summary: data.analysis?.summary || 'No summary',
          topics: data.analysis?.main_topics || []
        };
      })
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    res.json({ reports });
  } catch (err) {
    console.error('Error fetching reports:', err);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// Get specific report
app.get('/reports/:id', (req, res) => {
  try {
    const reportPath = path.join(REPORTS_DIR, `${req.params.id}.json`);
    
    if (!fs.existsSync(reportPath)) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const data = JSON.parse(fs.readFileSync(reportPath, 'utf-8'));
    res.json({ success: true, report: data });
  } catch (err) {
    console.error('Error fetching report:', err);
    res.status(500).json({ error: 'Failed to fetch report' });
  }
});

// Delete report
app.delete('/reports/:id', (req, res) => {
  try {
    const reportPath = path.join(REPORTS_DIR, `${req.params.id}.json`);
    
    if (!fs.existsSync(reportPath)) {
      return res.status(404).json({ error: 'Report not found' });
    }

    fs.unlinkSync(reportPath);
    res.json({ success: true, message: 'Report deleted' });
  } catch (err) {
    console.error('Error deleting report:', err);
    res.status(500).json({ error: 'Failed to delete report' });
  }
});

// Process: Upload chat -> Analyze -> Generate Report (all-in-one)
app.post('/process', async (req, res) => {
  try {
    const { messages, metadata } = req.body;
    
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    console.log(`Processing conversation with ${messages.length} messages...`);

    // Step 1: Analyze
    const conversationText = messages.map((m, idx) => {
      return `[${idx + 1}] ${m.role.toUpperCase()}: ${m.content}`;
    }).join('\n\n');

    const analysisPrompt = `Analyze the following conversation and provide a detailed analysis in JSON format.

Conversation:
${conversationText}

Provide analysis in this exact JSON structure:
{
  "summary": "Brief overall summary (2-3 sentences)",
  "main_topics": ["topic1", "topic2", ...],
  "key_points": ["point1", "point2", ...],
  "sentiment": "positive/negative/neutral/mixed",
  "participant_roles": {
    "user": "description of user's behavior and intent",
    "assistant": "description of assistant's behavior and responses"
  },
  "conversation_flow": "Description of how the conversation evolved",
  "insights": ["insight1", "insight2", ...],
  "statistics": {
    "total_messages": ${messages.length},
    "user_messages": ${messages.filter(m => m.role === 'user').length},
    "assistant_messages": ${messages.filter(m => m.role === 'assistant').length},
    "average_message_length": ${Math.round(messages.reduce((sum, m) => sum + m.content.length, 0) / messages.length)}
  }
}

Respond ONLY with valid JSON, no additional text.`;

    console.log('Step 1: Analyzing conversation...');
    const analysisResult = await callLLM(analysisPrompt, OLLAMA_MODEL);
    
    let analysis;
    try {
      const jsonMatch = analysisResult.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse analysis:', parseError);
      analysis = {
        summary: 'Conversation analyzed',
        main_topics: ['General conversation'],
        key_points: ['Analysis completed'],
        sentiment: 'neutral',
        participant_roles: {
          user: 'User participant',
          assistant: 'AI assistant'
        },
        conversation_flow: 'Standard conversation flow',
        insights: ['See details below'],
        statistics: {
          total_messages: messages.length,
          user_messages: messages.filter(m => m.role === 'user').length,
          assistant_messages: messages.filter(m => m.role === 'assistant').length,
          average_message_length: Math.round(messages.reduce((sum, m) => sum + m.content.length, 0) / messages.length)
        }
      };
    }

    analysis.metadata = {
      analyzed_at: new Date().toISOString(),
      model_used: OLLAMA_MODEL,
      ...metadata
    };

    // Step 2: Generate Report
    console.log('Step 2: Generating report...');
    const reportPrompt = `Create a comprehensive, professional report based on this conversation analysis.

Analysis Data:
${JSON.stringify(analysis, null, 2)}

Generate a detailed report in Markdown format with the following sections:
1. Executive Summary
2. Conversation Overview
3. Key Topics and Themes
4. Detailed Analysis
5. Participant Behavior
6. Insights and Observations
7. Statistics
8. Recommendations (if applicable)

Make the report clear, professional, and actionable. Use proper Markdown formatting with headers, lists, tables, and emphasis where appropriate.`;

    const reportContent = await callLLM(reportPrompt, OLLAMA_MODEL);

    // Save report
    const reportId = `report_${Date.now()}`;
    const reportData = {
      id: reportId,
      created_at: new Date().toISOString(),
      analysis,
      content: reportContent,
      format: 'markdown',
      messages: messages // Store original messages
    };

    const reportPath = path.join(REPORTS_DIR, `${reportId}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(reportData, null, 2));

    console.log(`Report saved: ${reportId}`);

    res.json({ 
      success: true,
      reportId,
      analysis,
      report: reportContent,
      created_at: reportData.created_at
    });
  } catch (err) {
    console.error('Process error:', err);
    res.status(500).json({ error: err.message || 'Processing failed' });
  }
});

// Helper function to call LLM
async function callLLM(prompt, model = OLLAMA_MODEL) {
  try {
    const resp = await fetch(`${OLLAMA_HOST.replace(/\/$/, '')}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: model,
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.7,
          num_predict: 4096
        }
      })
    });

    if (!resp.ok) {
      throw new Error(`Ollama error ${resp.status}: ${await resp.text()}`);
    }

    const data = await resp.json();
    return data.response || '';
  } catch (err) {
    console.error('LLM call error:', err);
    throw err;
  }
}

app.listen(PORT, () => {
  console.log(`Agent backend listening on http://localhost:${PORT}`);
  console.log(`Mode: Agent (Conversation Analysis & Report Generation)`);
  console.log(`Provider: ${LOCAL_LLM_PROVIDER}`);
  console.log(`Model: ${OLLAMA_MODEL}`);
  console.log(`Reports directory: ${REPORTS_DIR}`);
});
