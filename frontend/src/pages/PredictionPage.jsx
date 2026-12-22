import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { predictionAPI, patientAPI } from '../services/api'
import toast from 'react-hot-toast'
import { FaUpload, FaBrain, FaImage, FaTimes, FaSearch, FaUserPlus } from 'react-icons/fa'
import { MdBiotech } from 'react-icons/md'

export default function PredictionPage() {
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState('upload') // upload | patient | processing
  const [patientId, setPatientId] = useState('')
  const [patients, setPatients] = useState([])
  const [patientSearch, setPatientSearch] = useState('')
  const [searchLoading, setSearchLoading] = useState(false)

  const onDrop = useCallback((accepted) => {
    if (accepted.length > 0) {
      const f = accepted[0]
      setFile(f)
      setPreview(URL.createObjectURL(f))
      setStep('patient')
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    onDropRejected: () => toast.error('Invalid file. Use JPG/PNG under 10MB.')
  })

  const searchPatients = async (q) => {
    setPatientSearch(q)
    if (q.length < 2) { setPatients([]); return }
    setSearchLoading(true)
    try {
      const res = await patientAPI.getAll({ search: q, limit: 6 })
      setPatients(res.data.patients)
    } catch {} finally {
      setSearchLoading(false)
    }
  }

  const handlePredict = async () => {
    if (!file) return
    setStep('processing')
    setLoading(true)

    const formData = new FormData()
    formData.append('file', file)
    if (patientId) formData.append('patient_id', patientId)

    try {
      const res = await predictionAPI.predict(formData)
      toast.success('Analysis complete!')
      navigate(`/predict/result/${res.data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Prediction failed')
      setStep('patient')
    } finally {
      setLoading(false)
    }
  }

  const clearFile = () => {
    setFile(null)
    setPreview(null)
    setStep('upload')
    setPatientId('')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">MRI Prediction</h1>
        <p className="text-slate-500 text-sm mt-1">Upload a brain MRI scan for AI-powered Alzheimer's analysis</p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Upload & Steps */}
        <div className="lg:col-span-3 space-y-5">
          {/* Step Indicators */}
          <div className="glass-card p-4">
            <div className="flex items-center gap-3">
              {[
                { num: 1, label: 'Upload MRI', key: 'upload' },
                { num: 2, label: 'Select Patient', key: 'patient' },
                { num: 3, label: 'AI Analysis', key: 'processing' },
              ].map(({ num, label, key }, i) => {
                const stepOrder = { upload: 0, patient: 1, processing: 2 }
                const currentOrder = stepOrder[step]
                const thisOrder = i
                const active = thisOrder === currentOrder
                const done = thisOrder < currentOrder

                return (
                  <div key={key} className="flex items-center gap-2 flex-1">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 transition-all
                      ${done ? 'bg-teal-500 text-white' : active ? 'bg-primary-600 text-white ring-4 ring-primary-100' : 'bg-slate-100 text-slate-400'}`}>
                      {done ? '✓' : num}
                    </div>
                    <span className={`text-sm font-medium hidden sm:block ${active ? 'text-primary-700' : done ? 'text-teal-600' : 'text-slate-400'}`}>
                      {label}
                    </span>
                    {i < 2 && <div className={`flex-1 h-0.5 ml-2 ${done ? 'bg-teal-400' : 'bg-slate-200'}`} />}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Dropzone */}
          <div className="glass-card p-6">
            <h3 className="section-title">Upload MRI Scan</h3>
            {!file ? (
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200
                  ${isDragActive ? 'border-primary-400 bg-primary-50 scale-[1.02]' : 'border-slate-300 hover:border-primary-300 hover:bg-primary-50/50'}`}
              >
                <input {...getInputProps()} />
                <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <FaUpload className="text-white text-2xl" />
                </div>
                <h4 className="text-lg font-bold text-slate-700 mb-2">
                  {isDragActive ? 'Drop your MRI scan here!' : 'Drag & Drop MRI Scan'}
                </h4>
                <p className="text-slate-500 text-sm mb-4">or click to browse your files</p>
                <div className="flex items-center justify-center gap-3 text-xs text-slate-400">
                  {['JPG', 'JPEG', 'PNG'].map(fmt => (
                    <span key={fmt} className="px-2 py-1 bg-slate-100 rounded-full">{fmt}</span>
                  ))}
                  <span className="px-2 py-1 bg-slate-100 rounded-full">Max 10MB</span>
                </div>
              </div>
            ) : (
              <div className="relative rounded-2xl overflow-hidden bg-slate-900">
                <img src={preview} alt="MRI Preview" className="w-full max-h-64 object-contain mx-auto" />
                <button onClick={clearFile}
                  className="absolute top-3 right-3 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 shadow-lg">
                  <FaTimes className="text-sm" />
                </button>
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                  <p className="text-white text-sm font-medium truncate">{file.name}</p>
                  <p className="text-white/70 text-xs">{(file.size / 1024).toFixed(0)} KB · {file.type}</p>
                </div>
              </div>
            )}
          </div>

          {/* Patient Selection */}
          {step !== 'upload' && (
            <div className="glass-card p-6">
              <h3 className="section-title">Select Patient (Optional)</h3>
              <div className="relative mb-3">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                <input
                  type="text"
                  value={patientSearch}
                  onChange={e => searchPatients(e.target.value)}
                  className="input-field pl-10"
                  placeholder="Search patients by name, phone..."
                />
              </div>

              {patientId && (
                <div className="mb-3 px-4 py-2 bg-teal-50 border border-teal-200 rounded-xl flex items-center justify-between">
                  <span className="text-teal-700 text-sm font-medium">Patient linked ✓</span>
                  <button onClick={() => { setPatientId(''); setPatientSearch('') }} className="text-teal-400 hover:text-teal-600">
                    <FaTimes className="text-xs" />
                  </button>
                </div>
              )}

              {searchLoading && (
                <div className="flex items-center gap-2 text-slate-500 text-sm py-2">
                  <div className="w-4 h-4 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
                  Searching...
                </div>
              )}

              {patients.length > 0 && !patientId && (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {patients.map(p => (
                    <button key={p.id} onClick={() => { setPatientId(p.id); setPatientSearch(p.name); setPatients([]) }}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-primary-50 transition-colors text-left border border-slate-100">
                      <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-primary-700 font-bold text-sm">{p.name[0]}</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{p.name}</p>
                        <p className="text-xs text-slate-500">{p.age} yrs · {p.gender} · {p.phone || 'No phone'}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <p className="text-xs text-slate-400 mt-3">
                Skip this step to analyze without linking to a patient record.
              </p>
            </div>
          )}

          {/* Analyze Button */}
          {file && step !== 'upload' && (
            <button
              onClick={handlePredict}
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-3 py-4 text-base"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                  Analyzing MRI Scan...
                </>
              ) : (
                <>
                  <MdBiotech className="text-xl" />
                  Analyze MRI Scan
                </>
              )}
            </button>
          )}
        </div>

        {/* Info Panel */}
        <div className="lg:col-span-2 space-y-5">
          {/* Processing animation */}
          {loading && (
            <div className="glass-card p-6 text-center">
              <div className="relative w-24 h-24 mx-auto mb-4">
                <div className="absolute inset-0 border-4 border-primary-200 rounded-full animate-ping" />
                <div className="absolute inset-2 border-4 border-primary-400 border-t-transparent rounded-full animate-spin" />
                <div className="absolute inset-4 flex items-center justify-center">
                  <FaBrain className="text-primary-600 text-2xl" />
                </div>
              </div>
              <h4 className="font-bold text-slate-800 mb-2">AI Processing</h4>
              <div className="space-y-2 text-left">
                {['Denoising image...', 'Resizing & normalizing...', 'Running CNN model...', 'Generating Grad-CAM...'].map((s, i) => (
                  <div key={s} className="flex items-center gap-2 text-sm text-slate-600">
                    <div className="w-4 h-4 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" style={{ animationDelay: `${i * 0.3}s` }} />
                    {s}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Detection Classes */}
          <div className="glass-card p-6">
            <h3 className="section-title">Detection Classes</h3>
            <div className="space-y-3">
              {[
                { cls: 'Non Demented', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: '🟢', desc: 'No cognitive impairment' },
                { cls: 'Very Mild Demented', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: '🟡', desc: 'Subtle changes' },
                { cls: 'Mild Demented', color: 'bg-orange-100 text-orange-700 border-orange-200', icon: '🟠', desc: 'Noticeable decline' },
                { cls: 'Moderate Demented', color: 'bg-red-100 text-red-700 border-red-200', icon: '🔴', desc: 'Significant impairment' },
              ].map(({ cls, color, icon, desc }) => (
                <div key={cls} className={`flex items-center gap-3 p-3 rounded-xl border ${color}`}>
                  <span className="text-lg">{icon}</span>
                  <div>
                    <p className="text-sm font-semibold">{cls}</p>
                    <p className="text-xs opacity-70">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tips */}
          <div className="glass-card p-6">
            <h3 className="section-title">Upload Tips</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              {[
                'Use high-resolution MRI scans for best accuracy',
                'Axial (horizontal) brain slices work best',
                'Ensure the full brain region is visible',
                'Remove any patient identifiers from images',
                'T1-weighted MRI images are preferred',
              ].map(tip => (
                <li key={tip} className="flex items-start gap-2">
                  <span className="text-teal-500 mt-0.5 flex-shrink-0">✓</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
