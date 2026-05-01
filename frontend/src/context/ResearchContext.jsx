import { createContext, useContext, useState, useCallback } from 'react'
import { researchApi } from '../api/researchApi'

const ResearchContext = createContext(null)

export function ResearchProvider({ children }) {
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [currentTopic, setCurrentTopic] = useState('')
  const [history, setHistory] = useState([])

  const analyzeTopic = useCallback(async (topic, maxResults = 10) => {
    setLoading(true)
    setError(null)
    setCurrentTopic(topic)
    try {
      const { data } = await researchApi.analyzeTopic(topic, maxResults)
      setResults(data)
      setHistory(prev => [{ topic, timestamp: new Date().toISOString(), data }, ...prev.slice(0, 9)])
      return data
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Analysis failed'
      setError(msg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const clearResults = useCallback(() => {
    setResults(null)
    setError(null)
    setCurrentTopic('')
  }, [])

  return (
    <ResearchContext.Provider value={{
      results, loading, error, currentTopic, history,
      analyzeTopic, clearResults,
    }}>
      {children}
    </ResearchContext.Provider>
  )
}

export const useResearch = () => {
  const ctx = useContext(ResearchContext)
  if (!ctx) throw new Error('useResearch must be used within ResearchProvider')
  return ctx
}