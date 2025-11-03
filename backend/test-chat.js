// Quick test script to verify /chat endpoint with Ollama
const fetch = require('node-fetch');

async function testChat() {
  const url = 'http://localhost:3000/chat';
  const body = {
    messages: [
      { role: 'user', content: '안녕! 백엔드 경유 테스트야. 짧게 답해줘.' }
    ],
    temperature: 0.7,
    max_tokens: 128
  };

  console.log('Testing POST /chat...');
  console.log('Request:', JSON.stringify(body, null, 2));

  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!resp.ok) {
      const text = await resp.text();
      console.error(`Error ${resp.status}: ${text}`);
      process.exit(1);
    }

    const data = await resp.json();
    console.log('\n✓ Success!');
    console.log('Reply:', data.reply);
    console.log('\nFull response:', JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Request failed:', err.message);
    process.exit(1);
  }
}

testChat();
