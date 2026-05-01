import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Cpu, Network, MessageSquare, Upload, Sparkles, Shield, Zap } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const FEATURES = [
  {
    icon: Sparkles,
    color: 'gold',
    title: 'AI Research Analysis',
    desc: 'Analyze any research topic with Gemini-powered summaries, cluster detection, and gap identification.',
  },
  {
    icon: MessageSquare,
    color: 'accent',
    title: 'Intelligent Chat',
    desc: 'Ask questions about your research corpus and get grounded answers with source citations.',
  },
  {
    icon: Upload,
    color: 'ember',
    title: 'PDF Indexing',
    desc: 'Upload PDFs and have them instantly embedded into a vector database for semantic search.',
  },
  {
    icon: Network,
    color: 'signal',
    title: 'Knowledge Graph',
    desc: 'Explore interactive 2D graphs showing how research clusters and papers interconnect.',
  },
]

const colorMap = {
  gold: { bg: 'bg-gold/5', border: 'border-gold/20', icon: 'text-gold', glow: '0 0 24px rgba(245,197,66,0.08)' },
  accent: { bg: 'bg-accent/5', border: 'border-accent/20', icon: 'text-accent', glow: '0 0 24px rgba(0,212,255,0.08)' },
  ember: { bg: 'bg-ember/5', border: 'border-ember/20', icon: 'text-ember', glow: '0 0 24px rgba(255,107,53,0.08)' },
  signal: { bg: 'bg-signal/5', border: 'border-signal/20', icon: 'text-signal', glow: '0 0 24px rgba(57,255,20,0.08)' },
}

export default function HomePage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  return (
    <div className="min-h-screen bg-void text-text-primary flex flex-col relative overflow-x-hidden">
      {/* Background grid */}
      <div className="absolute inset-0 grid-dots opacity-20 pointer-events-none" />

      {/* Navbar */}
      <header className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-accent/10 border border-accent/30 flex items-center justify-center animate-glow">
            <Cpu size={16} className="text-accent" />
          </div>
          <span className="font-display font-700 text-sm text-text-primary">AI Research Workspace</span>
        </div>
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <button onClick={() => navigate('/dashboard')} className="btn-primary flex items-center gap-2">
              Dashboard <ArrowRight size={14} />
            </button>
          ) : (
            <>
              <button onClick={() => navigate('/login')} className="btn-ghost">Sign In</button>
              <button onClick={() => navigate('/signup')} className="btn-primary flex items-center gap-2">
                Get Started <ArrowRight size={14} />
              </button>
            </>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-24 pb-20">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 mb-8 bg-accent/5 border border-accent/20 rounded-full"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-signal animate-pulse" />
          <span className="text-xs font-mono text-accent uppercase tracking-widest">Powered by Gemini & Tavily</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display font-800 text-5xl md:text-7xl leading-tight text-text-primary max-w-4xl"
        >
          Research Intelligence,{' '}
          <span className="text-gradient-accent">Amplified</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-mist text-lg max-w-xl leading-relaxed font-body"
        >
          Analyze research topics at scale, discover hidden gaps, chat with your paper corpus,
          and visualize knowledge as an interactive graph.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-wrap gap-4 justify-center"
        >
          <button
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/signup')}
            className="btn-primary flex items-center gap-2 px-7 py-3 text-base"
          >
            Start Researching <ArrowRight size={16} />
          </button>
          <button
            onClick={() => navigate('/login')}
            className="btn-ghost flex items-center gap-2 px-7 py-3 text-base"
          >
            Sign In
          </button>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-16 flex flex-wrap gap-8 justify-center"
        >
          {[
            { label: 'Papers Indexed', value: '10K+' },
            { label: 'Research Topics', value: '500+' },
            { label: 'AI Models', value: '3' },
          ].map(({ label, value }) => (
            <div key={label} className="text-center">
              <p className="font-display font-700 text-2xl text-text-primary">{value}</p>
              <p className="stat-label mt-0.5">{label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="relative z-10 px-6 pb-24 max-w-5xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {FEATURES.map(({ icon: Icon, color, title, desc }, i) => {
            const c = colorMap[color]
            return (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
                className={`${c.bg} border ${c.border} rounded-xl p-6 hover:scale-[1.01] transition-transform duration-300`}
                style={{ boxShadow: c.glow }}
              >
                <div className={`w-10 h-10 rounded-lg ${c.bg} border ${c.border} flex items-center justify-center mb-4`}>
                  <Icon size={18} className={c.icon} />
                </div>
                <h3 className="font-display font-700 text-text-primary mb-2">{title}</h3>
                <p className="text-sm text-mist leading-relaxed">{desc}</p>
              </motion.div>
            )
          })}
        </motion.div>
      </section>

      {/* CTA footer */}
      <section className="relative z-10 border-t border-border py-12 text-center">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <div className="flex items-center justify-center gap-2 mb-3">
            <Shield size={14} className="text-signal" />
            <span className="text-xs font-mono text-signal uppercase tracking-widest">Secure · Private · Fast</span>
          </div>
          <p className="text-mist text-sm mb-6 max-w-md mx-auto">
            Your research data stays private. Embeddings are stored in your own vector namespace.
          </p>
          <button
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/signup')}
            className="btn-primary inline-flex items-center gap-2"
          >
            <Zap size={14} /> Launch Workspace
          </button>
        </motion.div>
      </section>
    </div>
  )
}