import { useState } from 'react'
import { hospitalAPI } from '../services/api'
import toast from 'react-hot-toast'
import { FaHospital, FaMapMarkerAlt, FaStar, FaPhone, FaDirections, FaSearch, FaSpinner } from 'react-icons/fa'
import { MdLocalHospital, MdBiotech, MdPersonSearch } from 'react-icons/md'

const SEARCH_TYPES = [
  { key: 'hospital', label: 'Hospitals', icon: MdLocalHospital, color: 'from-primary-500 to-primary-600' },
  { key: 'neurologist', label: 'Neurologists', icon: MdPersonSearch, color: 'from-teal-500 to-teal-600' },
  { key: 'mri_center', label: 'MRI Centers', icon: MdBiotech, color: 'from-purple-500 to-purple-600' },
]

export default function HospitalsPage() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [activeType, setActiveType] = useState('hospital')
  const [locationLoading, setLocationLoading] = useState(false)
  const [userLocation, setUserLocation] = useState(null)
  const [radius, setRadius] = useState(5000)
  const [searched, setSearched] = useState(false)

  const getLocation = () => {
    setLocationLoading(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setUserLocation(loc)
        setLocationLoading(false)
        searchNearby(loc, activeType)
      },
      () => {
        toast.error('Location access denied. Using default location (Mumbai).')
        const defaultLoc = { lat: 19.0760, lng: 72.8777 } // Mumbai
        setUserLocation(defaultLoc)
        setLocationLoading(false)
        searchNearby(defaultLoc, activeType)
      }
    )
  }

  const searchNearby = async (loc, type) => {
    setLoading(true)
    setSearched(true)
    try {
      const res = await hospitalAPI.getNearby({ lat: loc.lat, lng: loc.lng, type, radius })
      setResults(res.data.results)
      if (res.data.is_mock) toast('Using sample data. Add Google Maps API key for real results.', { icon: 'ℹ️' })
    } catch {
      toast.error('Failed to search nearby facilities')
    } finally {
      setLoading(false)
    }
  }

  const handleTypeChange = (type) => {
    setActiveType(type)
    if (userLocation) searchNearby(userLocation, type)
  }

  const openDirections = (place) => {
    const { lat, lng } = place.location
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank')
  }

  const openInMaps = (place) => {
    const { lat, lng } = place.location
    window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, '_blank')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Nearby Medical Facilities</h1>
        <p className="text-slate-500 text-sm mt-1">Find hospitals, neurologists, and MRI centers near you</p>
      </div>

      {/* Type Selector */}
      <div className="grid grid-cols-3 gap-4">
        {SEARCH_TYPES.map(({ key, label, icon: Icon, color }) => (
          <button key={key} onClick={() => handleTypeChange(key)}
            className={`glass-card p-4 flex flex-col items-center gap-2 transition-all duration-200
              ${activeType === key ? 'ring-2 ring-primary-500 shadow-lg scale-[1.02]' : 'hover:shadow-md hover:-translate-y-0.5'}`}>
            <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center shadow-md`}>
              <Icon className="text-white text-xl" />
            </div>
            <span className={`text-sm font-semibold ${activeType === key ? 'text-primary-700' : 'text-slate-600'}`}>{label}</span>
          </button>
        ))}
      </div>

      {/* Search Controls */}
      <div className="glass-card p-6">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex-1 w-full">
            <label className="block text-sm font-semibold text-slate-700 mb-2">Search Radius</label>
            <select value={radius} onChange={e => setRadius(parseInt(e.target.value))}
              className="input-field">
              <option value={2000}>2 km</option>
              <option value={5000}>5 km</option>
              <option value={10000}>10 km</option>
              <option value={20000}>20 km</option>
            </select>
          </div>
          <div className="w-full sm:w-auto pt-6">
            <button
              onClick={getLocation}
              disabled={locationLoading || loading}
              className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2 py-3 px-8"
            >
              {locationLoading || loading ? (
                <><FaSpinner className="animate-spin" /> Searching...</>
              ) : (
                <><FaMapMarkerAlt /> Find Near Me</>
              )}
            </button>
          </div>
        </div>

        {userLocation && (
          <p className="text-xs text-slate-400 mt-3">
            📍 Location: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
          </p>
        )}
      </div>

      {/* Results */}
      {!searched && !loading && (
        <div className="glass-card p-12 text-center">
          <FaHospital className="text-6xl text-slate-200 mx-auto mb-4" />
          <h3 className="text-slate-500 font-semibold mb-2">Find Medical Facilities Near You</h3>
          <p className="text-slate-400 text-sm mb-6">Click "Find Near Me" to search for nearby hospitals, neurologists, and MRI centers</p>
          <button onClick={getLocation} className="btn-primary inline-flex items-center gap-2">
            <FaMapMarkerAlt /> Use My Location
          </button>
        </div>
      )}

      {loading && (
        <div className="glass-card p-12 text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-slate-500">Searching for nearby facilities...</p>
        </div>
      )}

      {searched && !loading && results.length === 0 && (
        <div className="glass-card p-12 text-center">
          <FaSearch className="text-4xl text-slate-300 mx-auto mb-4" />
          <h3 className="text-slate-500 font-semibold">No results found</h3>
          <p className="text-slate-400 text-sm mt-2">Try increasing the search radius</p>
        </div>
      )}

      {results.length > 0 && (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">
              {results.length} {SEARCH_TYPES.find(t => t.key === activeType)?.label} Found
            </h2>
            <p className="text-slate-500 text-sm">Within {(radius / 1000).toFixed(0)} km radius</p>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {results.map((place, i) => (
              <div key={place.place_id || i} className="glass-card p-5 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-teal-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FaHospital className="text-white text-sm" />
                  </div>
                  {place.open_now !== undefined && (
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold ${place.open_now ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                      {place.open_now ? '● Open' : '● Closed'}
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-slate-800 mb-1 text-sm leading-tight">{place.name}</h3>
                <p className="text-slate-500 text-xs mb-3 flex items-start gap-1">
                  <FaMapMarkerAlt className="flex-shrink-0 mt-0.5 text-primary-400" />
                  {place.address}
                </p>

                {place.rating && (
                  <div className="flex items-center gap-1 mb-3">
                    <FaStar className="text-amber-400 text-xs" />
                    <span className="text-sm font-semibold text-slate-700">{place.rating}</span>
                    {place.user_ratings_total && (
                      <span className="text-xs text-slate-400">({place.user_ratings_total} reviews)</span>
                    )}
                  </div>
                )}

                {place.distance_km && (
                  <p className="text-xs text-slate-400 mb-3">📍 {place.distance_km} km away</p>
                )}

                {place.phone && (
                  <a href={`tel:${place.phone}`} className="flex items-center gap-2 text-xs text-teal-600 hover:text-teal-700 mb-3">
                    <FaPhone /> {place.phone}
                  </a>
                )}

                <div className="mt-auto flex gap-2 pt-3">
                  <button onClick={() => openInMaps(place)}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold border-2 border-primary-200 text-primary-700 rounded-xl hover:bg-primary-50 transition-colors">
                    <FaMapMarkerAlt /> View Map
                  </button>
                  <button onClick={() => openDirections(place)}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold bg-gradient-to-r from-primary-600 to-teal-600 text-white rounded-xl hover:opacity-90 transition-opacity">
                    <FaDirections /> Directions
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
