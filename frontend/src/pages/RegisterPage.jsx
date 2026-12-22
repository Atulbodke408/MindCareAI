import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'
import { FaBrain, FaEye, FaEyeSlash } from 'react-icons/fa'

export default function RegisterPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'patient', phone: '', specialization: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = { ...form }
      if (form.role !== 'doctor') delete payload.specialization
      const res = await authAPI.register(payload)
      login(res.data.access_token, res.data.user)
      toast.success('Account created successfully!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900 via-primary-800 to-teal-800 p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FaBrain className="text-white text-2xl" />
          </div>
          <h1 className="text-3xl font-black text-white">Create Account</h1>
          <p className="text-primary-200 mt-2">Join the Alzheimer's AI Detection Platform</p>
        </div>

        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name *</label>
                <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                  className="input-field" placeholder="Dr. John Smith" required minLength={2} />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address *</label>
                <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                  className="input-field" placeholder="doctor@hospital.com" required />
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Password *</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} value={form.password}
                    onChange={e => setForm({...form, password: e.target.value})}
                    className="input-field pr-11" placeholder="Min. 6 characters" required minLength={6} />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPass ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Phone</label>
                <input type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                  className="input-field" placeholder="+91 9999999999" />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Role *</label>
                <div className="grid grid-cols-3 gap-3">
                  {['patient', 'doctor', 'admin'].map(role => (
                    <button key={role} type="button"
                      onClick={() => setForm({...form, role})}
                      className={`py-3 rounded-xl text-sm font-semibold border-2 transition-all capitalize
                        ${form.role === role ? 'bg-primary-600 border-primary-600 text-white shadow-lg' : 'border-slate-200 text-slate-600 hover:border-primary-300'}`}
                    >
                      {role === 'doctor' ? '👨‍⚕️ Doctor' : role === 'admin' ? '🛡️ Admin' : '🏥 Patient'}
                    </button>
                  ))}
                </div>
              </div>

              {form.role === 'doctor' && (
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Specialization</label>
                  <input type="text" value={form.specialization} onChange={e => setForm({...form, specialization: e.target.value})}
                    className="input-field" placeholder="e.g., Neurologist, Radiologist" />
                </div>
              )}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex justify-center">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                  Creating account...
                </span>
              ) : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-slate-600 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-semibold hover:text-primary-700">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
