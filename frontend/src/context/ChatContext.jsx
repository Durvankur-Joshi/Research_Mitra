import { createContext, useContext, useState, useCallback, useRef } from 'react'
import { chatApi } from '../api/chatApi'

const ChatContext = createContext(null)

export function ChatProvider({ children }) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const [activeTopic, setActiveTopic] = useState(null)
  const abortRef = useRef(null)

  const sendMessage = useCallback(async (message, topic = null) => {
    const userMsg = { role: 'user', content: message, timestamp: new Date().toISOString() }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      const { data } = await chatApi.sendMessage(message, sessionId, topic || activeTopic)
      if (!sessionId) setSessionId(data.session_id)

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