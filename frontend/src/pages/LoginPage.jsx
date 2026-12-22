import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'
import { FaBrain, FaEye, FaEyeSlash, FaEnvelope, FaLock } from 'react-icons/fa'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authAPI.login(form)
      login(res.data.access_token, res.data.user)
      toast.success(`Welcome back, ${res.data.user.name}!`)
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Visual */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-primary-900 via-primary-800 to-teal-800 relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 bg-hero-pattern opacity-20" />
        <div className="relative text-white text-center max-w-md">
          <div className="w-20 h-20 bg-white/20 backdrop-blur rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl">
            <FaBrain className="text-4xl text-white" />
          </div>
          <h2 className="text-4xl font-black mb-4">Alzheimer's MRI AI</h2>
          <p className="text-primary-200 text-lg leading-relaxed mb-10">
            Advanced AI-powered brain MRI analysis for early Alzheimer's detection and staging.
          </p>
          <div className="grid grid-cols-2 gap-4">
            {[['94.7%', 'Accuracy'], ['<5s', 'Analysis Time'], ['4', 'Detection Classes'], ['100%', 'Secure']].map(([v, l]) => (
              <div key={l} className="bg-white/10 backdrop-blur border border-white/20 rounded-xl p-4">
                <div className="text-2xl font-black text-teal-300">{v}</div>
                <div className="text-primary-200 text-sm">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-teal-500 rounded-xl flex items-center justify-center">
              <FaBrain className="text-white" />
            </div>
            <span className="font-bold text-primary-800 text-xl">Alzheimer's AI</span>
          </div>

          <div className="glass-card p-8">
            <h1 className="text-2xl font-black text-slate-800 mb-2">Welcome back</h1>
            <p className="text-slate-500 mb-8">Sign in to your account to continue</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
                <div className="relative">
                  <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    className="input-field pl-11"
                    placeholder="doctor@hospital.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
                <div className="relative">
                  <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    className="input-field pl-11 pr-11"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPass ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-slate-600">
                  <input type="checkbox" className="rounded border-slate-300 text-primary-600" />
                  Remember me
                </label>
                <Link to="/forgot-password" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                  Forgot password?
                </Link>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full justify-center flex">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </span>
                ) : 'Sign In'}
              </button>
            </form>

            <p className="text-center text-slate-600 text-sm mt-6">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary-600 font-semibold hover:text-primary-700">
                Create account
              </Link>
            </p>
          </div>

          <p className="text-center text-xs text-slate-400 mt-6">
            For medical professionals. Not a substitute for clinical diagnosis.
          </p>
        </div>
      </div>
    </div>
  )
}
