import { motion } from 'framer-motion'
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'

export default function UploadProgress({ upload }) {
  const { name, progress, status, error } = upload

  return (
    <div className="p-3 bg-surface border border-border rounded-lg">
      <div className="flex items-center gap-2 mb-2">
        {status === 'done' && <CheckCircle2 size={14} className="text-signal shrink-0" />}
        {status === 'error' && <XCircle size={14} className="text-ember shrink-0" />}
        {status === 'uploading' && <Loader2 size={14} className="text-accent shrink-0 animate-spin" />}
        <span className="text-xs font-mono text-text-primary truncate">{name}</span>
        <span className="ml-auto text-xs font-mono text-mist shrink-0">{progress}%</span>
      </div>

      <div className="h-1 bg-border rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ ease: 'easeOut' }}
          className={`h-full rounded-full ${
            status === 'done' ? 'bg-signal' : status === 'error' ? 'bg-ember' : 'bg-accent'
          }`}
        />
      </div>

      {status === 'done' && (
        <p className="text-xs text-signal mt-1.5">Successfully indexed into vector DB</p>
      )}
      {status === 'error' && (
        <p className="text-xs text-ember mt-1.5">{error || 'Upload failed'}</p>
      )}
    </div>
  )
}