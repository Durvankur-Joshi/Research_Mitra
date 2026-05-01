import { AnimatePresence, motion } from 'framer-motion'
import { FileText, Trash2, CheckCircle2, XCircle } from 'lucide-react'
import { formatBytes } from '../../utils/formatters'
import UploadProgress from './UploadProgress'

export default function UploadedFiles({ uploads, onRemove }) {
  if (!uploads.length) return null

  return (
    <div className="card">
      <h3 className="font-display font-600 text-text-primary text-sm mb-3">Upload Queue</h3>
      <div className="space-y-2">
        <AnimatePresence>
          {uploads.map((upload) => (
            <motion.div
              key={upload.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="relative"
            >
              <UploadProgress upload={upload} />
              {(upload.status === 'done' || upload.status === 'error') && (
                <button
                  onClick={() => onRemove(upload.id)}
                  className="absolute top-2 right-2 text-mist/50 hover:text-ember"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}