import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, CheckCircle } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import ErrorMessage from '../common/ErrorMessage'

export default function SignupForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const { signup } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setError(null)
    setLoading(true)
    try {
      await signup(email, password)
      setSuccess(true)
      setTimeout(() => navigate('/login'), 3000)
    } catch (err) {
      setError(err.response?.data?.detail || 'Signup failed.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-4 py-8 text-center"
      >
        <div className="w-12 h-12 rounded-full bg-signal/10 border border-signal/30 flex items-center justify-center">
          <CheckCircle size={24} className="text-signal" />
        </div>
        <div>
          <h3 className="font-display font-700 text-text-primary">Account Created</h3>
          <p className="text-sm text-mist mt-1">Check your email to verify, then log in.</p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      {error && <ErrorMessage message={error} onDismiss={() => setError(null)} />}

      <div>
        <label className="stat-label block mb-1.5">Email</label>
        <div className="relative">
          <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-mist" />
          <input type="email" value={email} onChange={e => setEmail(e.target.value)}
            placeholder="researcher@lab.ai" className="input-field pl-9" required />
        </div>
      </div>

      <div>
        <label className="stat-label block mb-1.5">Password</label>
        <div className="relative">
          <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-mist" />
          <input type={showPass ? 'text' : 'password'} value={password}
            onChange={e => setPassword(e.target.value)} placeholder="Min 8 characters"
            className="input-field pl-9 pr-10" required minLength={8} />
          <button type="button" onClick={() => setShowPass(!showPass)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-mist hover:text-text-primary">
            {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
      </div>

      <div>
        <label className="stat-label block mb-1.5">Confirm Password</label>
        <div className="relative">
          <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-mist" />
          <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)}
            placeholder="Repeat password" className="input-field pl-9" required />
        </div>
      </div>

      <button type="submit" disabled={loading}
        className="w-full btn-primary flex items-center justify-center gap-2 mt-2">
        {loading
          ? <div className="w-4 h-4 border-2 border-void/30 border-t-void rounded-full animate-spin" />
          : 'Create Account'
        }
      </button>

      <p className="text-center text-xs text-mist">
        Already have one?{' '}
        <Link to="/login" className="text-accent hover:underline">Sign in</Link>
      </p>
    </motion.form>
  )
}