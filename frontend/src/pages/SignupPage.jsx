import { Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Cpu } from 'lucide-react'
import SignupForm from '../components/auth/SignupForm'
import { useAuth } from '../hooks/useAuth'

export default function SignupPage() {
  const { isAuthenticated, loading } = useAuth()

  if (loading) return null
  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  return (
    <div className="min-h-screen bg-void flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 grid-dots opacity-20 pointer-events-none" />
      <div className="absolute top-1/3 right-1/3 w-72 h-72 bg-gold/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/3 left-1/3 w-72 h-72 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-sm"
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-gold/10 border border-gold/30 flex items-center justify-center mb-4">
            <Cpu size={22} className="text-gold" />
          </div>
          <h1 className="font-display font-800 text-2xl text-text-primary">Create account</h1>
          <p className="text-sm text-mist mt-1">Join the AI Research Workspace</p>
        </div>

        {/* Card */}
        <div className="bg-panel border border-border rounded-xl p-6 shadow-2xl">
          <SignupForm />
        </div>

        <p className="text-center text-xs text-mist mt-6">
          AI Research Workspace &mdash; v1.0
        </p>
      </motion.div>
    </div>
  )
}