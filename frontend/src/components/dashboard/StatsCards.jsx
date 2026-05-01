import { motion } from 'framer-motion'
import { FileText, Layers, AlertCircle, TrendingUp } from 'lucide-react'

export default function StatsCards({ results }) {
  const papers = results?.papers?.length || 0
  const clusters = results?.clusters?.length || 0
  const gaps = results?.analysis?.gaps?.length || 0
  const growing = results?.analysis?.growing_areas?.length || 0

  const stats = [
    { label: 'Papers Found', value: papers, icon: FileText, color: 'accent', change: 'from Tavily' },
    { label: 'Clusters', value: clusters, icon: Layers, color: 'gold', change: 'K-Means' },
    { label: 'Research Gaps', value: gaps, icon: AlertCircle, color: 'ember', change: 'detected' },
    { label: 'Growing Areas', value: growing, icon: TrendingUp, color: 'signal', change: 'emerging' },
  ]

  const colorMap = {
    accent: { bg: 'bg-accent/5', border: 'border-accent/20', icon: 'text-accent', glow: '0 0 20px rgba(0,212,255,0.1)' },
    gold: { bg: 'bg-gold/5', border: 'border-gold/20', icon: 'text-gold', glow: '0 0 20px rgba(245,197,66,0.1)' },
    ember: { bg: 'bg-ember/5', border: 'border-ember/20', icon: 'text-ember', glow: '0 0 20px rgba(255,107,53,0.1)' },
    signal: { bg: 'bg-signal/5', border: 'border-signal/20', icon: 'text-signal', glow: '0 0 20px rgba(57,255,20,0.1)' },
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map(({ label, value, icon: Icon, color, change }, i) => {
        const c = colorMap[color]
        return (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`${c.bg} border ${c.border} rounded-lg p-4 relative overflow-hidden`}
            style={{ boxShadow: c.glow }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`w-8 h-8 rounded flex items-center justify-center ${c.bg} border ${c.border}`}>
                <Icon size={15} className={c.icon} />
              </div>
            </div>
            <p className="stat-value">{value}</p>
            <p className="stat-label mt-1">{label}</p>
            <p className={`text-xs font-mono ${c.icon} opacity-60 mt-0.5`}>{change}</p>

            {/* Decorative corner */}
            <div className={`absolute -bottom-3 -right-3 w-12 h-12 rounded-full ${c.bg} border ${c.border} opacity-40`} />
          </motion.div>
        )
      })}
    </div>
  )
}