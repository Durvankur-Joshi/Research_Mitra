import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { User, Cpu, AlertTriangle } from 'lucide-react'
import { formatDate } from '../../utils/formatters'
import SourceCard from './SourceCard'

export default function MessageBubble({ message }) {
  const { role, content, sources, timestamp } = message
  const isUser = role === 'user'
  const isError = role === 'error'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      {/* Avatar */}
      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border
        ${isUser
          ? 'bg-accent/10 border-accent/30'
          : isError
          ? 'bg-ember/10 border-ember/30'
          : 'bg-gold/10 border-gold/30'
        }`}
      >
        {isUser
          ? <User size={13} className="text-accent" />
          : isError
          ? <AlertTriangle size={13} className="text-ember" />
          : <Cpu size={13} className="text-gold" />
        }
      </div>

      {/* Bubble */}
      <div className={`flex-1 max-w-[80%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div className={`rounded-lg px-4 py-3 text-sm
          ${isUser
            ? 'bg-accent/10 border border-accent/20 text-text-primary'
            : isError
            ? 'bg-ember/5 border border-ember/20 text-ember'
            : 'bg-panel border border-border text-text-primary'
          }`}
        >
          {isUser ? (
            <p className="leading-relaxed">{content}</p>
          ) : (
            <div className="markdown-content">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
            </div>
          )}
        </div>

        {sources?.length > 0 && (
          <div className="w-full space-y-1 mt-1">
            <p className="text-xs font-mono text-mist">Sources:</p>
            <div className="flex flex-wrap gap-2">
              {sources.map((src, i) => <SourceCard key={i} url={src} index={i} />)}
            </div>
          </div>
        )}

        <span className="text-xs font-mono text-mist/50">{formatDate(timestamp)}</span>
      </div>
    </motion.div>
  )
}