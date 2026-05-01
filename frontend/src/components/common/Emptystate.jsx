import { motion } from 'framer-motion'

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-6 text-center"
    >
      {Icon && (
        <div className="w-14 h-14 rounded-xl bg-panel border border-border flex items-center justify-center mb-4 opacity-60">
          <Icon size={24} className="text-mist" />
        </div>
      )}
      <h3 className="font-display font-600 text-text-primary mb-1.5">{title}</h3>
      {description && <p className="text-sm text-mist max-w-xs">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  )
}