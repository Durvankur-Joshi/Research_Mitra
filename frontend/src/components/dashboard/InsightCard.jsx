import { motion } from 'framer-motion'
import { Lightbulb, ArrowUpRight } from 'lucide-react'

export default function InsightCards({ insights = [] }) {
  if (!insights.length) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
      className="card"
    >
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb size={14} className="text-gold" />
        <h3 className="font-display font-600 text-text-primary text-sm">Key Insights</h3>
      </div>

      <div className="grid gap-3">
        {insights.slice(0, 4).map((insight, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 + i * 0.07 }}
            className="flex items-start gap-3 p-3 bg-surface rounded border border-border"
          >
            <span className="font-mono text-xs text-gold/60 mt-0.5 shrink-0">{String(i + 1).padStart(2, '0')}</span>
            <p className="text-sm text-text-primary leading-relaxed">
              {typeof insight === 'string' ? insight : insight.text || JSON.stringify(insight)}
            </p>
            <ArrowUpRight size={12} className="text-mist shrink-0 mt-1" />
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}