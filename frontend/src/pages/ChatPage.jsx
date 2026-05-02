import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Trash2, Tag } from 'lucide-react'
import { useChat } from '../hooks/useChat'
import { useResearch } from '../hooks/useResearch'
import ChatWindow from '../components/chat/ChatWindow'
import ChatInput from '../components/chat/ChatInput'

export default function ChatPage() {
  const { messages, loading, activeTopic, setActiveTopic, sendMessage, clearChat } = useChat()
  const { currentTopic } = useResearch()
  const [customTopic, setCustomTopic] = useState('')
  const location = useLocation()

  const effectiveTopic = activeTopic || currentTopic || null

  useEffect(() => {
    const autoPrompt = location.state?.autoPrompt

    if (autoPrompt) {
      sendMessage(autoPrompt, effectiveTopic)
    }
  }, [])

  const handleSend = async (message) => {
    await sendMessage(message, effectiveTopic)
  }

  const handleSetTopic = () => {
    const t = customTopic.trim()
    setActiveTopic(t || null)
    setCustomTopic('')
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Top bar */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between px-5 py-3 border-b border-border bg-surface/50 backdrop-blur shrink-0"
      >
        <div>
          <h2 className="font-display font-700 text-sm text-text-primary">AI Research Chat</h2>
          {effectiveTopic ? (
            <div className="flex items-center gap-1.5 mt-0.5">
              <Tag size={10} className="text-accent" />
              <span className="text-xs font-mono text-accent">Topic: {effectiveTopic}</span>
            </div>
          ) : (
            <p className="text-xs text-mist mt-0.5">General research assistant</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Topic setter */}
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={customTopic}
              onChange={e => setCustomTopic(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSetTopic()}
              placeholder="Set topic..."
              className="input-field py-1.5 text-xs w-36"
            />
            <button
              onClick={handleSetTopic}
              className="btn-ghost text-xs py-1.5 px-3"
            >
              Set
            </button>
          </div>

          {/* Clear chat */}
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-border text-mist hover:text-ember hover:border-ember/30 transition-all text-xs font-mono"
            >
              <Trash2 size={12} /> Clear
            </button>
          )}
        </div>
      </motion.div>

      {/* Chat window fills remaining space */}
      <ChatWindow messages={messages} loading={loading} onSuggest={handleSend} />

      {/* Input pinned at bottom */}
      <ChatInput onSend={handleSend} loading={loading} />
    </div>
  )
}