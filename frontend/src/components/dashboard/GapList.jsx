import { motion, AnimatePresence } from 'framer-motion'
import { AlertCircle, TrendingUp, CheckCircle2, ExternalLink } from 'lucide-react'

const statusConfig = {
  Gap: { icon: AlertCircle, color: 'ember', label: 'Research Gap' },
  Growing: { icon: TrendingUp, color: 'signal', label: 'Emerging Area' },
  Mature: { icon: CheckCircle2, color: 'accent', label: 'Established' },
}

export default function GapList({ clusters = [], gapText = '' }) {
  const items = clusters.map((c, i) => ({
    id: i,
    label: c.label || `Cluster ${i + 1}`,
    status: c.status || 'Mature',
    papers: c.papers?.length || 0,
    keywords: c.keywords || [],
  }))

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2 }}
      className="card"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-display font-600 text-text-primary text-sm">Research Landscape</h3>
          <p className="text-xs text-mist mt-0.5">Gaps, growth areas, and mature clusters</p>
        </div>
      </div>

      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
        <AnimatePresence>
          {items.map(({ id, label, status, papers, keywords }) => {
            const cfg = statusConfig[status] || statusConfig.Mature
            const Icon = cfg.icon
            return (
              <motion.div
                key={id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: id * 0.05 }}
                className="flex items-start gap-3 p-3 bg-surface rounded border border-border hover:border-border/80 transition-colors"
              >
                <Icon size={14} className={`text-${cfg.color} shrink-0 mt-0.5`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm text-text-primary font-display font-600 truncate">{label}</p>
                    <span className={`tag tag-${status.toLowerCase() === 'gap' ? 'gap' : status.toLowerCase() === 'growing' ? 'growing' : 'mature'} shrink-0`}>
                      {cfg.label}
                    </span>
                  </div>
                  <p className="text-xs text-mist mt-0.5">{papers} papers indexed</p>
                  {keywords.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {keywords.slice(0, 3).map((kw, ki) => (
                        <span key={ki} className="px-1.5 py-0.5 bg-border/50 rounded text-xs font-mono text-mist">{kw}</span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {gapText && (
        <div className="mt-4 p-3 bg-ember/5 border border-ember/20 rounded">
          <p className="text-xs font-mono text-ember uppercase tracking-widest mb-1.5">AI Gap Analysis</p>
          <p className="text-xs text-mist leading-relaxed line-clamp-4">{gapText}</p>
        </div>
      )}
    </motion.div>
  )
}