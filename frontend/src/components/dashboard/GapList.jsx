import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertCircle,
  TrendingUp,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react'

const statusConfig = {
  Gap: {
    icon: AlertCircle,
    color: 'ember',
    label: 'Research Gap',
  },
  Growing: {
    icon: TrendingUp,
    color: 'signal',
    label: 'Emerging Area',
  },
  Mature: {
    icon: CheckCircle2,
    color: 'accent',
    label: 'Established',
  },
}

export default function GapList({ clusters = [], gapText = '', onResearchGap }) {
  const items = clusters.map((c, i) => ({
    id: i,
    label: c.label || `Cluster ${i + 1}`,
    status: c.status || 'Mature',

    // papers array from backend
    papers: c.papers || [],

    // optional fields from backend
    keywords: c.keywords || [],
    gap_reason: c.gap_reason || '',
  }))

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2 }}
      className="card"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-display font-semibold text-text-primary text-sm">
            Research Landscape
          </h3>

          <p className="text-xs text-mist mt-0.5">
            Gaps, growth areas, and mature clusters
          </p>
        </div>
      </div>

      {/* Cluster List */}
      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
        <AnimatePresence>
          {items.map(
            ({
              id,
              label,
              status,
              papers,
              keywords,
              gap_reason,
            }) => {
              const cfg = statusConfig[status] || statusConfig.Mature
              const Icon = cfg.icon

              return (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: id * 0.05 }}
                  className="p-4 bg-surface rounded border border-border hover:border-border/80 transition-colors"
                >
                  {/* Top */}
                  <div className="flex items-start gap-3">
                    <Icon
                      size={15}
                      className={`text-${cfg.color} shrink-0 mt-0.5`}
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm text-text-primary font-display font-semibold truncate">
                          {label}
                        </p>

                        <span
                          className={`tag ${status.toLowerCase() === 'gap'
                            ? 'tag-gap'
                            : status.toLowerCase() === 'growing'
                              ? 'tag-growing'
                              : 'tag-mature'
                            } shrink-0`}
                        >
                          {cfg.label}
                        </span>
                      </div>

                      <p className="text-xs text-mist mt-0.5">
                        {papers.length} papers indexed
                      </p>

                      {/* Keywords */}
                      {keywords.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {keywords.slice(0, 4).map((kw, ki) => (
                            <span
                              key={ki}
                              className="px-1.5 py-0.5 bg-border/50 rounded text-xs font-mono text-mist"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Gap Reason */}
                      {gap_reason && (
                        <div className="mt-3 p-2 rounded bg-panel border border-border">
                          <p className="text-[11px] font-mono uppercase tracking-widest text-ember mb-1">
                            Gap Insight
                          </p>

                          <p className="text-xs text-mist leading-relaxed">
                            {gap_reason}
                          </p>
                        </div>
                      )}

                      {/* Papers */}
                      {papers.length > 0 && (
                        <div className="mt-3 space-y-2">
                          <p className="text-[11px] font-mono uppercase tracking-widest text-accent">
                            Supporting Papers
                          </p>

                          {papers.slice(0, 3).map((paper, pi) => (
                            <div
                              key={pi}
                              className="border border-border rounded p-2 bg-panel/60"
                            >
                              <p className="text-xs text-text-primary leading-relaxed">
                                {paper.title || 'Untitled Paper'}
                              </p>

                              {/* Source */}
                              {paper.source && (
                                <p className="text-[11px] text-mist mt-1">
                                  <a
                                    href={paper.source}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:text-accent transition-colors"
                                  >
                                    {paper.source}
                                  </a>
                                </p>
                              )}

                              {/* URL */}
                              {paper.url && (
                                <a
                                  href={paper.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] text-accent hover:underline mt-1"
                                >
                                  View Paper
                                  <ExternalLink size={10} />
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => onResearchGap(label, keywords)}
                      className="btn-primary text-xs mt-2"
                    >
                      Explore with AI
                    </button>
                  </div>
                </motion.div>
              )
            }
          )}
        </AnimatePresence>
      </div>

      {/* Overall Gap Summary */}
      {gapText && (
        <div className="mt-4 p-3 bg-ember/5 border border-ember/20 rounded">
          <p className="text-xs font-mono text-ember uppercase tracking-widest mb-1.5">
            AI Gap Analysis
          </p>

          <p className="text-xs text-mist leading-relaxed">
            {gapText}
          </p>
        </div>
      )}
    </motion.div>
  )
}