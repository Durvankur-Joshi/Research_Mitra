import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { useResearch } from '../hooks/useResearch'
import StatsCards from '../components/dashboard/StatsCards'
import TrendChart from '../components/dashboard/TrendsChart'
import GapList from '../components/dashboard/GapList'
import ResearchSummary from '../components/dashboard/ResearchSummary'
import InsightCards from '../components/dashboard/InsightCard'
import ErrorMessage from '../components/common/ErrorMessage'

export default function ResearchDetailsPage() {
  const { topic } = useParams()
  const navigate = useNavigate()
  const { results, loading, error, currentTopic, analyzeTopic } = useResearch()

  // Auto-analyze if the topic in URL differs from current loaded topic
  useEffect(() => {
    if (topic && topic !== currentTopic) {
      analyzeTopic(decodeURIComponent(topic)).catch(() => {})
    }
  }, [topic]) // eslint-disable-line react-hooks/exhaustive-deps

  const clusters = results?.clusters || []
  const papers = results?.papers || []
  const summary = results?.analysis?.summary || results?.summary || ''
  const gapText = results?.analysis?.gap_analysis || ''
  const insights = results?.analysis?.insights || results?.insights || []

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">

        {/* Back + header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-mist hover:text-text-primary text-xs font-mono uppercase tracking-widest mb-4 transition-colors"
          >
            <ArrowLeft size={12} /> Back to Dashboard
          </button>

          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-signal animate-pulse" />
            <h1 className="font-display font-800 text-2xl text-text-primary capitalize">
              {decodeURIComponent(topic || '')}
            </h1>
          </div>
          <p className="text-sm text-mist mt-1">Full research analysis for this topic</p>
        </motion.div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center gap-3 py-8">
            <Loader2 size={16} className="text-accent animate-spin" />
            <span className="text-sm font-mono text-mist">Analyzing research landscape...</span>
          </div>
        )}

        {/* Error */}
        {error && <ErrorMessage message={error} />}

        {/* Results */}
        {results && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <StatsCards results={results} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TrendChart clusters={clusters} />
              <GapList clusters={clusters} gapText={gapText} />
            </div>

            <ResearchSummary summary={summary} papers={papers} />
            <InsightCards insights={insights} />
          </motion.div>
        )}
      </div>
    </div>
  )
}