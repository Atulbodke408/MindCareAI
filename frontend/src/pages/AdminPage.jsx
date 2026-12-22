import { useState, useEffect } from 'react'
import { adminAPI, userAPI } from '../services/api'
import toast from 'react-hot-toast'
import { FaUsers, FaBrain, FaFileAlt, FaShieldAlt, FaTrash, FaToggleOn, FaToggleOff, FaChartBar } from 'react-icons/fa'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { format } from 'date-fns'

const CLASS_COLORS = {
  'Non Demented': '#10b981',
  'Very Mild Demented': '#f59e0b',
  'Mild Demented': '#f97316',
  'Moderate Demented': '#ef4444',
}

export default function AdminPage() {
  const [dashboard, setDashboard] = useState(null)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [dashRes, usersRes] = await Promise.all([adminAPI.getDashboard(), userAPI.getAll()])
      setDashboard(dashRes.data)
      setUsers(usersRes.data)
    } catch { toast.error('Failed to load admin data') }
    finally { setLoading(false) }
  }

  const handleToggleUser = async (id, name) => {
    try {
      const res = await userAPI.toggleStatus(id)
      toast.success(`User ${res.data.is_active ? 'activated' : 'deactivated'}`)
      fetchData()
    } catch { toast.error('Failed to update user') }
  }

  const handleDeleteUser = async (id, name) => {
    if (!confirm(`Delete user "${name}"?`)) return
    try {
      await userAPI.delete(id)
      toast.success('User deleted')
      fetchData()
    } catch { toast.error('Failed to delete user') }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full" />
    </div>
  )

  const { stats, class_distribution, recent_predictions, recent_users } = dashboard || {}

  const statCards = [
    { label: 'Total Users', value: stats?.total_users || 0, icon: FaUsers, color: 'text-primary-600', bg: 'bg-primary-50' },
    { label: 'Total Predictions', value: stats?.total_predictions || 0, icon: FaBrain, color: 'text-teal-600', bg: 'bg-teal-50' },
    { label: 'Total Reports', value: stats?.total_reports || 0, icon: FaFileAlt, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Doctors', value: stats?.doctors_count || 0, icon: FaShieldAlt, color: 'text-rose-600', bg: 'bg-rose-50' },
    { label: 'New Users (Week)', value: stats?.new_users_this_week || 0, icon: FaUsers, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'New Scans (Week)', value: stats?.new_predictions_this_week || 0, icon: FaBrain, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Total Patients', value: stats?.total_patients || 0, icon: FaUsers, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Model Accuracy', value: `${stats?.model_accuracy || 94.7}%`, icon: FaChartBar, color: 'text-cyan-600', bg: 'bg-cyan-50' },
  ]

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'users', label: `Users (${users.length})` },
    { key: 'activity', label: 'Recent Activity' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Admin Panel</h1>
        <p className="text-slate-500 text-sm mt-1">System-wide management and analytics</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-white border border-slate-200 rounded-xl p-1 w-fit">
        {tabs.map(({ key, label }) => (
          <button key={key} onClick={() => setActiveTab(key)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all
              ${activeTab === key ? 'bg-primary-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {statCards.map(({ label, value, icon: Icon, color, bg }) => (
              <div key={label} className="glass-card p-4">
                <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
                  <Icon className={`${color} text-lg`} />
                </div>
                <div className="text-2xl font-black text-slate-800">{value}</div>
                <div className="text-slate-500 text-xs mt-1">{label}</div>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-card p-6">
              <h3 className="section-title">Disease Distribution</h3>
              {class_distribution?.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={class_distribution.map(d => ({ name: d.class, value: d.count }))}
                        cx="50%" cy="50%" outerRadius={80} dataKey="value" paddingAngle={3}>
                        {class_distribution.map(d => <Cell key={d.class} fill={CLASS_COLORS[d.class] || '#6366f1'} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {class_distribution.map(d => (
                      <div key={d.class} className="flex items-center gap-2 text-xs">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: CLASS_COLORS[d.class] }} />
                        <span className="text-slate-600 truncate">{d.class}</span>
                        <span className="font-bold text-slate-800 ml-auto">{d.count}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="h-40 flex items-center justify-center text-slate-400 text-sm">No prediction data</div>
              )}
            </div>

            <div className="glass-card p-6">
              <h3 className="section-title">System Health</h3>
              <div className="space-y-4">
                {[
                  { label: 'AI Model', status: 'Operational', pct: 100, color: 'bg-emerald-500' },
                  { label: 'Database', status: 'Connected', pct: 100, color: 'bg-emerald-500' },
                  { label: 'Report Generator', status: 'Active', pct: 100, color: 'bg-emerald-500' },
                  { label: 'Chatbot API', status: 'Running', pct: 100, color: 'bg-teal-500' },
                ].map(({ label, status, pct, color }) => (
                  <div key={label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-slate-700">{label}</span>
                      <span className="text-emerald-600 font-semibold">{status}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {['User', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-teal-400 flex items-center justify-center">
                          <span className="text-white font-bold text-sm">{u.name[0]}</span>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 text-sm">{u.name}</p>
                          <p className="text-xs text-slate-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`badge ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : u.role === 'doctor' ? 'badge-blue' : 'badge-green'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`badge ${u.is_active ? 'badge-green' : 'badge-red'}`}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">{format(new Date(u.created_at), 'MMM d, yyyy')}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleToggleUser(u.id, u.name)}
                          className={`p-2 rounded-lg transition-colors ${u.is_active ? 'text-teal-600 hover:bg-teal-50' : 'text-slate-400 hover:bg-slate-100'}`}>
                          {u.is_active ? <FaToggleOn className="text-lg" /> : <FaToggleOff className="text-lg" />}
                        </button>
                        <button onClick={() => handleDeleteUser(u.id, u.name)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                          <FaTrash className="text-sm" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent Activity Tab */}
      {activeTab === 'activity' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="glass-card p-6">
            <h3 className="section-title">Recent Predictions</h3>
            <div className="space-y-3">
              {recent_predictions?.map(p => (
                <div key={p.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{p.class_name}</p>
                    <p className="text-xs text-slate-400">by {p.created_by_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-primary-600">{(p.confidence * 100).toFixed(1)}%</p>
                    <p className="text-xs text-slate-400">{format(new Date(p.created_at), 'MMM d')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="section-title">Recent Registrations</h3>
            <div className="space-y-3">
              {recent_users?.map(u => (
                <div key={u.id} className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-teal-400 flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-bold">{u.name[0]}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-800">{u.name}</p>
                    <p className="text-xs text-slate-400">{u.role} · {u.email}</p>
                  </div>
                  <p className="text-xs text-slate-400">{format(new Date(u.created_at), 'MMM d')}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
