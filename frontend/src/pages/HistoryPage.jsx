import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { predictionAPI } from '../services/api'
import { FaBrain, FaSearch, FaFilter, FaEye, FaCalendar } from 'react-icons/fa'
import { format } from 'date-fns'

const CLASS_BADGE = {
  'Non Demented': 'badge-green',
  'Very Mild Demented': 'badge-yellow',
  'Mild Demented': 'badge-orange',
  'Moderate Demented': 'badge-red',
}

export default function HistoryPage() {
  const [predictions, setPredictions] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  useEffect(() => {
    fetchHistory()
  }, [page, search, dateFrom, dateTo])

  const fetchHistory = async () => {
    setLoading(true)
    try {
      const res = await predictionAPI.getHistory({
        page,
        limit: 10,
        search,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
      })
      setPredictions(res.data.predictions)
      setTotal(res.data.total)
      setPages(res.data.pages)
    } catch {
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    setSearch(e.target.value)
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Prediction History</h1>
          <p className="text-slate-500 text-sm mt-1">{total} total predictions</p>
        </div>
        <Link to="/predict" className="btn-primary flex items-center gap-2 text-sm py-2.5 px-5">
          <FaBrain /> New Scan
        </Link>
      </div>

      {/* Filters */}
      <div className="glass-card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
            <input
              type="text"
              value={search}
              onChange={handleSearch}
              className="input-field pl-10"
              placeholder="Search by patient name or diagnosis..."
            />
          </div>
          <div className="flex gap-3">
            <div className="relative">
              <FaCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
              <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1) }}
                className="input-field pl-9 text-sm" />
            </div>
            <div className="relative">
              <FaCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
              <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1) }}
                className="input-field pl-9 text-sm" />
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
          </div>
        ) : predictions.length === 0 ? (
          <div className="text-center py-16">
            <FaBrain className="text-5xl text-slate-200 mx-auto mb-4" />
            <h3 className="text-slate-500 font-semibold mb-2">No predictions found</h3>
            <p className="text-slate-400 text-sm mb-6">Try adjusting your search or upload a new MRI scan</p>
            <Link to="/predict" className="btn-primary text-sm py-2.5 px-6 inline-flex">Upload MRI Scan</Link>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Scan</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Patient</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Diagnosis</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Confidence</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {predictions.map(pred => (
                    <tr key={pred.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-900 flex-shrink-0">
                          {pred.original_image ? (
                            <img src={`data:image/jpeg;base64,${pred.original_image}`} alt="scan"
                              className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <FaBrain className="text-slate-600" />
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-800 text-sm">
                          {pred.patient_name || <span className="text-slate-400 italic">No patient</span>}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">By {pred.created_by_name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`${CLASS_BADGE[pred.prediction?.class_name] || 'badge-blue'} text-xs`}>
                          {pred.prediction?.class_name}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-primary-500 rounded-full"
                              style={{ width: `${(pred.prediction?.confidence * 100).toFixed(0)}%` }} />
                          </div>
                          <span className="text-sm font-semibold text-slate-700">
                            {(pred.prediction?.confidence * 100).toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {format(new Date(pred.created_at), 'MMM d, yyyy')}
                        <div className="text-xs text-slate-400">{format(new Date(pred.created_at), 'h:mm a')}</div>
                      </td>
                      <td className="px-6 py-4">
                        <Link to={`/predict/result/${pred.id}`}
                          className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 text-sm font-medium">
                          <FaEye /> View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pages > 1 && (
              <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
                <p className="text-sm text-slate-500">Page {page} of {pages}</p>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium disabled:opacity-40 hover:bg-slate-50">
                    Previous
                  </button>
                  <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium disabled:opacity-40 hover:bg-slate-50">
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
