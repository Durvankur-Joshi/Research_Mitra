import { motion } from 'framer-motion'

export default function Loader({ message = 'Processing...', size = 'md' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' }

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12">
      <div className="relative">
        <div className={`${sizes[size]} border-2 border-border rounded-full`} />
        <div className={`${sizes[size]} border-2 border-accent border-t-transparent rounded-full animate-spin absolute inset-0`} />
        <div className={`${sizes[size]} border border-accent/20 rounded-full absolute inset-0 animate-pulse-slow`} />
      </div>
      <p className="text-xs font-mono text-mist uppercase tracking-widest">{message}</p>
    </div>
  )
}

export function InlineLoader() {
  return (
    <span className="inline-flex items-center gap-1.5">
      {[0, 1, 2].map(i => (
        <motion.span
          key={i}
          className="w-1 h-1 rounded-full bg-accent"
          animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1, 0.8] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </span>
  )
}