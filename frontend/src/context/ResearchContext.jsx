import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { researchApi } from '../api/researchApi'

import { buildGraphData } from '../utils/helpers'

const ResearchContext = createContext(null)
const STORAGE_KEY = 'research_results'

export function ResearchProvider({ children }) {
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [currentTopic, setCurrentTopic] = useState('')
  const [history, setHistory] = useState([])

  // Restore from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const { results: r, currentTopic: t, history: h } = JSON.parse(saved)
        if (r) setResults(r)
        if (t) setCurrentTopic(t)
        if (h) setHistory(h)
      }
    } catch { }
  }, [])

  const analyzeTopic = useCallback(async (topic, maxResults = 10) => {
    setLoading(true)
    setError(null)
    setCurrentTopic(topic)
    try {
      const { data: jobData } = await researchApi.analyzeTopic(topic, maxResults)
      const jobId = jobData.job_id

      // Poll until done
      let result = null
      for (let i = 0; i < 60; i++) {
        await new Promise(r => setTimeout(r, 3000))
        const { data: job } = await researchApi.getJobStatus(jobId)
        if (job?.status === 'completed' && job.result) {
          result = job.result
          break
        }
        if (job?.status === 'failed') {
          throw new Error(job.result?.error || 'Analysis failed on server')
        }
      }
      if (!result) throw new Error('Analysis timed out after 3 minutes')

      // Build graphData so GraphPage works without re-fetching
      const graphData = buildGraphData(result.clusters ?? [])
      const enriched = { ...result, graphData, topic }

      setResults(enriched)
      const newHistory = [{ topic, timestamp: new Date().toISOString() }, ...history.slice(0, 9)]
      setHistory(newHistory)
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        results: enriched, currentTopic: topic, history: newHistory
      }))
      return enriched
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Analysis failed'
      setError(msg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [history])

  const clearResults = useCallback(() => {
    setResults(null)
    setError(null)
    setCurrentTopic('')
    localStorage.removeItem(STORAGE_KEY)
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