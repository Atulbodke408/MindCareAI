import { useState, useRef, useEffect } from 'react'
import { chatbotAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { FaPaperPlane, FaBrain, FaRobot, FaTrash } from 'react-icons/fa'
import { format } from 'date-fns'

const SUGGESTED = [
  { cat: '🧠 Disease Info', questions: ['What is Alzheimer\'s disease?', 'What are the stages of Alzheimer\'s?', 'What causes Alzheimer\'s?'] },
  { cat: '🔬 MRI & Diagnosis', questions: ['How does MRI detect Alzheimer\'s?', 'What does my Grad-CAM heatmap show?', 'What is Non Demented vs Mild Demented?'] },
  { cat: '💊 Treatment', questions: ['What medications treat Alzheimer\'s?', 'Are there new treatments for Alzheimer\'s?', 'Can Alzheimer\'s be reversed?'] },
  { cat: '🏃 Prevention', questions: ['How can I prevent Alzheimer\'s?', 'What lifestyle changes help brain health?', 'What foods protect against dementia?'] },
]

export default function ChatbotPage() {
  const { user } = useAuth()
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hello, ${user?.name}! 👋\n\nI'm your dedicated **Alzheimer's AI Assistant**. I'm here to help you understand Alzheimer's disease, interpret MRI results, and provide guidance on prevention and treatment.\n\nFeel free to ask me anything, or choose from the suggested topics on the left.`,
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, loading])

  const sendMessage = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    const userMsg = { role: 'user', content: msg, timestamp: new Date() }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      const history = messages.slice(-10).map(m => ({ role: m.role, content: m.content }))
      const res = await chatbotAPI.chat({ message: msg, conversation_history: history })
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.response, timestamp: new Date() }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', timestamp: new Date() }])
    } finally {
      setLoading(false)
    }
  }

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: `Chat cleared! How can I help you, ${user?.name}?`,
      timestamp: new Date()
    }])
  }

  const formatContent = (content) => content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>')

  return (
    <div className="space-y-6 h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">AI Medical Chatbot</h1>
          <p className="text-slate-500 text-sm mt-1">Ask anything about Alzheimer's disease, MRI scans, and brain health</p>
        </div>
        <button onClick={clearChat} className="flex items-center gap-2 text-slate-500 hover:text-red-500 transition-colors text-sm">
          <FaTrash /> Clear Chat
        </button>
      </div>

      <div className="flex gap-6 flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-64 flex-shrink-0 hidden lg:flex flex-col gap-4 overflow-y-auto">
          {SUGGESTED.map(({ cat, questions }) => (
            <div key={cat} className="glass-card p-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">{cat}</h3>
              <div className="space-y-2">
                {questions.map(q => (
                  <button key={q} onClick={() => sendMessage(q)}
                    className="w-full text-left text-xs text-slate-600 hover:text-primary-700 hover:bg-primary-50 px-3 py-2 rounded-lg transition-colors">
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Chat Area */}
        <div className="flex-1 glass-card flex flex-col overflow-hidden">
          {/* Chat header */}
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-teal-500 rounded-xl flex items-center justify-center">
              <FaBrain className="text-white" />
            </div>
            <div>
              <p className="font-bold text-slate-800">Alzheimer's AI Assistant</p>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                <p className="text-slate-500 text-xs">Online · Powered by Claude AI</p>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-slate-50/50">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-1
                  ${msg.role === 'user' ? 'bg-primary-600' : 'bg-gradient-to-br from-teal-500 to-primary-600'}`}>
                  {msg.role === 'user'
                    ? <span className="text-white text-xs font-bold">{user?.name?.[0]}</span>
                    : <FaRobot className="text-white text-sm" />}
                </div>
                <div className={`max-w-[75%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                  <div className={`rounded-2xl px-5 py-3 text-sm leading-relaxed
                    ${msg.role === 'user'
                      ? 'bg-primary-600 text-white rounded-tr-sm'
                      : 'bg-white text-slate-700 shadow-sm border border-slate-100 rounded-tl-sm'}`}>
                    {msg.role === 'assistant'
                      ? <div dangerouslySetInnerHTML={{ __html: formatContent(msg.content) }} />
                      : msg.content}
                  </div>
                  <span className="text-xs text-slate-400 px-1">{format(new Date(msg.timestamp), 'h:mm a')}</span>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-3 items-center">
                <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-primary-600 rounded-xl flex items-center justify-center">
                  <FaRobot className="text-white text-sm" />
                </div>
                <div className="bg-white rounded-2xl rounded-tl-sm px-5 py-3 shadow-sm border border-slate-100">
                  <div className="flex gap-1 items-center">
                    {[0,1,2].map(i => (
                      <div key={i} className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-4 bg-white border-t border-slate-100">
            <div className="flex items-end gap-3">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
                rows={2}
                disabled={loading}
                placeholder="Ask about Alzheimer's disease, symptoms, treatments, MRI results..."
                className="flex-1 resize-none input-field text-sm"
              />
              <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
                className="w-12 h-12 bg-gradient-to-br from-primary-600 to-teal-600 rounded-xl flex items-center justify-center text-white disabled:opacity-40 hover:opacity-90 transition-opacity flex-shrink-0 shadow-lg">
                {loading
                  ? <div className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                  : <FaPaperPlane />}
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-2 text-center">
              AI responses are for educational purposes. Always consult a qualified neurologist for medical advice.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
