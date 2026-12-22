import { useState, useEffect } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { authAPI } from '../../services/api'
import {
  FaBrain, FaHome, FaUpload, FaHistory, FaUsers, FaFileAlt,
  FaHospital, FaComments, FaCog, FaShieldAlt, FaBell, FaSignOutAlt,
  FaBars, FaTimes, FaChevronDown, FaUserCircle
} from 'react-icons/fa'
import ChatbotWidget from '../chatbot/ChatbotWidget'

const navItems = [
  { path: '/dashboard', icon: FaHome, label: 'Dashboard', roles: ['admin', 'doctor', 'patient'] },
  { path: '/predict', icon: FaUpload, label: 'MRI Prediction', roles: ['admin', 'doctor', 'patient'] },
  { path: '/history', icon: FaHistory, label: 'History', roles: ['admin', 'doctor', 'patient'] },
  { path: '/patients', icon: FaUsers, label: 'Patients', roles: ['admin', 'doctor'] },
  { path: '/reports', icon: FaFileAlt, label: 'Reports', roles: ['admin', 'doctor', 'patient'] },
  { path: '/hospitals', icon: FaHospital, label: 'Nearby Hospitals', roles: ['admin', 'doctor', 'patient'] },
  { path: '/chatbot', icon: FaComments, label: 'AI Chatbot', roles: ['admin', 'doctor', 'patient'] },
  { path: '/admin', icon: FaShieldAlt, label: 'Admin Panel', roles: ['admin'] },
  { path: '/settings', icon: FaCog, label: 'Settings', roles: ['admin', 'doctor', 'patient'] },
]

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [showNotif, setShowNotif] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchNotifications = async () => {
    try {
      const res = await authAPI.getNotifications()
      setNotifications(res.data)
    } catch {}
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const unreadCount = notifications.filter(n => !n.read).length

  const filteredNav = navItems.filter(item => item.roles.includes(user?.role))

  const roleBadgeColor = {
    admin: 'bg-purple-100 text-purple-700',
    doctor: 'bg-teal-100 text-teal-700',
    patient: 'bg-blue-100 text-blue-700'
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30
        flex flex-col bg-white border-r border-slate-200 shadow-xl
        transition-all duration-300
        ${sidebarOpen ? 'w-64' : 'w-20'}
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-100">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-teal-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
            <FaBrain className="text-white text-lg" />
          </div>
          {sidebarOpen && (
            <div className="overflow-hidden">
              <p className="font-bold text-primary-800 text-sm leading-tight">Alzheimer's AI</p>
              <p className="text-xs text-slate-500">Detection System</p>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="ml-auto hidden lg:block text-slate-400 hover:text-slate-600 transition-colors"
          >
            <FaBars />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {filteredNav.map(({ path, icon: Icon, label }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''} ${!sidebarOpen ? 'justify-center px-3' : ''}`
              }
              title={!sidebarOpen ? label : undefined}
            >
              <Icon className="flex-shrink-0 text-base" />
              {sidebarOpen && <span className="truncate text-sm">{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        <div className="border-t border-slate-100 p-3">
          <div className={`flex items-center gap-3 px-2 py-2 rounded-xl ${!sidebarOpen ? 'justify-center' : ''}`}>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-teal-400 flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-sm">{user?.name?.[0]?.toUpperCase()}</span>
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800 truncate">{user?.name}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleBadgeColor[user?.role]}`}>
                  {user?.role}
                </span>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b border-slate-200 px-4 lg:px-6 py-4 flex items-center gap-4">
          <button
            className="lg:hidden text-slate-500 hover:text-slate-700"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <FaTimes /> : <FaBars />}
          </button>

          <div className="flex-1">
            <h2 className="text-sm font-medium text-slate-500">
              Welcome back, <span className="text-primary-700 font-semibold">{user?.name}</span>
            </h2>
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => { setShowNotif(!showNotif); setShowUserMenu(false) }}
              className="relative p-2 text-slate-500 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-colors"
            >
              <FaBell />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotif && (
              <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="font-semibold text-slate-800">Notifications</h3>
                  <span className="text-xs text-slate-500">{unreadCount} unread</span>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="text-center text-slate-500 py-8 text-sm">No notifications</p>
                  ) : (
                    notifications.slice(0, 8).map(n => (
                      <div key={n.id} className={`px-4 py-3 border-b border-slate-50 hover:bg-slate-50 ${!n.read ? 'bg-blue-50/50' : ''}`}>
                        <p className="text-sm font-medium text-slate-800">{n.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User menu */}
          <div className="relative">
            <button
              onClick={() => { setShowUserMenu(!showUserMenu); setShowNotif(false) }}
              className="flex items-center gap-2 p-2 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-teal-400 flex items-center justify-center">
                <span className="text-white font-bold text-sm">{user?.name?.[0]?.toUpperCase()}</span>
              </div>
              <FaChevronDown className="text-slate-400 text-xs" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-12 w-48 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden">
                <NavLink to="/settings" className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50" onClick={() => setShowUserMenu(false)}>
                  <FaCog /> Settings
                </NavLink>
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50">
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>

      {/* Floating Chatbot Widget */}
      <ChatbotWidget />
    </div>
  )
}
