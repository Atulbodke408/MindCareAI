import { useState, useEffect } from 'react'
import { patientAPI } from '../services/api'
import toast from 'react-hot-toast'
import { FaUsers, FaPlus, FaSearch, FaEdit, FaTrash, FaTimes, FaUser } from 'react-icons/fa'
import { format } from 'date-fns'

const emptyForm = { name: '', age: '', gender: '', phone: '', email: '', address: '', medical_history: '', emergency_contact: '' }

export default function PatientsPage() {
  const [patients, setPatients] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchPatients() }, [page, search])

  const fetchPatients = async () => {
    setLoading(true)
    try {
      const res = await patientAPI.getAll({ page, limit: 10, search })
      setPatients(res.data.patients)
      setTotal(res.data.total)
      setPages(res.data.pages)
    } catch {} finally { setLoading(false) }
  }

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setShowModal(true) }
  const openEdit = (p) => {
    setForm({ name: p.name, age: p.age, gender: p.gender, phone: p.phone || '', email: p.email || '',
      address: p.address || '', medical_history: p.medical_history || '', emergency_contact: p.emergency_contact || '' })
    setEditingId(p.id)
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, age: parseInt(form.age) }
      if (editingId) {
        await patientAPI.update(editingId, payload)
        toast.success('Patient updated')
      } else {
        await patientAPI.create(payload)
        toast.success('Patient added')
      }
      setShowModal(false)
      fetchPatients()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Operation failed')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete patient "${name}"? This cannot be undone.`)) return
    try {
      await patientAPI.delete(id)
      toast.success('Patient deleted')
      fetchPatients()
    } catch { toast.error('Failed to delete') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Patients</h1>
          <p className="text-slate-500 text-sm mt-1">{total} registered patients</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm py-2.5 px-5">
          <FaPlus /> Add Patient
        </button>
      </div>

      {/* Search */}
      <div className="glass-card p-4">
        <div className="relative">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
          <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            className="input-field pl-10" placeholder="Search patients by name, email, phone..." />
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
          </div>
        ) : patients.length === 0 ? (
          <div className="text-center py-16">
            <FaUsers className="text-5xl text-slate-200 mx-auto mb-4" />
            <h3 className="text-slate-500 font-semibold mb-2">No patients found</h3>
            <button onClick={openCreate} className="btn-primary text-sm py-2.5 px-6 mt-4 inline-flex items-center gap-2">
              <FaPlus /> Add First Patient
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    {['Patient', 'Age/Gender', 'Contact', 'Medical History', 'Added', 'Actions'].map(h => (
                      <th key={h} className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {patients.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-teal-400 flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-sm">{p.name[0]}</span>
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800 text-sm">{p.name}</p>
                            <p className="text-xs text-slate-400">{p.email || 'No email'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-semibold text-slate-700">{p.age} yrs</p>
                        <p className="text-xs text-slate-400">{p.gender}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{p.phone || '-'}</td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-slate-600 max-w-xs truncate">{p.medical_history || <span className="text-slate-400 italic">None</span>}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">{format(new Date(p.created_at), 'MMM d, yyyy')}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEdit(p)}
                            className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                            <FaEdit className="text-sm" />
                          </button>
                          <button onClick={() => handleDelete(p.id, p.name)}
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
            {pages > 1 && (
              <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
                <p className="text-sm text-slate-500">Page {page} of {pages}</p>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm disabled:opacity-40 hover:bg-slate-50">Previous</button>
                  <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm disabled:opacity-40 hover:bg-slate-50">Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">{editingId ? 'Edit Patient' : 'Add New Patient'}</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-100">
                <FaTimes />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                    className="input-field" placeholder="Patient full name" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Age *</label>
                  <input type="number" value={form.age} onChange={e => setForm({...form, age: e.target.value})}
                    className="input-field" placeholder="Age" required min={0} max={120} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Gender *</label>
                  <select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})}
                    className="input-field" required>
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Phone</label>
                  <input type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                    className="input-field" placeholder="+91 9999999999" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
                  <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                    className="input-field" placeholder="patient@email.com" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Address</label>
                  <input type="text" value={form.address} onChange={e => setForm({...form, address: e.target.value})}
                    className="input-field" placeholder="Patient address" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Medical History</label>
                  <textarea value={form.medical_history} onChange={e => setForm({...form, medical_history: e.target.value})}
                    className="input-field resize-none" rows={2} placeholder="Relevant medical history, conditions, medications..." />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Emergency Contact</label>
                  <input type="text" value={form.emergency_contact} onChange={e => setForm({...form, emergency_contact: e.target.value})}
                    className="input-field" placeholder="Name & phone of emergency contact" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 flex justify-center">
                  {saving ? <div className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin" /> : editingId ? 'Update Patient' : 'Add Patient'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
