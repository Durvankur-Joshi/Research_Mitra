import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, MessageSquare, Upload, Network,
  LogOut, User, Cpu, ChevronRight,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useResearch } from '../../hooks/useResearch'

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, desc: 'Overview & Insights' },
  { path: '/chat', label: 'AI Chat', icon: MessageSquare, desc: 'Ask questions' },
  { path: '/upload', label: 'PDF Upload', icon: Upload, desc: 'Index your PDFs' },
  { path: '/graph', label: 'Knowledge Graph', icon: Network, desc: 'Visual map' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const { currentTopic, loading } = useResearch()
  const location = useLocation()

  return (
    <aside className="w-60 min-h-screen bg-surface border-r border-border flex flex-col relative overflow-hidden">
      {/* Background grid */}
      <div className="absolute inset-0 grid-dots opacity-30 pointer-events-none" />

      {/* Logo */}
      <div className="relative px-5 py-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded flex items-center justify-center bg-accent/10 border border-accent/30 animate-glow">
            <Cpu size={16} className="text-accent" />
          </div>
          <div>
            <p className="font-display font-700 text-sm text-text-primary leading-none">AI Research</p>
            <p className="font-mono text-xs text-mist leading-tight mt-0.5">Workspace v1.0</p>
          </div>
        </div>

        {/* Status dot */}
        <div className="flex items-center gap-1.5 mt-3">
          <span className="w-1.5 h-1.5 rounded-full bg-signal animate-pulse" />
          <span className="text-xs font-mono text-signal">SYSTEM ONLINE</span>
        </div>
      </div>

      {/* Current topic indicator */}
      {currentTopic && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative mx-3 mt-3 px-3 py-2 bg-accent/5 border border-accent/20 rounded"
        >
          <p className="text-xs font-mono text-mist uppercase tracking-wider">Active Topic</p>
          <p className="text-xs text-accent font-display font-600 truncate mt-0.5">{currentTopic}</p>
          {loading && (
            <div className="absolute right-2 top-2 w-3 h-3 border border-accent border-t-transparent rounded-full animate-spin" />
          )}
        </motion.div>
      )}

      {/* Nav */}
      <nav className="relative flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ path, label, icon: Icon, desc }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3 py-2.5 rounded transition-all duration-200 relative overflow-hidden
               ${isActive
                 ? 'bg-accent/10 border border-accent/25 text-accent'
                 : 'text-mist hover:text-text-primary hover:bg-panel border border-transparent'
               }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="sidebar-indicator"
                    className="absolute left-0 top-0 bottom-0 w-0.5 bg-accent"
                  />
                )}
                <Icon size={16} className={isActive ? 'text-accent' : 'text-mist group-hover:text-text-primary'} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-display font-600 leading-none">{label}</p>
                  <p className="text-xs text-mist leading-tight mt-0.5">{desc}</p>
                </div>
                {isActive && <ChevronRight size={12} className="text-accent shrink-0" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="relative px-3 pb-4 border-t border-border pt-3 space-y-1">
        <div className="flex items-center gap-2.5 px-3 py-2 rounded">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent/30 to-gold/30 border border-border flex items-center justify-center">
            <User size={13} className="text-mist" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-mono text-text-primary truncate">{user?.email || 'researcher'}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded text-mist hover:text-ember hover:bg-ember/5 transition-all duration-200 group"
        >
          <LogOut size={14} />
          <span className="text-xs font-display">Sign Out</span>
        </button>
      </div>
    </aside>
  )
}