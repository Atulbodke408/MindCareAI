import { useState } from 'react'
import { Link } from 'react-router-dom'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'
import { FaBrain, FaEnvelope, FaArrowLeft } from 'react-icons/fa'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authAPI.forgotPassword({ email })
      setSent(true)
      toast.success('Reset link sent!')
    } catch {
      toast.error('Failed to send reset email')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900 to-teal-800 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FaBrain className="text-white text-2xl" />
          </div>
          <h1 className="text-3xl font-black text-white">Forgot Password</h1>
        </div>
        <div className="glass-card p-8">
          {sent ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaEnvelope className="text-teal-600 text-2xl" />
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">Check your email</h2>
              <p className="text-slate-500 mb-6">We sent a password reset link to <strong>{email}</strong></p>
              <Link to="/login" className="btn-primary">Back to Login</Link>
            </div>
          ) : (
            <>
              <p className="text-slate-500 mb-6">Enter your email address and we'll send you a reset link.</p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="relative">
                  <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                    className="input-field pl-11" placeholder="your@email.com" required />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full flex justify-center">
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
              <Link to="/login" className="flex items-center gap-2 text-primary-600 text-sm font-medium mt-4 hover:gap-3 transition-all">
                <FaArrowLeft /> Back to Login
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default ForgotPasswordPage

export function ResetPasswordPage() {
  const [token, setToken] = useState(new URLSearchParams(window.location.search).get('token') || '')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authAPI.resetPassword({ token, new_password: password })
      setDone(true)
      toast.success('Password reset successfully!')
    } catch {
      toast.error('Invalid or expired reset token')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900 to-teal-800 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FaBrain className="text-white text-2xl" />
          </div>
          <h1 className="text-3xl font-black text-white">Reset Password</h1>
        </div>
        <div className="glass-card p-8">
          {done ? (
            <div className="text-center">
              <div className="text-5xl mb-4">✅</div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">Password Reset!</h2>
              <p className="text-slate-500 mb-6">Your password has been reset successfully.</p>
              <Link to="/login" className="btn-primary">Go to Login</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Reset Token</label>
                <input type="text" value={token} onChange={e => setToken(e.target.value)}
                  className="input-field" placeholder="Enter reset token" required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">New Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                  className="input-field" placeholder="Min. 6 characters" required minLength={6} />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full flex justify-center">
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
              <Link to="/login" className="flex items-center gap-2 text-primary-600 text-sm font-medium hover:gap-3 transition-all">
                <FaArrowLeft /> Back to Login
              </Link>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
