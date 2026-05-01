import { motion, AnimatePresence } from 'framer-motion'
import { X, ExternalLink, FileText, Layers } from 'lucide-react'

export default function GraphNodeModal({ node, onClose }) {
  if (!node) return null

  const isCluster = node.type === 'cluster'

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 z-30 flex items-end sm:items-center justify-center p-4"
        onClick={onClose}
      >
        <div className="absolute inset-0 bg-void/70 backdrop-blur-sm" />
        <motion.div
          initial={{ scale: 0.92, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.92, y: 20 }}
          onClick={e => e.stopPropagation()}
          className="relative z-10 w-full max-w-md bg-panel border border-border rounded-xl p-5 shadow-2xl"
          style={{ boxShadow: `0 0 40px ${node.color}22` }}
        >
          {/* Header */}
          <div className="flex items-start gap-3 mb-4">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border"
              style={{ background: node.color + '15', borderColor: node.color + '40' }}
            >
              {isCluster
                ? <Layers size={14} style={{ color: node.color }} />
                : <FileText size={14} style={{ color: node.color }} />
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-mono uppercase tracking-widest mb-0.5"
                style={{ color: node.color + 'aa' }}>
                {isCluster ? 'Research Cluster' : 'Paper'}
              </p>
              <h3 className="font-display font-700 text-text-primary leading-snug">{node.label}</h3>
            </div>
            <button
              onClick={onClose}
              className="text-mist hover:text-text-primary transition-colors shrink-0"
            >
              <X size={16} />
            </button>
          </div>

          {/* Details */}
          <div className="space-y-3">
            {node.status && (
              <div className="flex items-center gap-2">
                <span className="stat-label">Status</span>
                <span className={`tag ${
                  node.status === 'Gap' ? 'tag-gap' : node.status === 'Growing' ? 'tag-growing' : 'tag-mature'
                }`}>
                  {node.status}
                </span>
              </div>
            )}

            {node.source && (
              <div>
                <p className="stat-label mb-1">Source</p>
                <a
                  href={node.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-accent hover:underline font-mono"
                >
                  <span className="truncate max-w-[280px]">{node.source}</span>
                  <ExternalLink size={10} />
                </a>
              </div>
            )}

            {node.clusterId && (
              <div>
                <p className="stat-label mb-1">Belongs To</p>
                <p className="text-xs font-mono text-mist">{node.clusterId.replace('cluster-', 'Cluster ')}</p>
              </div>
            )}
          </div>

          {/* Color bar */}
          <div
            className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-xl"
            style={{ background: `linear-gradient(90deg, transparent, ${node.color}, transparent)` }}
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}