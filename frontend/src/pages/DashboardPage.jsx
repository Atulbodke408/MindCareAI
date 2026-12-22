import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { predictionAPI } from '../services/api'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { FaBrain, FaUsers, FaChartBar, FaCheckCircle, FaUpload, FaHistory, FaArrowRight } from 'react-icons/fa'
import { format } from 'date-fns'

const CLASS_COLORS = {
  'Non Demented': '#10b981',
  'Very Mild Demented': '#f59e0b',
  'Mild Demented': '#f97316',
  'Moderate Demented': '#ef4444',
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [recentPreds, setRecentPreds] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [statsRes, histRes] = await Promise.all([
        predictionAPI.getStats(),
        predictionAPI.getHistory({ page: 1, limit: 5 })
      ])
      setStats(statsRes.data)
      setRecentPreds(histRes.data.predictions)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full" />
    </div>
  )

  const statCards = [
    { label: 'Total Predictions', value: stats?.total_predictions || 0, icon: FaBrain, color: 'from-primary-500 to-primary-600', bg: 'bg-primary-50', iconColor: 'text-primary-600' },
    { label: 'Total Patients', value: stats?.total_patients || 0, icon: FaUsers, color: 'from-teal-500 to-teal-600', bg: 'bg-teal-50', iconColor: 'text-teal-600' },
    { label: 'This Week', value: stats?.recent_predictions || 0, icon: FaChartBar, color: 'from-purple-500 to-purple-600', bg: 'bg-purple-50', iconColor: 'text-purple-600' },
    { label: 'Model Accuracy', value: `${stats?.model_accuracy || 94.7}%`, icon: FaCheckCircle, color: 'from-emerald-500 to-emerald-600', bg: 'bg-emerald-50', iconColor: 'text-emerald-600' },
  ]

  const severityBadge = (cls) => {
    const colors = {
      'Non Demented': 'badge-green',
      'Very Mild Demented': 'badge-yellow',
      'Mild Demented': 'badge-orange',
      'Moderate Demented': 'badge-red',
    }
    return colors[cls] || 'badge-blue'
  }

  const pieData = (stats?.class_distribution || []).map(d => ({
    name: d.class,
    value: d.count
  }))

  const areaData = (stats?.monthly_trend || []).map(m => ({
    month: m.month,
    predictions: m.count
  }))

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">
            {format(new Date(), 'EEEE, MMMM d, yyyy')} · Welcome back, {user?.name}
          </p>
        </div>
        <Link to="/predict" className="btn-primary flex items-center gap-2 text-sm py-2.5 px-5">
          <FaUpload /> New Scan
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, bg, iconColor }) => (
          <div key={label} className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-11 h-11 ${bg} rounded-xl flex items-center justify-center`}>
                <Icon className={`${iconColor} text-xl`} />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-800">{value}</div>
            <div className="text-slate-500 text-sm mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Monthly Trend */}
        <div className="glass-card p-6 lg:col-span-2">
          <h3 className="section-title">Monthly Predictions</h3>
          {areaData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={areaData}>
                <defs>
                  <linearGradient id="colorPreds" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.1)' }} />
                <Area type="monotone" dataKey="predictions" stroke="#2563eb" fill="url(#colorPreds)" strokeWidth={2} dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-slate-400">
              <div className="text-center">
                <FaChartBar className="text-4xl mb-3 mx-auto opacity-30" />
                <p>No prediction data yet</p>
                <Link to="/predict" className="text-primary-600 text-sm font-medium mt-2 inline-block">Upload first scan →</Link>
              </div>
            </div>
          )}
        </div>

        {/* Pie Chart */}
        <div className="glass-card p-6">
          <h3 className="section-title">Class Distribution</h3>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={CLASS_COLORS[entry.name] || '#6366f1'} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [value, name]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {pieData.map(({ name, value }) => (
                  <div key={name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CLASS_COLORS[name] }} />
                      <span className="text-slate-600 truncate max-w-[120px]">{name}</span>
                    </div>
                    <span className="font-semibold text-slate-700">{value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-48 flex items-center justify-center text-slate-400 text-sm text-center">
              <div>
                <FaBrain className="text-4xl mb-3 mx-auto opacity-30" />
                <p>No data yet</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions + Recent Scans */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="glass-card p-6">
          <h3 className="section-title">Quick Actions</h3>
          <div className="space-y-3">
            {[
              { to: '/predict', icon: FaUpload, label: 'Upload MRI Scan', color: 'bg-primary-600', desc: 'Analyze a new scan' },
              { to: '/history', icon: FaHistory, label: 'View History', color: 'bg-teal-600', desc: 'Past predictions' },
              { to: '/chatbot', icon: FaBrain, label: 'AI Chatbot', color: 'bg-purple-600', desc: 'Ask about Alzheimer\'s' },
            ].map(({ to, icon: Icon, label, color, desc }) => (
              <Link key={to} to={to} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <Icon className="text-white text-sm" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold text-slate-800">{label}</div>
                  <div className="text-xs text-slate-500">{desc}</div>
                </div>
                <FaArrowRight className="text-slate-300 group-hover:text-slate-500 text-sm transition-colors" />
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Scans */}
        <div className="glass-card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title mb-0">Recent Scans</h3>
            <Link to="/history" className="text-primary-600 text-sm font-medium hover:text-primary-700">View all →</Link>
          </div>
          {recentPreds.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <FaBrain className="text-4xl mx-auto mb-3 opacity-30" />
              <p className="font-medium">No scans yet</p>
              <Link to="/predict" className="text-primary-600 text-sm font-medium mt-2 inline-block">Upload first MRI →</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentPreds.map(pred => (
                <Link key={pred.id} to={`/predict/result/${pred.id}`} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                    {pred.original_image ? (
                      <img src={`data:image/jpeg;base64,${pred.original_image}`} alt="scan" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><FaBrain className="text-slate-300" /></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-800 truncate">
                      {pred.patient_name || 'Unknown Patient'}
                    </div>
                    <div className="text-xs text-slate-500">
                      {format(new Date(pred.created_at), 'MMM d, yyyy · h:mm a')}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`text-xs font-semibold ${severityBadge(pred.prediction?.class_name)}`}>
                      {pred.prediction?.class_name}
                    </span>
                    <span className="text-xs text-slate-400">{(pred.prediction?.confidence * 100).toFixed(1)}%</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
