import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { predictionAPI, reportAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { FaDownload, FaPrint, FaArrowLeft, FaBrain, FaFilePdf, FaStickyNote, FaCheckCircle } from 'react-icons/fa'
import { MdBiotech } from 'react-icons/md'
import { format } from 'date-fns'

const CLASS_COLORS = {
  'Non Demented': '#10b981',
  'Very Mild Demented': '#f59e0b',
  'Mild Demented': '#f97316',
  'Moderate Demented': '#ef4444',
}

const SEVERITY_CONFIG = {
  0: { label: 'Normal', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200', badge: 'badge-green' },
  1: { label: 'Very Mild', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200', badge: 'badge-yellow' },
  2: { label: 'Mild', color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200', badge: 'badge-orange' },
  3: { label: 'Moderate', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', badge: 'badge-red' },
}

export default function PredictionResultPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(true)
  const [note, setNote] = useState('')
  const [savingNote, setSavingNote] = useState(false)
  const [generatingPdf, setGeneratingPdf] = useState(false)
  const [activeImage, setActiveImage] = useState('original')

  useEffect(() => {
    fetchPrediction()
  }, [id])

  const fetchPrediction = async () => {
    try {
      const res = await predictionAPI.getById(id)
      setPrediction(res.data)
    } catch {
      toast.error('Failed to load prediction')
    } finally {
      setLoading(false)
    }
  }

  const handleAddNote = async () => {
    if (!note.trim()) return
    setSavingNote(true)
    try {
      await predictionAPI.addNote({ prediction_id: id, note })
      toast.success('Note added successfully')
      setNote('')
      fetchPrediction()
    } catch {
      toast.error('Failed to add note')
    } finally {
      setSavingNote(false)
    }
  }

  const handleDownloadPDF = async () => {
    setGeneratingPdf(true)
    try {
      const res = await reportAPI.generate({ prediction_id: id, patient_id: prediction.patient_id })
      const blob = new Blob([res.data], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `alzheimer_report_${id.slice(-8)}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('PDF report downloaded!')
    } catch {
      toast.error('Failed to generate PDF')
    } finally {
      setGeneratingPdf(false)
    }
  }

  const handlePrint = () => window.print()

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full" />
    </div>
  )
  if (!prediction) return <div className="text-center py-20 text-slate-500">Prediction not found</div>

  const { prediction: pred, doctor_notes = [] } = prediction
  const severity = SEVERITY_CONFIG[pred.severity_level] || SEVERITY_CONFIG[0]

  const probData = Object.entries(pred.probabilities || {}).map(([name, value]) => ({
    name: name.replace(' Demented', '').replace('Non ', 'Non-'),
    fullName: name,
    value: parseFloat((value * 100).toFixed(1)),
    color: CLASS_COLORS[name]
  }))

  const imageOptions = [
    { key: 'original', label: 'Original MRI', data: prediction.original_image },
    { key: 'preprocessed', label: 'Preprocessed', data: prediction.preprocessed_image },
    { key: 'gradcam', label: 'Grad-CAM', data: prediction.gradcam_image },
  ].filter(o => o.data)

  const currentImage = imageOptions.find(o => o.key === activeImage) || imageOptions[0]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <Link to="/history" className="p-2 rounded-xl hover:bg-slate-100 transition-colors text-slate-500">
            <FaArrowLeft />
          </Link>
          <div>
            <h1 className="page-title">Prediction Result</h1>
            <p className="text-slate-500 text-sm">{format(new Date(prediction.created_at), 'MMMM d, yyyy · h:mm a')}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={handlePrint} className="btn-secondary flex items-center gap-2 text-sm py-2.5 px-4">
            <FaPrint /> Print
          </button>
          <button onClick={handleDownloadPDF} disabled={generatingPdf}
            className="btn-primary flex items-center gap-2 text-sm py-2.5 px-4">
            {generatingPdf ? <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" /> : <FaFilePdf />}
            Download PDF
          </button>
        </div>
      </div>

      {/* Result Banner */}
      <div className={`glass-card p-6 border-2 ${severity.border} ${severity.bg}`}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl ${severity.bg} border-2 ${severity.border} flex items-center justify-center`}>
              <FaBrain className={`text-2xl ${severity.color}`} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium mb-1">AI Diagnosis</p>
              <h2 className={`text-2xl font-black ${severity.color}`}>{pred.class_name}</h2>
              {prediction.patient_name && (
                <p className="text-slate-500 text-sm mt-1">Patient: <span className="font-semibold text-slate-700">{prediction.patient_name}</span></p>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className={`text-4xl font-black ${severity.color}`}>
              {(pred.confidence * 100).toFixed(1)}%
            </div>
            <p className="text-slate-500 text-sm">Confidence Score</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* MRI Images */}
        <div className="glass-card p-6 lg:col-span-2">
          <h3 className="section-title">MRI Scan Images</h3>

          {/* Image tabs */}
          <div className="flex gap-2 mb-4">
            {imageOptions.map(opt => (
              <button key={opt.key} onClick={() => setActiveImage(opt.key)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
                  ${activeImage === opt.key ? 'bg-primary-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                {opt.label}
              </button>
            ))}
          </div>

          {/* Image display */}
          <div className="bg-slate-900 rounded-2xl overflow-hidden flex items-center justify-center min-h-64">
            {currentImage?.data ? (
              <img
                src={`data:image/png;base64,${currentImage.data}`}
                alt={currentImage.label}
                className="max-w-full max-h-80 object-contain"
              />
            ) : (
              <div className="text-slate-500 py-16 text-center">
                <FaBrain className="text-4xl mb-3 mx-auto opacity-30" />
                <p className="text-sm">No image available</p>
              </div>
            )}
          </div>

          {activeImage === 'gradcam' && (
            <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl flex gap-2 text-sm text-amber-700">
              <MdBiotech className="flex-shrink-0 text-lg" />
              <span>The Grad-CAM heatmap highlights brain regions that most influenced the AI's prediction. Red/yellow areas show highest activation.</span>
            </div>
          )}
        </div>

        {/* Probability Chart */}
        <div className="glass-card p-6">
          <h3 className="section-title">Class Probabilities</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={probData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} unit="%" />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: '#64748b' }} width={60} />
              <Tooltip formatter={(v) => [`${v}%`, 'Probability']} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                {probData.map((entry) => (
                  <Cell key={entry.fullName} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* Prob list */}
          <div className="space-y-3 mt-4">
            {probData.sort((a, b) => b.value - a.value).map(({ fullName, value, color }) => (
              <div key={fullName}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 font-medium truncate">{fullName}</span>
                  <span className="font-bold" style={{ color }}>{value}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${value}%`, backgroundColor: color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Recommendation */}
      <div className="glass-card p-6 border-l-4 border-primary-500">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <FaCheckCircle className="text-primary-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 mb-2">AI Recommendation</h3>
            <p className="text-slate-600 leading-relaxed">{pred.recommendation}</p>
            <p className="text-xs text-slate-400 mt-3">
              ⚠️ This AI analysis is for assistance only. Always consult a qualified neurologist for medical decisions.
            </p>
          </div>
        </div>
      </div>

      {/* Doctor Notes */}
      <div className="glass-card p-6">
        <h3 className="section-title flex items-center gap-2">
          <FaStickyNote className="text-primary-500" />
          Doctor's Notes
        </h3>

        {doctor_notes.length === 0 ? (
          <p className="text-slate-400 text-sm mb-4">No notes added yet.</p>
        ) : (
          <div className="space-y-4 mb-6">
            {doctor_notes.map((n, i) => (
              <div key={i} className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-primary-700 text-sm">Dr. {n.doctor_name}</span>
                  <span className="text-slate-400 text-xs">{format(new Date(n.created_at), 'MMM d, yyyy · h:mm a')}</span>
                </div>
                <p className="text-slate-700 text-sm leading-relaxed">{n.note}</p>
              </div>
            ))}
          </div>
        )}

        {['doctor', 'admin'].includes(user?.role) && (
          <div className="space-y-3">
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              className="input-field resize-none"
              rows={3}
              placeholder="Add clinical notes, observations, or recommendations..."
            />
            <button onClick={handleAddNote} disabled={savingNote || !note.trim()}
              className="btn-teal flex items-center gap-2 text-sm py-2.5 px-5">
              {savingNote ? <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" /> : <FaStickyNote />}
              Add Note
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
