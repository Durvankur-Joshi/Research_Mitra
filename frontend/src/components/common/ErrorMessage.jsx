import { AlertTriangle, X } from 'lucide-react'
import { motion } from 'framer-motion'

export default function ErrorMessage({ message, onDismiss }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="flex items-start gap-3 p-4 bg-ember/5 border border-ember/25 rounded-lg"
    >
      <AlertTriangle size={15} className="text-ember shrink-0 mt-0.5" />
      <p className="text-sm text-ember flex-1">{message}</p>
      {onDismiss && (
        <button onClick={onDismiss} className="text-ember/60 hover:text-ember">
          <X size={14} />
        </button>
      )}
    </motion.div>
  )
}