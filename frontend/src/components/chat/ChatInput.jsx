import { useState, useRef } from 'react'
import { Send, Mic } from 'lucide-react'

export default function ChatInput({ onSend, loading, placeholder = 'Ask a research question...' }) {
  const [value, setValue] = useState('')
  const ref = useRef(null)

  const handleSubmit = (e) => {
    e?.preventDefault()
    const trimmed = value.trim()
    if (!trimmed || loading) return
    onSend(trimmed)
    setValue('')
    ref.current?.focus()
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-2 p-4 border-t border-border bg-surface/80 backdrop-blur">
      <div className="flex-1 relative">
        <textarea
          ref={ref}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKey}
          placeholder={placeholder}
          rows={1}
          disabled={loading}
          className="input-field resize-none min-h-[44px] max-h-32 overflow-y-auto pr-4 py-3 leading-relaxed"
          style={{ height: 'auto' }}
          onInput={e => {
            e.target.style.height = 'auto'
            e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px'
          }}
        />
      </div>
      <button
        type="submit"
        disabled={!value.trim() || loading}
        className={`w-10 h-10 rounded flex items-center justify-center transition-all shrink-0
          ${value.trim() && !loading
            ? 'bg-accent text-void hover:bg-white shadow-[0_0_15px_rgba(0,212,255,0.3)] hover:shadow-[0_0_25px_rgba(0,212,255,0.5)]'
            : 'bg-panel border border-border text-mist cursor-not-allowed'
          }`}
      >
        {loading
          ? <div className="w-4 h-4 border-2 border-mist/30 border-t-mist rounded-full animate-spin" />
          : <Send size={15} />
        }
      </button>
    </form>
  )
}