import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { chatApi } from '../api/chatApi'
import axiosClient from '../api/axiosClient'

const ChatContext = createContext(null)
const SESSION_KEY = 'chat_session_id'

export function ChatProvider({ children }) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState(() => localStorage.getItem(SESSION_KEY))
  const [activeTopic, setActiveTopic] = useState(null)

  // Load history from DB on mount if we have a session
  useEffect(() => {
    if (!sessionId) return
    axiosClient.get(`/api/chat/history/${sessionId}`)
      .then(({ data }) => {
        if (data.messages?.length) {
          const restored = data.messages.flatMap(m => [
            { role: 'user', content: m.message, timestamp: m.timestamp },
            { role: 'assistant', content: m.response, timestamp: m.timestamp },
          ])
          setMessages(restored)
        }
      })
      .catch(() => {}) // silently fail if no history
  }, []) // run once on mount

  const sendMessage = useCallback(async (message, topic = null) => {
    const userMsg = { role: 'user', content: message, timestamp: new Date().toISOString() }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      const { data } = await chatApi.sendMessage(message, sessionId, topic || activeTopic)
      if (!sessionId) {
        setSessionId(data.session_id)
        localStorage.setItem(SESSION_KEY, data.session_id)
      }

      const assistantMsg = {
        role: 'assistant',
        content: data.response,
        sources: data.sources || [],
        timestamp: new Date().toISOString(),
      }
      setMessages(prev => [...prev, assistantMsg])
      return data
    } catch (err) {
      const errMsg = {
        role: 'error',
        content: err.response?.data?.detail || 'Failed to get response',
        timestamp: new Date().toISOString(),
      }
      setMessages(prev => [...prev, errMsg])
      throw err
    } finally {
      setLoading(false)
    }
  }, [sessionId, activeTopic])

  const clearChat = useCallback(() => {
    setMessages([])
    setSessionId(null)
    localStorage.removeItem(SESSION_KEY)
  }, [])

  return (
    <ChatContext.Provider value={{
      messages, loading, sessionId, activeTopic,
      setActiveTopic, sendMessage, clearChat,
    }}>
      {children}
    </ChatContext.Provider>
  )
}

export const useChat = () => {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChat must be used within ChatProvider')
  return ctx
}