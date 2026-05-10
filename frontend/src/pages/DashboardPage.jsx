import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Loader2,
  RefreshCw,
  History,
  ArrowRight,
  Sparkles,
  TrendingUp,
  PieChart,
  FileText,
  MessageSquare,
  X,
  ChevronRight,
  Send,
  Cpu,
  User,
} from 'lucide-react'

import StatsCards from '../components/dashboard/StatsCards'
import TrendChart from '../components/dashboard/TrendsChart'
import GapList from '../components/dashboard/GapList'
import ResearchSummary from '../components/dashboard/ResearchSummary'
import InsightCards from '../components/dashboard/InsightCard'

import ErrorMessage from '../components/common/ErrorMessage'
import EmptyState from '../components/common/Emptystate'

import { useResearch } from '../hooks/useResearch'
import { useChat } from '../hooks/useChat'

// ─── Inline mini-chat panel ───────────────────────────────────────────────────
// Renders as a fixed right drawer — no page navigation needed.
function MiniChatPanel({ onClose, initialPrompt }) {
  const { messages, loading, sendMessage } = useChat()
  const [input, setInput] = useState('')

  // Send the initialPrompt exactly once when the panel first opens
  const [didSendInitial, setDidSendInitial] = useState(false)
  if (initialPrompt && !didSendInitial && !loading) {
    setDidSendInitial(true)
    sendMessage(initialPrompt)
  }

  const handleSend = useCallback(() => {
    const trimmed = input.trim()
    if (!trimmed || loading) return
    sendMessage(trimmed)
    setInput('')
  }, [input, loading, sendMessage])

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <motion.div
      key="chat-panel"
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="fixed right-0 top-0 bottom-0 z-40 w-[380px] flex flex-col bg-panel border-l border-border"
      style={{ boxShadow: '-8px 0 40px rgba(0,0,0,0.45)' }}
    >
      {/* Panel header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center">
            <MessageSquare size={14} className="text-accent" />
          </div>
          <div>
            <p className="text-sm font-display font-semibold text-text-primary leading-none">
              AI Research Chat
            </p>
            <p className="text-[10px] font-mono text-mist mt-0.5 uppercase tracking-wider">
              Powered by Gemini
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-7 h-7 flex items-center justify-center rounded text-mist hover:text-text-primary hover:bg-surface transition-all"
          aria-label="Close chat panel"
        >
          <X size={15} />
        </button>
      </div>

      {/* Message list */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && !loading && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
            <div className="w-10 h-10 rounded-xl bg-panel border border-border flex items-center justify-center opacity-50">
              <MessageSquare size={18} className="text-mist" />
            </div>
            <p className="text-xs text-mist max-w-[220px]">
              Ask anything about your current research topic, gaps, or papers
            </p>
            {[
              'Summarize the key findings',
              'What are the main research gaps?',
              'Which papers should I read first?',
            ].map((q, i) => (
              <button
                key={i}
                onClick={() => sendMessage(q)}
                className="w-full text-left px-3 py-2 bg-surface border border-border rounded text-xs text-mist hover:border-accent/30 hover:text-accent transition-all"
              >
                "{q}"
              </button>
            ))}
          </div>
        )}

        {messages.map((msg, i) => {
          const isUser = msg.role === 'user'
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-2 ${isUser ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border
                  ${isUser
                    ? 'bg-accent/10 border-accent/30'
                    : 'bg-gold/10 border-gold/30'
                  }`}
              >
                {isUser
                  ? <User size={11} className="text-accent" />
                  : <Cpu size={11} className="text-gold" />
                }
              </div>
              <div
                className={`flex-1 rounded-lg px-3 py-2 text-xs leading-relaxed
                  ${isUser
                    ? 'bg-accent/10 border border-accent/20 text-text-primary'
                    : 'bg-surface border border-border text-text-primary'
                  }`}
              >
                {msg.content}
              </div>
            </motion.div>
          )
        })}

        {loading && (
          <div className="flex gap-2">
            <div className="w-6 h-6 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center shrink-0">
              <Cpu size={11} className="text-gold" />
            </div>
            <div className="px-3 py-2 bg-surface border border-border rounded-lg">
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-accent/50"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input bar */}
      <div className="px-4 py-3 border-t border-border shrink-0 bg-surface/50">
        <div className="flex gap-2 items-end">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask about this research..."
            rows={1}
            disabled={loading}
            className="flex-1 input-field resize-none text-xs py-2.5 min-h-[38px] max-h-24 overflow-y-auto leading-relaxed"
            onInput={e => {
              e.target.style.height = 'auto'
              e.target.style.height = Math.min(e.target.scrollHeight, 96) + 'px'
            }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className={`w-9 h-9 rounded flex items-center justify-center transition-all shrink-0
              ${input.trim() && !loading
                ? 'bg-accent text-void shadow-[0_0_12px_rgba(0,212,255,0.3)] hover:bg-white'
                : 'bg-panel border border-border text-mist cursor-not-allowed'
              }`}
          >
            <Send size={13} />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Main Dashboard Page ──────────────────────────────────────────────────────
export default function DashboardPage() {
  // ── Shared context ─────────────────────────────────────────────────────────
  const {
    results,
    loading,
    error,
    currentTopic,
    history,
    analyzeTopic,
    clearResults,
  } = useResearch()

  // ── Local UI state ─────────────────────────────────────────────────────────
  const [topic, setTopic] = useState('')
  const [maxResults, setMaxResults] = useState(5)
  const [showHistory, setShowHistory] = useState(false)

  // Right-panel chat state
  const [chatOpen, setChatOpen] = useState(false)
  const [chatPrompt, setChatPrompt] = useState(null)

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleAnalyze = async (e) => {
    e?.preventDefault()
    const trimmedTopic = topic.trim()
    if (!trimmedTopic || loading) return
    try {
      await analyzeTopic(trimmedTopic, maxResults)
      setShowHistory(false)
    } catch {
      // error is already set inside ResearchContext
    }
  }

  const handleHistoryClick = (item) => {
    setTopic(item.topic)
    analyzeTopic(item.topic, maxResults).catch(() => {})
    setShowHistory(false)
  }

  // Open the chat panel, optionally with a prefilled prompt
  const handleOpenChat = useCallback((prompt = null) => {
    setChatPrompt(prompt)
    setChatOpen(true)
  }, [])

  const handleCloseChat = useCallback(() => {
    setChatOpen(false)
    setChatPrompt(null)
  }, [])

  // "Explore with AI" from GapList — opens panel instead of navigating
  const handleResearchGap = useCallback((gap, keywords) => {
    const prompt = `Research this gap: ${gap}\n\nKeywords: ${keywords.join(', ')}\n\nSuggest future work and unexplored opportunities.`
    handleOpenChat(prompt)
  }, [handleOpenChat])

  // ── Derived display data ───────────────────────────────────────────────────
  const clusters = results?.clusters || []
  const papers   = results?.papers   || []
  const summary  = results?.analysis?.summary || results?.summary || ''
  const gapText  = results?.analysis?.gap_analysis || ''
  const insights = results?.analysis?.insights || results?.insights || []

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      {/* ── Main content (shifts left when chat panel opens) ────────────────── */}
      <motion.div
        className="flex-1 overflow-y-auto bg-gradient-to-b from-background to-panel/30"
        animate={{ marginRight: chatOpen ? 380 : 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">

          {/* Hero header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-accent/5 via-transparent to-transparent rounded-2xl" />
            <div className="relative flex items-start justify-between gap-4">
              <div>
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

              {/* AI Chat toggle — in the header, always visible */}
              <button
                onClick={() => chatOpen ? handleCloseChat() : handleOpenChat()}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-display font-semibold transition-all shrink-0
                  ${chatOpen
                    ? 'bg-accent/10 border-accent/40 text-accent shadow-[0_0_16px_rgba(0,212,255,0.15)]'
                    : 'bg-panel border-border text-mist hover:border-accent/40 hover:text-accent'
                  }`}
              >
                {chatOpen ? <X size={15} /> : <MessageSquare size={15} />}
                {chatOpen ? 'Close Chat' : 'AI Chat'}
                {!chatOpen && (
                  <ChevronRight size={13} className="opacity-60" />
                )}
              </button>
            </div>
          </motion.div>

          {/* Search section */}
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
                    className="btn-primary px-6 py-3 text-base flex items-center gap-2"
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
                      className="btn-ghost px-6 py-3 flex items-center gap-2"
                    >
                      <RefreshCw size={16} />
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Recent topics (collapsed by default) */}
              {history.length > 0 && !results && !loading && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setShowHistory(!showHistory)}
                    className="flex items-center gap-2 text-xs text-mist hover:text-accent transition-colors"
                  >
                    <History size={12} />
                    {showHistory
                      ? 'Hide recent topics'
                      : `Show ${history.length} recent topic${history.length > 1 ? 's' : ''}`}
                  </button>

                  <AnimatePresence>
                    {showHistory && (
                      <motion.div
                        key="history-pills"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-3 flex flex-wrap gap-2"
                      >
                        {history.map((item, i) => (
                          <button
                            key={i}
                            onClick={() => handleHistoryClick(item)}
                            className="inline-flex items-center gap-2 px-3 py-1.5 bg-panel border border-border rounded-lg hover:border-accent/40 hover:text-accent hover:bg-accent/5 transition-all text-sm group"
                          >
                            {item.topic}
                            <ArrowRight
                              size={12}
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                            />
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </form>
          </motion.div>

          {/* Loading spinner */}
          {loading && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="card p-12 text-center"
            >
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="w-20 h-20 border-2 border-accent/20 border-t-accent rounded-full animate-spin" />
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
              <div className="mt-6 flex justify-center gap-4">
                {['Fetching', 'Processing', 'Analyzing', 'Summarizing'].map(step => (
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

          {/* Empty state */}
          {!results && !loading && (
            <EmptyState
              icon={Search}
              title="Ready to explore research?"
              description="Enter a research topic above to discover papers, clusters, and knowledge gaps across academic literature."
            />
          )}

          {/* Results */}
          {results && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              {/* Topic banner row */}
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
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 text-xs text-mist">
                    <FileText size={12} />
                    <span>{papers.length} papers analyzed</span>
                  </div>
                  {/* Quick "Ask AI" shortcut — opens panel pre-filled */}
                  <button
                    onClick={() =>
                      handleOpenChat(`Summarize what I should know about: ${currentTopic}`)
                    }
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-accent/10 border border-accent/30 rounded text-xs text-accent hover:bg-accent/20 transition-all font-mono"
                  >
                    <MessageSquare size={11} />
                    Ask AI
                  </button>
                </div>
              </div>

              <StatsCards results={results} />

              {/* 2-column grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp size={16} className="text-accent" />
                    <h2 className="font-display font-semibold text-base text-text-primary">
                      Research Trends
                    </h2>
                  </div>
                  <TrendChart clusters={clusters} />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <PieChart size={16} className="text-accent" />
                    <h2 className="font-display font-semibold text-base text-text-primary">
                      Knowledge Gaps
                    </h2>
                  </div>
                  {/*
                    onResearchGap now opens the in-page chat panel
                    instead of navigating to /chat
                  */}
                  <GapList
                    clusters={clusters}
                    gapText={gapText}
                    onResearchGap={handleResearchGap}
                  />
                </div>
              </div>

              {/* Executive summary */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-accent" />
                  <h2 className="font-display font-semibold text-base text-text-primary">
                    Executive Summary
                  </h2>
                </div>
                <ResearchSummary summary={summary} papers={papers} />
              </div>

              {/* Key insights */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-accent" />
                  <h2 className="font-display font-semibold text-base text-text-primary">
                    Key Insights
                  </h2>
                </div>
                <InsightCards insights={insights} />
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* ── Right-side chat drawer (no page change) ────────────────────────── */}
      <AnimatePresence>
        {chatOpen && (
          <MiniChatPanel
            key="mini-chat"
            onClose={handleCloseChat}
            initialPrompt={chatPrompt}
          />
        )}
      </AnimatePresence>

      {/* Mobile backdrop — tap outside to close */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            key="chat-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseChat}
            className="fixed inset-0 z-30 bg-void/50 backdrop-blur-sm md:hidden"
          />
        )}
      </AnimatePresence>
    </>
  )
}
