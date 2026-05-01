import { motion } from 'framer-motion'
import { Bell, Search, Activity } from 'lucide-react'
import { useResearch } from '../../hooks/useResearch'

export default function Navbar({ title, subtitle }) {
  const { loading } = useResearch()

  return (
    <header className="h-14 border-b border-border bg-surface/80 backdrop-blur flex items-center px-6 gap-4 sticky top-0 z-20">
      {/* Title */}
      <div className="flex-1">
        <h1 className="font-display font-700 text-sm text-text-primary leading-none">{title}</h1>
        {subtitle && <p className="text-xs text-mist mt-0.5">{subtitle}</p>}
      </div>

      {/* Status indicator */}
      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-2 px-3 py-1.5 bg-accent/5 border border-accent/20 rounded"
        >
          <div className="w-3 h-3 border border-accent border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-mono text-accent">PROCESSING</span>
        </motion.div>
      )}

      {/* Activity */}
      <button className="w-8 h-8 flex items-center justify-center rounded hover:bg-panel text-mist hover:text-text-primary transition-colors relative">
        <Activity size={15} />
      </button>

      {/* Timestamp */}
      <div className="text-xs font-mono text-mist hidden md:block">
        {new Date().toLocaleTimeString('en-US', { hour12: false })}
      </div>
    </header>
  )
}