import { motion } from 'framer-motion'
import { Upload, Info } from 'lucide-react'
import { useUpload } from '../hooks/useUpload'
import UploadBox from '../components/upload/UploadBox'
import UploadedFiles from '../components/upload/Uploadedfiles'

export default function UploadPage() {
  const { uploads, uploading, uploadFile, removeUpload } = useUpload()

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 py-8 space-y-8">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display font-800 text-2xl text-text-primary">PDF Upload</h1>
          <p className="text-sm text-mist mt-1">Index your PDFs into the vector database for semantic search</p>
        </motion.div>

        {/* Info banner */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex items-start gap-3 p-4 bg-accent/5 border border-accent/20 rounded-lg"
        >
          <Info size={14} className="text-accent shrink-0 mt-0.5" />
          <div className="text-xs text-mist leading-relaxed">
            <span className="text-accent font-mono">PDF only</span> &mdash; max 20 MB per file.
            Uploaded documents are chunked, embedded, and stored in Pinecone for retrieval.
            They become available in AI Chat immediately after indexing.
          </div>
        </motion.div>

        {/* Upload box */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <UploadBox onUpload={uploadFile} uploading={uploading} />
        </motion.div>

        {/* Upload queue */}
        {uploads.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <UploadedFiles uploads={uploads} onRemove={removeUpload} />
          </motion.div>
        )}

        {/* Empty hint */}
        {uploads.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col items-center gap-3 py-10 text-center opacity-40"
          >
            <Upload size={32} className="text-mist" />
            <p className="text-xs font-mono text-mist uppercase tracking-widest">No uploads yet</p>
          </motion.div>
        )}
      </div>
    </div>
  )
}