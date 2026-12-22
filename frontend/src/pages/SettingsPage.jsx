import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'
import { FaUser, FaLock, FaBell, FaPalette, FaSave } from 'react-icons/fa'

export default function SettingsPage() {
  const { user, updateUser } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '', specialization: user?.specialization || '' })
  const [passwords, setPasswords] = useState({ current_password: '', new_password: '', confirm_password: '' })
  const [saving, setSaving] = useState(false)

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await authAPI.updateProfile(profile)
      updateUser(res.data.user)
      toast.success('Profile updated successfully!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed')
    } finally { setSaving(false) }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passwords.new_password !== passwords.confirm_password) {
      toast.error('New passwords do not match')
      return
    }
    setSaving(true)
    try {
      await authAPI.changePassword({ current_password: passwords.current_password, new_password: passwords.new_password })
      toast.success('Password changed successfully!')
      setPasswords({ current_password: '', new_password: '', confirm_password: '' })
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to change password')
    } finally { setSaving(false) }
  }

  const tabs = [
    { key: 'profile', icon: FaUser, label: 'Profile' },
    { key: 'security', icon: FaLock, label: 'Security' },
    { key: 'notifications', icon: FaBell, label: 'Notifications' },
  ]

  const roleBadge = { admin: 'bg-purple-100 text-purple-700', doctor: 'bg-teal-100 text-teal-700', patient: 'bg-blue-100 text-blue-700' }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="page-title">Settings</h1>
        <p className="text-slate-500 text-sm mt-1">Manage your account preferences</p>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="glass-card p-4 h-fit">
          {/* Avatar */}
          <div className="text-center mb-6 pb-4 border-b border-slate-100">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-teal-400 flex items-center justify-center mx-auto mb-3 shadow-lg">
              <span className="text-white font-black text-2xl">{user?.name?.[0]?.toUpperCase()}</span>
            </div>
            <p className="font-bold text-slate-800 text-sm">{user?.name}</p>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleBadge[user?.role]}`}>{user?.role}</span>
          </div>

          {tabs.map(({ key, icon: Icon, label }) => (
            <button key={key} onClick={() => setActiveTab(key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all mb-1
                ${activeTab === key ? 'bg-primary-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
              <Icon className="text-sm" /> {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {activeTab === 'profile' && (
            <div className="glass-card p-6">
              <h2 className="text-lg font-bold text-slate-800 mb-6">Profile Information</h2>
              <form onSubmit={handleProfileSave} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
                  <input type="text" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})}
                    className="input-field" placeholder="Your full name" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
                  <input type="email" value={user?.email} className="input-field opacity-60" disabled />
                  <p className="text-xs text-slate-400 mt-1">Email cannot be changed</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Phone</label>
                  <input type="tel" value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})}
                    className="input-field" placeholder="+91 9999999999" />
                </div>
                {user?.role === 'doctor' && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Specialization</label>
                    <input type="text" value={profile.specialization} onChange={e => setProfile({...profile, specialization: e.target.value})}
                      className="input-field" placeholder="e.g., Neurologist" />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Role</label>
                  <div className="input-field opacity-60 capitalize">{user?.role}</div>
                  <p className="text-xs text-slate-400 mt-1">Contact admin to change role</p>
                </div>
                <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                  {saving ? <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" /> : <FaSave />}
                  Save Changes
                </button>
              </form>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="glass-card p-6">
              <h2 className="text-lg font-bold text-slate-800 mb-6">Change Password</h2>
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Current Password</label>
                  <input type="password" value={passwords.current_password}
                    onChange={e => setPasswords({...passwords, current_password: e.target.value})}
                    className="input-field" placeholder="Enter current password" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">New Password</label>
                  <input type="password" value={passwords.new_password}
                    onChange={e => setPasswords({...passwords, new_password: e.target.value})}
                    className="input-field" placeholder="Min. 6 characters" required minLength={6} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Confirm New Password</label>
                  <input type="password" value={passwords.confirm_password}
                    onChange={e => setPasswords({...passwords, confirm_password: e.target.value})}
                    className="input-field" placeholder="Confirm new password" required />
                </div>
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
                  <p className="font-semibold mb-1">Password Requirements:</p>
                  <ul className="space-y-1 text-xs">
                    <li>• Minimum 6 characters</li>
                    <li>• Mix of letters and numbers recommended</li>
                    <li>• Avoid using personal information</li>
                  </ul>
                </div>
                <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                  {saving ? <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" /> : <FaLock />}
                  Change Password
                </button>
              </form>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="glass-card p-6">
              <h2 className="text-lg font-bold text-slate-800 mb-6">Notification Preferences</h2>
              <div className="space-y-4">
                {[
                  { label: 'Prediction Complete', desc: 'Get notified when MRI analysis is done', default: true },
                  { label: 'Report Generated', desc: 'Alert when PDF reports are ready', default: true },
                  { label: 'New Patient Added', desc: 'Notification when a patient is registered', default: false },
                  { label: 'System Updates', desc: 'Important system maintenance alerts', default: true },
                ].map(({ label, desc, default: def }) => {
                  const [enabled, setEnabled] = useState(def)
                  return (
                    <div key={label} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50">
                      <div>
                        <p className="font-semibold text-slate-800 text-sm">{label}</p>
                        <p className="text-slate-500 text-xs mt-0.5">{desc}</p>
                      </div>
                      <button onClick={() => setEnabled(!enabled)}
                        className={`w-11 h-6 rounded-full transition-all duration-300 relative flex-shrink-0 ${enabled ? 'bg-primary-600' : 'bg-slate-200'}`}>
                        <div className={`w-5 h-5 bg-white rounded-full shadow-md absolute top-0.5 transition-all duration-300 ${enabled ? 'left-5' : 'left-0.5'}`} />
                      </button>
                    </div>
                  )
                })}
              </div>
              <button onClick={() => toast.success('Preferences saved!')} className="btn-primary mt-6 flex items-center gap-2">
                <FaSave /> Save Preferences
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
