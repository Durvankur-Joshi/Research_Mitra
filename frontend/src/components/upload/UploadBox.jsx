import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, X } from 'lucide-react'
import { formatBytes } from '../../utils/formatters'

export default function UploadBox({ onUpload, uploading }) {
  const [topic, setTopic] = useState('')
  const [pendingFile, setPendingFile] = useState(null)

  const onDrop = useCallback((accepted) => {
    if (accepted.length) setPendingFile(accepted[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024,
    disabled: uploading,
  })

  const handleUpload = () => {
    if (!pendingFile) return
    onUpload(pendingFile, topic || 'general')
    setPendingFile(null)
    setTopic('')
  }

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`relative border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-300
          ${isDragActive
            ? 'border-accent bg-accent/5 shadow-[0_0_30px_rgba(0,212,255,0.1)]'
            : 'border-border hover:border-accent/40 hover:bg-panel/50'
          }
          ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input {...getInputProps()} />

        <motion.div
          animate={isDragActive ? { scale: 1.05 } : { scale: 1 }}
          className="flex flex-col items-center gap-3"
        >
          <div className={`w-14 h-14 rounded-xl flex items-center justify-center border
            ${isDragActive ? 'bg-accent/10 border-accent/30' : 'bg-panel border-border'}`}>
            <Upload size={22} className={isDragActive ? 'text-accent' : 'text-mist'} />
          </div>
          <div>
            <p className="font-display font-600 text-text-primary">
              {isDragActive ? 'Drop PDF here' : 'Drag & drop PDF'}
            </p>
            <p className="text-xs text-mist mt-1">or click to browse — max 20 MB</p>
          </div>
        </motion.div>

        {isDragActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 rounded-xl bg-accent/5 border-2 border-accent pointer-events-none"
          />
        )}
      </div>

      <AnimatePresence>
        {pendingFile && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-4 bg-panel border border-border rounded-lg"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded bg-ember/10 border border-ember/30 flex items-center justify-center">
                <FileText size={14} className="text-ember" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-display font-600 text-text-primary truncate">{pendingFile.name}</p>
                <p className="text-xs text-mist">{formatBytes(pendingFile.size)}</p>
              </div>
              <button onClick={() => setPendingFile(null)} className="text-mist hover:text-ember">
                <X size={14} />
              </button>
            </div>

            <div className="mb-3">
              <label className="stat-label block mb-1.5">Topic Label (optional)</label>
              <input
                type="text"
                value={topic}
                onChange={e => setTopic(e.target.value)}
                placeholder="e.g. transformer-models"
                className="input-field"
              />
            </div>

            <button
              onClick={handleUpload}
              disabled={uploading}
              className="w-full btn-primary flex items-center justify-center gap-2"
            >
              {uploading
                ? <><div className="w-4 h-4 border-2 border-void/30 border-t-void rounded-full animate-spin" />Uploading...</>
                : <><Upload size={14} />Index PDF</>
              }
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}