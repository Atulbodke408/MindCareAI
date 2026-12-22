import { Link } from 'react-router-dom'
import { FaBrain, FaArrowLeft, FaGithub, FaLinkedin } from 'react-icons/fa'
import { MdBiotech, MdSecurity, MdSpeed } from 'react-icons/md'

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <nav className="border-b border-slate-100 px-6 py-4 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2 text-slate-500 hover:text-primary-600">
          <FaArrowLeft className="text-sm" /> Back
        </Link>
        <div className="flex items-center gap-2.5 ml-4">
          <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-teal-500 rounded-xl flex items-center justify-center">
            <FaBrain className="text-white text-sm" />
          </div>
          <span className="font-bold text-primary-800">Alzheimer's AI</span>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-black text-slate-800 mb-4">About This Project</h1>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            An AI-powered medical platform for early Alzheimer's disease detection using deep learning and brain MRI analysis.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {[
            { icon: MdBiotech, title: 'Deep Learning AI', desc: 'CNN model trained on thousands of brain MRI scans achieving 94.7% classification accuracy across 4 dementia stages.', color: 'from-primary-500 to-primary-600' },
            { icon: MdSpeed, title: 'Instant Analysis', desc: 'Real-time MRI preprocessing, classification, and Grad-CAM heatmap generation in under 5 seconds.', color: 'from-teal-500 to-teal-600' },
            { icon: MdSecurity, title: 'Clinical Grade', desc: 'JWT authentication, role-based access, encrypted data storage, and HIPAA-compliant architecture.', color: 'from-purple-500 to-purple-600' },
          ].map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="text-center p-6 rounded-2xl bg-slate-50">
              <div className={`w-14 h-14 bg-gradient-to-br ${color} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                <Icon className="text-white text-2xl" />
              </div>
              <h3 className="font-bold text-slate-800 mb-2">{title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-br from-primary-900 to-teal-800 rounded-3xl p-10 text-white mb-12">
          <h2 className="text-2xl font-black mb-6">Technology Stack</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: 'Frontend', items: ['React.js + Vite', 'Tailwind CSS', 'Recharts', 'React Router DOM', 'Framer Motion', 'React Dropzone'] },
              { title: 'Backend', items: ['FastAPI (Python)', 'MongoDB + Motor', 'JWT Authentication', 'Pydantic Models', 'ReportLab PDF', 'Anthropic Claude'] },
              { title: 'AI/ML', items: ['TensorFlow / Keras', 'CNN Architecture', 'Grad-CAM XAI', 'OpenCV Processing', 'NumPy / Pillow', '4-Class Classification'] },
            ].map(({ title, items }) => (
              <div key={title}>
                <h3 className="font-bold text-teal-300 mb-3">{title}</h3>
                <ul className="space-y-1">
                  {items.map(item => (
                    <li key={item} className="text-primary-200 text-sm flex items-center gap-2">
                      <span className="text-teal-400">→</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
          <h2 className="text-2xl font-black text-slate-800 mb-4">Disclaimer</h2>
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-left">
            <p className="text-amber-800 text-sm leading-relaxed">
              <strong>Important:</strong> This system is designed to assist medical professionals and is intended for educational and research purposes. 
              The AI predictions should not be used as the sole basis for medical diagnosis or treatment decisions. 
              Always consult qualified neurologists and healthcare professionals for medical advice. 
              This tool does not replace professional medical evaluation.
            </p>
          </div>
          <div className="mt-8">
            <Link to="/register" className="btn-primary inline-flex items-center gap-2">
              <FaBrain /> Get Started
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
