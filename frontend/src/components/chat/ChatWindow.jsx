import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare } from 'lucide-react'
import MessageBubble from './MessageBubble'
import { InlineLoader } from '../common/Loader'

export default function ChatWindow({ messages, loading, onSuggest }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  if (!messages.length) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6">
        <div className="w-12 h-12 rounded-xl bg-panel border border-border flex items-center justify-center">
          <MessageSquare size={22} className="text-mist" />
        </div>
        <div className="text-center">
          <h3 className="font-display font-600 text-text-primary">Research Assistant</h3>
          <p className="text-sm text-mist mt-1 max-w-xs">
            Ask about any research topic. I'll retrieve relevant papers and synthesize answers.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2 w-full max-w-sm">
          {[
            'What are the main limitations of transformer models?',
            'Summarize recent advances in protein folding',
            'What research gaps exist in federated learning?',
          ].map((q, i) => (
            <button
              key={i}
              onClick={() => onSuggest?.(q)}
              className="text-left px-3 py-2 bg-panel border border-border rounded text-xs text-mist hover:border-accent/30 hover:text-accent transition-all"
            >
              "{q}"
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
      <AnimatePresence initial={false}>
        {messages.map((msg, i) => (
          <MessageBubble key={i} message={msg} />
        ))}
      </AnimatePresence>

      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex gap-3"
        >
          <div className="w-7 h-7 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center shrink-0">
            <span className="text-xs text-gold font-mono">AI</span>
          </div>
          <div className="px-4 py-3 bg-panel border border-border rounded-lg">
            <InlineLoader />
          </div>
        </motion.div>
      )}
      <div ref={bottomRef} />
    </div>
  )
}