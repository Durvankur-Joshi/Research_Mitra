import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  Loader2,
  RefreshCw,
  History,
  ArrowRight
} from 'lucide-react'

import { researchApi } from '../api/researchApi'

import StatsCards from '../components/dashboard/StatsCards'
import TrendChart from '../components/dashboard/TrendsChart'
import GapList from '../components/dashboard/GapList'
import ResearchSummary from '../components/dashboard/ResearchSummary'
import InsightCards from '../components/dashboard/InsightCard'

import ErrorMessage from '../components/common/ErrorMessage'
import EmptyState from '../components/common/Emptystate'

export default function DashboardPage() {
  const [topic, setTopic] = useState('')
  const [maxResults, setMaxResults] = useState(5)

  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const [currentTopic, setCurrentTopic] = useState('')
  const [history, setHistory] = useState([])

  const handleAnalyze = async (e) => {
    e?.preventDefault()

    const trimmedTopic = topic.trim()

    if (!trimmedTopic || loading) return

    try {
      setLoading(true)
      setError(null)
      setResults(null)

      setCurrentTopic(trimmedTopic)

      // Save history
      setHistory(prev => {
        const exists = prev.find(item => item.topic === trimmedTopic)

        if (exists) return prev

        return [{ topic: trimmedTopic }, ...prev].slice(0, 5)
      })

      // STEP 1 — START ANALYSIS
      const response = await researchApi.analyzeTopic(
        trimmedTopic,
        maxResults
      )

      const jobId = response.data.job_id

      // STEP 2 — POLLING
      const pollInterval = setInterval(async () => {
        try {
          const jobResponse = await researchApi.getJobStatus(jobId)

          const job = jobResponse.data

          if (job.status === 'completed') {
            clearInterval(pollInterval)

            setResults(job.result)
            setLoading(false)
          }

          if (job.status === 'failed') {
            clearInterval(pollInterval)

            setLoading(false)
            setError('Analysis failed')
          }

        } catch (err) {
          clearInterval(pollInterval)

          console.error(err)

          setLoading(false)
          setError('Failed fetching analysis status')
        }
      }, 5000)

    } catch (err) {
      console.error(err)

      setLoading(false)

      setError(
        err?.response?.data?.detail ||
        'Analysis failed'
      )
    }
  }

  const handleHistoryClick = async (item) => {
    setTopic(item.topic)

    const fakeEvent = {
      preventDefault: () => { }
    }

    await handleAnalyze(fakeEvent)
  }

  const clearResults = () => {
    setResults(null)
    setError(null)
    setCurrentTopic('')
  }

  const clusters = results?.clusters || []
  const papers = results?.papers || []
  const summary =
    results?.analysis?.summary ||
    results?.summary ||
    ''

  const gapText =
    results?.analysis?.gap_analysis ||
    ''

  const insights =
    results?.analysis?.insights ||
    results?.insights ||
    []

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="font-display font-bold text-2xl text-text-primary">
            Research Dashboard
          </h1>

          <p className="text-sm text-mist mt-1">
            Analyze any topic to uncover papers, clusters, and gaps
          </p>
        </motion.div>

        {/* Search bar */}
        <motion.form
          onSubmit={handleAnalyze}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-3 items-end"
        >
          <div className="flex-1">
            <label className="stat-label block mb-1.5">
              Research Topic
            </label>

            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-mist"
              />

              <input
                type="text"
                value={topic}
                onChange={e => setTopic(e.target.value)}
                placeholder="e.g. federated learning privacy, protein folding..."
                className="input-field pl-9"
                disabled={loading}
              />
            </div>
          </div>

          <div className="shrink-0">
            <label className="stat-label block mb-1.5">
              Max Papers
            </label>

            <select
              value={maxResults}
              onChange={e => setMaxResults(Number(e.target.value))}
              className="input-field w-24"
              disabled={loading}
            >
              {[3, 5, 10].map(n => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={!topic.trim() || loading}
            className="btn-primary flex items-center gap-2 shrink-0 h-[42px]"
          >
            {loading ? (
              <>
                <Loader2
                  size={14}
                  className="animate-spin"
                />
                Analyzing...
              </>
            ) : (
              <>
                <Search size={14} />
                Analyze
              </>
            )}
          </button>

          {results && (
            <button
              type="button"
              onClick={clearResults}
              className="btn-ghost flex items-center gap-2 shrink-0 h-[42px]"
            >
              <RefreshCw size={14} />
              Clear
            </button>
          )}
        </motion.form>

        {/* Loading State */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="card text-center py-14"
          >
            <div className="w-14 h-14 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-6" />

            <h3 className="font-display text-xl text-text-primary mb-2">
              AI Research Analysis Running...
            </h3>

            <p className="text-sm text-mist max-w-lg mx-auto">
              Fetching research papers, generating embeddings,
              clustering topics, detecting gaps, and creating
              AI-powered summaries.
            </p>
          </motion.div>
        )}

        {/* Error */}
        {error && (
          <ErrorMessage message={error} />
        )}

        {/* History */}
        {!results && !loading && history.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <History
                size={12}
                className="text-mist"
              />

              <p className="stat-label">
                Recent Topics
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {history.map((item, i) => (
                <button
                  key={i}
                  onClick={() => handleHistoryClick(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-panel border border-border rounded hover:border-accent/40 hover:text-accent transition-all text-xs font-mono text-mist group"
                >
                  {item.topic}

                  <ArrowRight
                    size={10}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  />
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Empty State */}
        {!results && !loading && (
          <EmptyState
            icon={Search}
            title="No analysis yet"
            description="Enter a research topic above to discover papers, clusters, and knowledge gaps."
          />
        )}

        {/* Results */}
        {results && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="space-y-6"
          >
            {/* Topic */}
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-signal animate-pulse" />

              <span className="text-xs font-mono text-signal uppercase tracking-widest">
                Results for:
              </span>

              <span className="text-sm font-display font-semibold text-text-primary">
                {currentTopic}
              </span>
            </div>

            <StatsCards results={results} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TrendChart clusters={clusters} />

              <GapList
                clusters={clusters}
                gapText={gapText}
              />
            </div>

            <ResearchSummary
              summary={summary}
              papers={papers}
            />

            <InsightCards insights={insights} />
          </motion.div>
        )}
      </div>
    </div>
  )
}