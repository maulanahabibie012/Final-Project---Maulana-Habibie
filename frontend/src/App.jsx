import { useState, useRef, useEffect } from 'react';
import './App.css';

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const chatRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const sendMessage = async (text = input) => {
    if (!text.trim() || isLoading) return;

    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    if (inputRef.current) inputRef.current.style.height = 'auto';
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMsg] })
      });

      const data = await response.json();
      
      if (data.demo) setDemoMode(true);

      if (data.error) {
        setMessages(prev => [...prev, { role: 'bot', content: '⚠️ Error: ' + data.error }]);
      } else {
        setMessages(prev => [...prev, { role: 'bot', content: data.reply }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', content: '⚠️ Server error. Ensure backend is running.' }]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const quickPrompts = [
    "📅 Plan my day",
    "😩 Beat procrastination",
    "🍅 Pomodoro",
    "😰 Overwhelmed",
    "🎯 Goal setting",
    "🎧 Focus tips"
  ];

  const formatText = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(/\n/g, "<br/>");
  };

  return (
    <div className="app-container">
      <header>
        <div className="avatar">🚀</div>
        <div className="header-info">
          <h1>Aria</h1>
          <div className="status">
            <div className="status-dot"></div>
            AI Productivity Coach (Gemini)
          </div>
        </div>
        <span className="header-badge">Gemini 2.0 Flash</span>
      </header>

      <div id="quick-prompts">
        {quickPrompts.map(p => (
          <button key={p} className="quick-btn" onClick={() => sendMessage(p)}>{p}</button>
        ))}
      </div>

      {demoMode && (
        <div id="demo-banner">
          ⚠️ <strong>Demo Mode</strong> — Add your Gemini API key to <code>backend/.env</code> for real AI responses.
        </div>
      )}

      <div id="chat" ref={chatRef}>
        {messages.length === 0 && (
          <div id="welcome">
            <div className="welcome-avatar">🚀</div>
            <h2>Hey, I'm Aria!</h2>
            <p>Your personal AI Productivity Coach powered by Gemini. Let's crush procrastination and hit your goals.</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`msg-row ${msg.role === 'user' ? 'user' : 'bot'}`}>
            <div className="msg-avatar">{msg.role === 'user' ? '😊' : '🚀'}</div>
            <div className="bubble">
              {msg.role === 'user'
                ? <span>{msg.content}</span>
                : <span dangerouslySetInnerHTML={{ __html: formatText(msg.content) }} />}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="msg-row bot">
            <div className="msg-avatar">🚀</div>
            <div className="bubble">
              <div className="typing-bubble"><span></span><span></span><span></span></div>
            </div>
          </div>
        )}
      </div>

      <div id="input-area">
        <div className="input-row">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              e.target.style.height = 'auto';
              e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px';
            }}
            onKeyDown={handleKeyDown}
            rows="1"
            placeholder="Ask Aria anything about productivity…"
          ></textarea>
          <button id="send-btn" onClick={() => sendMessage()} disabled={!input.trim() || isLoading}>
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;