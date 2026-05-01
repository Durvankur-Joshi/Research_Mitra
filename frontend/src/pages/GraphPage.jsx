import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Network, Search, Loader2, RefreshCw, ArrowRight,
  History, Info, LayoutDashboard,
} from 'lucide-react'
import { useResearch } from '../hooks/useResearch'
import KnowledgeGraph from '../components/graph/KnowledgeGraph'
import ErrorMessage from '../components/common/ErrorMessage'
import EmptyState from '../components/common/Emptystate'

export default function GraphPage() {
  const navigate = useNavigate()
  const {
    results, loading, error,
    currentTopic, history,
    analyzeTopic, clearResults,
  } = useResearch()

  const [topic, setTopic] = useState('')
  const [maxResults, setMaxResults] = useState(10)

  /* ── Handlers ─────────────────────────────────────────────────────── */
  const handleAnalyze = async (e) => {
    e?.preventDefault()
    const t = topic.trim()
    if (!t || loading) return
    await analyzeTopic(t, maxResults).catch(() => {})
  }

  const handleHistoryClick = (item) => {
    setTopic(item.topic)
    analyzeTopic(item.topic, 10).catch(() => {})
  }

  /* ── Derived data ─────────────────────────────────────────────────── */
  const clusters   = results?.clusters ?? []
  // graphData is attached by researchService.analyzeTopic (via buildGraphData)
  // Fall back to empty structure if results came from context before the service was wired
  const graphData  = results?.graphData ?? { nodes: [], links: [] }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">

        {/* ── Page header ───────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start justify-between flex-wrap gap-4"
        >
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-8 h-8 rounded bg-signal/10 border border-signal/30 flex items-center justify-center">
                <Network size={16} className="text-signal" />
              </div>
              <h1 className="font-display font-800 text-2xl text-text-primary">
                Knowledge Graph
              </h1>
            </div>
            <p className="text-sm text-mist">
              Visualize how research clusters and papers interconnect
            </p>
          </div>

          {results && (
            <button
              onClick={() => navigate('/dashboard')}
              className="btn-ghost flex items-center gap-2 text-xs shrink-0"
            >
              <LayoutDashboard size={13} />
              View Dashboard
            </button>
          )}
        </motion.div>

        {/* ── Search bar ────────────────────────────────────────────── */}
        <motion.form
          onSubmit={handleAnalyze}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-3 items-end"
        >
          <div className="flex-1">
            <label className="stat-label block mb-1.5">Research Topic</label>
            <div className="relative">
              <Network size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-mist" />
              <input
                type="text"
                value={topic}
                onChange={e => setTopic(e.target.value)}
                placeholder="e.g. federated learning, CRISPR gene editing..."
                className="input-field pl-9"
                disabled={loading}
              />
            </div>
          </div>

          <div className="shrink-0">
            <label className="stat-label block mb-1.5">Max Papers</label>
            <select
              value={maxResults}
              onChange={e => setMaxResults(Number(e.target.value))}
              className="input-field w-24"
              disabled={loading}
            >
              {[5, 10, 15, 20].map(n => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={!topic.trim() || loading}
            className="btn-primary flex items-center gap-2 shrink-0 h-[42px]"
          >
            {loading ? (
              <><Loader2 size={14} className="animate-spin" /> Building…</>
            ) : (
              <><Search size={14} /> Build Graph</>
            )}
          </button>

          {results && (
            <button
              type="button"
              onClick={clearResults}
              className="btn-ghost flex items-center gap-2 shrink-0 h-[42px]"
            >
              <RefreshCw size={14} /> Clear
            </button>
          )}
        </motion.form>

        {/* ── Error ─────────────────────────────────────────────────── */}
        {error && <ErrorMessage message={error} />}

        {/* ── History pills (shown only before any results) ─────────── */}
        {!results && !loading && history.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center gap-2 mb-2">
              <History size={12} className="text-mist" />
              <p className="stat-label">Recent Topics</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {history.map((item, i) => (
                <button
                  key={i}
                  onClick={() => handleHistoryClick(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-panel border border-border
                             rounded hover:border-accent/40 hover:text-accent transition-all text-xs font-mono text-mist group"
                >
                  {item.topic}
                  <ArrowRight size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* ── Empty state ───────────────────────────────────────────── */}
        {!results && !loading && (
          <EmptyState
            icon={Network}
            title="No graph yet"
            description="Enter a research topic above to generate an interactive knowledge graph of clusters and papers."
          />
        )}

        {/* ── Loading skeleton ──────────────────────────────────────── */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center gap-4 py-24"
          >
            <div className="relative">
              <div className="w-12 h-12 border-2 border-border rounded-full" />
              <div className="w-12 h-12 border-2 border-signal border-t-transparent rounded-full animate-spin absolute inset-0" />
              <div className="w-12 h-12 border border-signal/20 rounded-full absolute inset-0 animate-pulse-slow" />
            </div>
            <div className="text-center">
              <p className="text-xs font-mono text-signal uppercase tracking-widest">
                Mapping knowledge clusters
              </p>
              <p className="text-xs text-mist mt-1">
                Fetching papers · Running K-Means · Building graph…
              </p>
            </div>
          </motion.div>
        )}

        {/* ── Results ───────────────────────────────────────────────── */}
        {results && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="space-y-6"
          >
            {/* Topic + stats badge row */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-signal animate-pulse" />
                <span className="text-xs font-mono text-signal uppercase tracking-widest">
                  Graph for:
                </span>
                <span className="text-sm font-display font-600 text-text-primary">
                  {currentTopic}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {[
                  { label: 'Clusters',  value: clusters.length,                      color: 'text-gold'   },
                  { label: 'Nodes',     value: graphData.nodes.length,               color: 'text-accent' },
                  { label: 'Edges',     value: graphData.links.length,               color: 'text-mist'   },
                  { label: 'Papers',    value: results?.papers?.length ?? 0,         color: 'text-signal' },
                ].map(({ label, value, color }) => (
                  <div
                    key={label}
                    className="px-2.5 py-1 bg-panel border border-border rounded text-xs font-mono"
                  >
                    <span className={`${color} font-600`}>{value}</span>
                    <span className="text-mist ml-1">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Info tip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex items-start gap-3 px-4 py-3 bg-accent/5 border border-accent/15 rounded-lg"
            >
              <Info size={13} className="text-accent shrink-0 mt-0.5" />
              <p className="text-xs text-mist leading-relaxed">
                <span className="text-accent font-mono">Click</span> any node to inspect it. 
                {' '}<span className="text-accent font-mono">Hover</span> to highlight connections.
                Use the controls top-right of the graph to zoom, fit, or reheat the simulation.
              </p>
            </motion.div>

            {/* The graph — full-width, tall */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15 }}
            >
              <KnowledgeGraph
                graphData={graphData}
                clusters={clusters}
              />
            </motion.div>

            {/* Cluster detail table */}
            {clusters.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="card"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Network size={14} className="text-signal" />
                  <h3 className="font-display font-600 text-text-primary text-sm">
                    Cluster Details
                  </h3>
                  <span className="tag tag-mature ml-auto">{clusters.length} clusters</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border">
                        {['#', 'Cluster', 'Status', 'Papers', 'Keywords'].map(h => (
                          <th
                            key={h}
                            className="text-left stat-label py-2 pr-4 font-normal"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {clusters.map((c, i) => {
                        const statusClass =
                          c.status === 'Gap'     ? 'tag-gap' :
                          c.status === 'Growing' ? 'tag-growing' :
                                                   'tag-mature'
                        return (
                          <tr
                            key={i}
                            className="border-b border-border/50 hover:bg-surface/50 transition-colors"
                          >
                            <td className="py-2.5 pr-4 font-mono text-mist">
                              {String(i + 1).padStart(2, '0')}
                            </td>
                            <td className="py-2.5 pr-4 font-display font-600 text-text-primary max-w-[180px] truncate">
                              {c.label || `Cluster ${i + 1}`}
                            </td>
                            <td className="py-2.5 pr-4">
                              <span className={`tag ${statusClass}`}>
                                {c.status || 'Mature'}
                              </span>
                            </td>
                            <td className="py-2.5 pr-4 font-mono text-text-primary">
                              {c.papers?.length ?? 0}
                            </td>
                            <td className="py-2.5">
                              <div className="flex flex-wrap gap-1">
                                {(c.keywords ?? []).slice(0, 3).map((kw, ki) => (
                                  <span
                                    key={ki}
                                    className="px-1.5 py-0.5 bg-border/50 rounded font-mono text-mist"
                                  >
                                    {kw}
                                  </span>
                                ))}
                                {(c.keywords?.length ?? 0) > 3 && (
                                  <span className="px-1.5 py-0.5 font-mono text-mist/50">
                                    +{c.keywords.length - 3}
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* Navigate to full dashboard for this topic */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex justify-center pb-4"
            >
              <button
                onClick={() => navigate('/dashboard')}
                className="btn-ghost flex items-center gap-2 text-xs"
              >
                <LayoutDashboard size={13} />
                See full analysis on Dashboard
                <ArrowRight size={12} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  )
}