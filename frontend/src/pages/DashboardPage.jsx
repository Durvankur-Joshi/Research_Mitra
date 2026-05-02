import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  Loader2,
  RefreshCw,
  History,
  ArrowRight,
  Sparkles,
  TrendingUp,
  PieChart,
  FileText
} from 'lucide-react'

import StatsCards from '../components/dashboard/StatsCards'
import TrendChart from '../components/dashboard/TrendsChart'
import GapList from '../components/dashboard/GapList'
import ResearchSummary from '../components/dashboard/ResearchSummary'
import InsightCards from '../components/dashboard/InsightCard'

import ErrorMessage from '../components/common/ErrorMessage'
import EmptyState from '../components/common/Emptystate'

import { useResearch } from '../hooks/useResearch'
import { useNavigate } from 'react-router-dom'

export default function DashboardPage() {
  // ── Context (shared with GraphPage, persists across reloads) ──────────────
  const {
    results,
    loading,
    error,
    currentTopic,
    history,
    analyzeTopic,
    clearResults,
  } = useResearch()

  // ── Local UI state only (not shared) ─────────────────────────────────────
  const [topic, setTopic] = useState('')
  const [maxResults, setMaxResults] = useState(5)
  const [showHistory, setShowHistory] = useState(false)

  const navigate = useNavigate()
  
  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleAnalyze = async (e) => {
    e?.preventDefault()
    const trimmedTopic = topic.trim()
    if (!trimmedTopic || loading) return
    try {
      await analyzeTopic(trimmedTopic, maxResults)
      setShowHistory(false)
    } catch {
      // error state is already set inside ResearchContext
    }
  }

  const handleResearchGap = (gap, keywords) => {
    navigate('/chat', {
      state: {
        autoPrompt: `
          Research this gap:
          ${gap}

          Keywords:
          ${keywords.join(', ')}

          Suggest future work and unexplored opportunities.
          `
      }
    })
  }
  
  const handleHistoryClick = (item) => {
    setTopic(item.topic)
    analyzeTopic(item.topic, maxResults).catch(() => { })
    setShowHistory(false)
  }

  // ── Derived display data ──────────────────────────────────────────────────
  const clusters = results?.clusters || []
  const papers = results?.papers || []
  const summary = results?.analysis?.summary || results?.summary || ''
  const gapText = results?.analysis?.gap_analysis || ''
  const insights = results?.analysis?.insights || results?.insights || []

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex-1 overflow-y-auto bg-gradient-to-b from-background to-panel/30">
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        
        {/* Hero Section with Gradient Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-accent/5 via-transparent to-transparent rounded-2xl" />
          <div className="relative">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                <Sparkles size={18} className="text-accent" />
              </div>
              <h1 className="font-display font-bold text-3xl text-text-primary tracking-tight">
                Research Dashboard
              </h1>
            </div>
            <p className="text-mist text-base max-w-2xl">
              Analyze any research topic to discover papers, clusters, and knowledge gaps
            </p>
          </div>
        </motion.div>

        {/* Search Section - Redesigned */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-panel/40 backdrop-blur-sm rounded-2xl border border-border p-6"
        >
          <form onSubmit={handleAnalyze} className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <label className="text-xs font-mono text-mist uppercase tracking-wider mb-2 block">
                  Research Topic
                </label>
                <div className="relative group">
                  <Search
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-mist group-focus-within:text-accent transition-colors"
                  />
                  <input
                    type="text"
                    value={topic}
                    onChange={e => setTopic(e.target.value)}
                    placeholder="e.g., federated learning privacy, protein folding, quantum computing..."
                    className="input-field pl-11 py-3 text-base"
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="md:w-40">
                <label className="text-xs font-mono text-mist uppercase tracking-wider mb-2 block">
                  Max Papers
                </label>
                <select
                  value={maxResults}
                  onChange={e => setMaxResults(Number(e.target.value))}
                  className="input-field py-3"
                  disabled={loading}
                >
                  {[3, 5, 10].map(n => (
                    <option key={n} value={n}>{n} papers</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 items-end">
                <button
                  type="submit"
                  disabled={!topic.trim() || loading}
                  className="btn-primary px-6 py-3 text-base"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Search size={16} />
                      Analyze Topic
                    </>
                  )}
                </button>

                {results && (
                  <button
                    type="button"
                    onClick={clearResults}
                    className="btn-ghost px-6 py-3"
                  >
                    <RefreshCw size={16} />
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Quick History Toggle */}
            {history.length > 0 && !results && !loading && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowHistory(!showHistory)}
                  className="flex items-center gap-2 text-xs text-mist hover:text-accent transition-colors"
                >
                  <History size={12} />
                  {showHistory ? 'Hide recent topics' : `Show ${history.length} recent topics`}
                </button>
                
                {showHistory && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-3 flex flex-wrap gap-2"
                  >
                    {history.map((item, i) => (
                      <button
                        key={i}
                        onClick={() => handleHistoryClick(item)}
                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-panel border border-border rounded-lg hover:border-accent/40 hover:text-accent hover:bg-accent/5 transition-all text-sm"
                      >
                        {item.topic}
                        <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    ))}
                  </motion.div>
                )}
              </div>
            )}
          </form>
        </motion.div>

        {/* Loading State - Enhanced */}
        {loading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card p-12 text-center"
          >
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="w-20 h-20 border-3 border-accent/20 border-t-accent rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles size={24} className="text-accent animate-pulse" />
              </div>
            </div>
            <h3 className="font-display text-xl text-text-primary mb-3">
              AI Research Analysis in Progress
            </h3>
            <p className="text-mist max-w-md mx-auto">
              Fetching papers, generating embeddings, clustering topics, and detecting research gaps
            </p>
            <div className="mt-6 flex justify-center gap-2">
              {['Fetching', 'Processing', 'Analyzing', 'Summarizing'].map((step, i) => (
                <div key={step} className="flex items-center gap-1 text-xs text-mist">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent/40 animate-pulse" />
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Error */}
        {error && <ErrorMessage message={error} />}

        {/* Empty State - Enhanced */}
        {!results && !loading && !showHistory && (
          <EmptyState
            icon={Search}
            title="Ready to explore research?"
            description="Enter a research topic above to discover papers, clusters, and knowledge gaps across academic literature."
          />
        )}

        {/* Results Section - Redesigned Layout */}
        {results && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            {/* Current Topic Banner */}
            <div className="flex items-center justify-between flex-wrap gap-3 p-4 bg-gradient-to-r from-accent/5 to-transparent rounded-xl border-l-4 border-accent">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                <span className="text-xs font-mono text-accent uppercase tracking-wider">
                  Current Analysis
                </span>
                <span className="text-base font-display font-semibold text-text-primary">
                  {currentTopic}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-mist">
                <FileText size={12} />
                <span>{papers.length} papers analyzed</span>
              </div>
            </div>

            {/* Stats Cards Grid */}
            <StatsCards results={results} />

            {/* Main Content Grid - 2 Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column - Trends */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp size={18} className="text-accent" />
                  <h2 className="font-display font-semibold text-lg text-text-primary">
                    Research Trends
                  </h2>
                </div>
                <TrendChart clusters={clusters} />
              </div>

              {/* Right Column - Research Gaps */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-3">
                  <PieChart size={18} className="text-accent" />
                  <h2 className="font-display font-semibold text-lg text-text-primary">
                    Knowledge Gaps
                  </h2>
                </div>
                <GapList
                  clusters={clusters}
                  gapText={gapText}
                  onResearchGap={handleResearchGap}
                />
              </div>
            </div>

            {/* Full Width Sections */}
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-accent" />
                <h2 className="font-display font-semibold text-lg text-text-primary">
                  Executive Summary
                </h2>
              </div>
              <ResearchSummary summary={summary} papers={papers} />
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-accent" />
                <h2 className="font-display font-semibold text-lg text-text-primary">
                  Key Insights
                </h2>
              </div>
              <InsightCards insights={insights} />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}