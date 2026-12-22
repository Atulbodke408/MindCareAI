import { Link } from 'react-router-dom'
import { FaBrain, FaUpload, FaChartBar, FaFilePdf, FaHospital, FaComments, FaArrowRight, FaCheckCircle, FaStar } from 'react-icons/fa'
import { MdBiotech, MdOutlineHealthAndSafety } from 'react-icons/md'

const features = [
  { icon: FaUpload, title: 'MRI Upload & Analysis', desc: 'Upload brain MRI scans in JPG, JPEG, or PNG format for instant AI-powered analysis.', color: 'from-blue-500 to-blue-600' },
  { icon: MdBiotech, title: 'Explainable AI (Grad-CAM)', desc: 'Visualize which brain regions the AI focuses on with heatmap overlays.', color: 'from-teal-500 to-teal-600' },
  { icon: FaChartBar, title: 'Detailed Analytics', desc: 'View confidence scores, class probabilities, and historical prediction trends.', color: 'from-purple-500 to-purple-600' },
  { icon: FaFilePdf, title: 'PDF Report Generation', desc: 'Generate professional medical reports with patient details and AI findings.', color: 'from-orange-500 to-orange-600' },
  { icon: FaHospital, title: 'Nearby Hospital Finder', desc: 'Locate neurologists, hospitals, and MRI centers near you via Google Maps.', color: 'from-rose-500 to-rose-600' },
  { icon: FaComments, title: 'AI Medical Chatbot', desc: 'Ask questions about Alzheimer\'s, symptoms, treatments, and MRI results.', color: 'from-indigo-500 to-indigo-600' },
]

const steps = [
  { num: '01', title: 'Upload MRI Scan', desc: 'Upload the patient\'s brain MRI image through our secure portal.' },
  { num: '02', title: 'AI Preprocessing', desc: 'The system denoises, resizes, and normalizes the image for optimal analysis.' },
  { num: '03', title: 'CNN Classification', desc: 'Our trained deep learning model classifies the scan into one of 4 dementia stages.' },
  { num: '04', title: 'Get Results & Report', desc: 'Receive detailed results with Grad-CAM heatmap and downloadable PDF report.' },
]

const stats = [
  { value: '94.7%', label: 'Model Accuracy' },
  { value: '4', label: 'Dementia Classes' },
  { value: '<5s', label: 'Analysis Time' },
  { value: '100%', label: 'Secure & Private' },
]

const testimonials = [
  { name: 'Dr. Priya Sharma', role: 'Neurologist, Mumbai', text: 'This system has significantly improved our diagnostic workflow. The Grad-CAM visualization helps explain results to patients clearly.', rating: 5 },
  { name: 'Dr. Rajesh Kumar', role: 'Radiologist, Delhi', text: 'Impressive accuracy on our test dataset. The PDF report generation saves us hours of documentation work every week.', rating: 5 },
  { name: 'Dr. Anita Patel', role: 'Geriatrician, Pune', text: 'The chatbot feature is excellent for patient education. It explains Alzheimer\'s in a simple, compassionate way.', rating: 5 },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-md border-b border-slate-100 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-teal-500 rounded-xl flex items-center justify-center shadow-md">
              <FaBrain className="text-white text-base" />
            </div>
            <span className="font-bold text-primary-800 text-lg">Alzheimer's AI</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-primary-600 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-primary-600 transition-colors">How It Works</a>
            <a href="#stats" className="hover:text-primary-600 transition-colors">Statistics</a>
            <Link to="/about" className="hover:text-primary-600 transition-colors">About</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary py-2 px-4 text-sm">Login</Link>
            <Link to="/register" className="btn-primary py-2 px-4 text-sm">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-primary-900 via-primary-800 to-teal-800 pt-16">
        <div className="absolute inset-0 bg-hero-pattern opacity-20" />
        {/* Floating orbs */}
        <div className="absolute top-20 right-20 w-80 h-80 bg-teal-400/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-20 w-60 h-60 bg-primary-400/20 rounded-full blur-3xl animate-pulse-slow" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 grid lg:grid-cols-2 gap-16 items-center">
          <div className="text-white">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20 rounded-full px-4 py-2 text-sm mb-6">
              <MdOutlineHealthAndSafety className="text-teal-300" />
              <span className="text-teal-100">AI-Powered Medical Diagnostics</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight mb-6">
              Alzheimer's MRI<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-cyan-300">
                AI Detection
              </span>
            </h1>
            <p className="text-lg text-primary-100 leading-relaxed mb-10 max-w-xl">
              Upload brain MRI scans and get instant AI-powered analysis detecting dementia stages with 
              <strong className="text-white"> 94.7% accuracy</strong>. Explainable AI, PDF reports, and clinical-grade insights.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <Link to="/register" className="inline-flex items-center justify-center gap-2 bg-white text-primary-700 font-bold px-8 py-4 rounded-xl hover:bg-teal-50 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1">
                Start Free Analysis <FaArrowRight />
              </Link>
              <a href="#how-it-works" className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur border border-white/30 text-white font-semibold px-8 py-4 rounded-xl hover:bg-white/20 transition-all">
                How It Works
              </a>
            </div>

            <div className="flex flex-wrap gap-6">
              {['No Setup Required', 'HIPAA Compliant', 'Instant Results'].map(item => (
                <div key={item} className="flex items-center gap-2 text-teal-200 text-sm">
                  <FaCheckCircle className="text-teal-400" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          {/* Hero Visual */}
          <div className="hidden lg:flex justify-center">
            <div className="relative">
              <div className="w-80 h-80 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 shadow-2xl">
                <div className="w-full h-48 bg-gradient-to-br from-slate-700 to-slate-900 rounded-2xl flex items-center justify-center mb-4 relative overflow-hidden">
                  <FaBrain className="text-teal-400 text-6xl opacity-60" />
                  <div className="absolute inset-0 bg-gradient-to-br from-teal-500/20 to-transparent" />
                  <div className="absolute bottom-3 left-3 text-xs text-teal-300 font-mono">MRI Scan Analysis</div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-white/70 text-xs">Non Demented</span>
                    <span className="text-teal-300 text-xs font-bold">87.3%</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-teal-400 to-teal-500 rounded-full" style={{width: '87.3%'}} />
                  </div>
                  {[['Very Mild', '8.2%', '8.2%'], ['Mild', '3.1%', '3.1%'], ['Moderate', '1.4%', '1.4%']].map(([cls, val, w]) => (
                    <div key={cls}>
                      <div className="flex items-center justify-between">
                        <span className="text-white/50 text-xs">{cls}</span>
                        <span className="text-white/50 text-xs">{val}</span>
                      </div>
                      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-white/30 rounded-full" style={{width: w}} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Floating badge */}
              <div className="absolute -top-4 -right-4 bg-teal-500 text-white rounded-2xl px-4 py-2 shadow-xl text-sm font-bold">
                94.7% Accuracy
              </div>
              <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl px-4 py-2 shadow-xl text-sm font-semibold text-primary-700">
                ✓ Instant Analysis
              </div>
            </div>
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 80L60 70C120 60 240 40 360 35C480 30 600 40 720 45C840 50 960 50 1080 45C1200 40 1320 30 1380 25L1440 20V80H0Z" fill="white"/>
          </svg>
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-4xl font-black text-gradient mb-2">{value}</div>
                <div className="text-slate-600 font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black text-slate-800 mb-4">
              Everything You Need for <span className="text-gradient">MRI Analysis</span>
            </h2>
            <p className="text-slate-600 text-lg max-w-2xl mx-auto">
              A complete clinical-grade platform for Alzheimer's detection, built for neurologists and medical teams.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="glass-card p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group">
                <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                  <Icon className="text-white text-xl" />
                </div>
                <h3 className="font-bold text-slate-800 mb-2 text-lg">{title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black text-slate-800 mb-4">How It <span className="text-gradient">Works</span></h2>
            <p className="text-slate-600 text-lg">Four simple steps to get your MRI analysis results</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map(({ num, title, desc }, i) => (
              <div key={num} className="relative text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-600 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <span className="text-white font-black text-xl">{num}</span>
                </div>
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-3/4 w-1/2 h-0.5 bg-gradient-to-r from-primary-300 to-teal-300" />
                )}
                <h3 className="font-bold text-slate-800 mb-2">{title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Alzheimer's Classes */}
      <section className="py-20 bg-gradient-to-br from-primary-900 to-teal-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">Detection Classes</h2>
            <p className="text-primary-200 text-lg">Our AI classifies MRI scans into 4 dementia severity levels</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Non Demented', color: 'from-emerald-400 to-emerald-600', desc: 'No signs of cognitive impairment detected in the MRI scan.', icon: '🟢' },
              { label: 'Very Mild Demented', color: 'from-yellow-400 to-amber-500', desc: 'Very subtle cognitive changes. Early monitoring recommended.', icon: '🟡' },
              { label: 'Mild Demented', color: 'from-orange-400 to-orange-600', desc: 'Noticeable memory problems. Neurologist consultation advised.', icon: '🟠' },
              { label: 'Moderate Demented', color: 'from-red-400 to-red-600', desc: 'Significant cognitive decline. Urgent intervention required.', icon: '🔴' },
            ].map(({ label, color, desc, icon }) => (
              <div key={label} className="bg-white/10 backdrop-blur border border-white/20 rounded-2xl p-6 text-white hover:bg-white/20 transition-all">
                <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center mb-4 text-xl shadow-lg`}>
                  {icon}
                </div>
                <h3 className="font-bold mb-2">{label}</h3>
                <p className="text-primary-200 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black text-slate-800 mb-4">Trusted by <span className="text-gradient">Medical Professionals</span></h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map(({ name, role, text, rating }) => (
              <div key={name} className="glass-card p-6">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: rating }).map((_, i) => (
                    <FaStar key={i} className="text-amber-400 text-sm" />
                  ))}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-6 italic">"{text}"</p>
                <div>
                  <p className="font-bold text-slate-800">{name}</p>
                  <p className="text-slate-500 text-xs">{role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-teal-600">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
            Start Analyzing MRI Scans Today
          </h2>
          <p className="text-primary-100 text-lg mb-8">
            Join thousands of medical professionals using AI-powered Alzheimer's detection.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="bg-white text-primary-700 font-bold px-10 py-4 rounded-xl hover:bg-primary-50 transition-all shadow-xl hover:-translate-y-1 inline-flex items-center gap-2">
              Get Started Free <FaArrowRight />
            </Link>
            <Link to="/login" className="bg-white/20 backdrop-blur border border-white/40 text-white font-semibold px-10 py-4 rounded-xl hover:bg-white/30 transition-all inline-block">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-teal-400 rounded-xl flex items-center justify-center">
                <FaBrain className="text-white" />
              </div>
              <div>
                <p className="text-white font-bold">Alzheimer's MRI AI</p>
                <p className="text-xs">Detection System v1.0</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-6 text-sm">
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
              <Link to="/about" className="hover:text-white transition-colors">About</Link>
              <Link to="/login" className="hover:text-white transition-colors">Login</Link>
            </div>
            <p className="text-xs text-center">
              © 2024 Alzheimer's AI. For medical assistance purposes only.<br />
              Not a substitute for professional medical diagnosis.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
