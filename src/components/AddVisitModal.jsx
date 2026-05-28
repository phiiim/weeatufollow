import { useEffect, useState } from 'react'
import { NEARBY, CUISINES, CUISINE_ICONS } from '../data'
import Stars from './Stars'
import ImageGrid from './ImageGrid'

const DEFAULT_GROUP_FORM = {
  name: '',
  emoji: '👥',
  type: 'Group',
  membersText: '',
  color: '#7A9E7E',
}

const BLANK = {
  name: '', address: '', cuisine: 'Japanese',
  rating: 5, group: null, notes: '',
  visitDate: new Date().toISOString().slice(0, 10),
  images: [],
  lat: null,
  lng: null,
}

const DEFAULT_CENTER = { lat: 51.48, lng: 0.3 }

let googleMapsPromise = null

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function loadGoogleMaps(apiKey) {
  if (!apiKey || typeof window === 'undefined') return Promise.resolve(null)
  if (window.google?.maps?.places) return Promise.resolve(window.google)

  if (!googleMapsPromise) {
    googleMapsPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-google-maps="true"]')
      if (existing) {
        existing.addEventListener('load', () => resolve(window.google))
        existing.addEventListener('error', reject)
        return
      }

      const script = document.createElement('script')
      script.dataset.googleMaps = 'true'
      script.async = true
      script.defer = true
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`
      script.onload = () => resolve(window.google)
      script.onerror = reject
      document.head.appendChild(script)
    })
  }

  return googleMapsPromise
}

function cuisineFromTypes(types = []) {
  const map = {
    japanese_restaurant: 'Japanese', sushi_restaurant: 'Sushi', ramen_restaurant: 'Japanese',
    pizza_restaurant: 'Pizza', italian_restaurant: 'Italian', indian_restaurant: 'Indian',
    chinese_restaurant: 'Chinese', thai_restaurant: 'Thai', korean_restaurant: 'Korean',
    mexican_restaurant: 'Mexican', french_restaurant: 'French', mediterranean_restaurant: 'Mediterranean',
    seafood_restaurant: 'Other', burger_restaurant: 'American', british_restaurant: 'British',
    portuguese_restaurant: 'Portuguese', vegetarian_restaurant: 'Other', restaurant: 'Other',
  }

  for (const type of types) {
    if (map[type]) return map[type]
  }
  return 'Other'
}

async function searchGooglePlaces(query, apiKey) {
  const google = await loadGoogleMaps(apiKey)
  if (!google?.maps?.places) return []

  const predictions = await new Promise((resolve) => {
    const service = new google.maps.places.AutocompleteService()
    service.getPlacePredictions(
      { input: `${query} restaurant`, types: ['establishment'] },
      (items, status) => resolve(status === 'OK' && items ? items.slice(0, 5) : [])
    )
  })

  if (!predictions.length) return []

  const placesService = new google.maps.places.PlacesService(document.createElement('div'))
  const details = await Promise.all(
    predictions.map((prediction) => new Promise((resolve) => {
      placesService.getDetails(
        {
          placeId: prediction.place_id,
          fields: ['name', 'formatted_address', 'geometry', 'rating', 'types'],
        },
        (place, status) => {
          if (status !== 'OK' || !place) return resolve(null)

          resolve({
            id: prediction.place_id,
            name: place.name || prediction.structured_formatting?.main_text || prediction.description,
            address: place.formatted_address || prediction.structured_formatting?.secondary_text || '',
            cuisine: cuisineFromTypes(place.types),
            googleRating: place.rating ?? null,
            lat: place.geometry?.location?.lat?.() ?? null,
            lng: place.geometry?.location?.lng?.() ?? null,
            source: 'google',
          })
        }
      )
    }))
  )

  return details.filter(Boolean)
}

function filterNearby(query) {
  return NEARBY.filter((item) => {
    const haystack = `${item.name} ${item.address} ${item.cuisine}`.toLowerCase()
    return haystack.includes(query.toLowerCase())
  }).map((item, index) => ({
    ...item,
    id: `${item.name}-${index}`,
    source: 'nearby',
  }))
}

async function geocodeLocation(query) {
  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=${encodeURIComponent(query)}`
  )

  if (!response.ok) return []

  const results = await response.json()
  return results.map((item) => ({
    id: item.place_id,
    name: item.display_name.split(',')[0],
    address: item.display_name,
    lat: Number(item.lat),
    lng: Number(item.lon),
    source: 'nominatim',
  }))
}

export default function AddVisitModal({ groups = [], onSave, onClose, onCreateGroup }) {
  const [step, setStep] = useState(1)
  const [searchQ, setSearchQ] = useState('')
  const [v, setV] = useState(BLANK)
  const [results, setResults] = useState(NEARBY)
  const [loadingPlaces, setLoadingPlaces] = useState(false)
  const [searchHint, setSearchHint] = useState('')
  const [locationQuery, setLocationQuery] = useState('')
  const [locationResults, setLocationResults] = useState([])
  const [locationLoading, setLocationLoading] = useState(false)
  const [locationHint, setLocationHint] = useState('')
  const [showGroupForm, setShowGroupForm] = useState(groups.length === 0)
  const [groupForm, setGroupForm] = useState(DEFAULT_GROUP_FORM)
  const set = (k, val) => setV((prev) => ({ ...prev, [k]: val }))

  useEffect(() => {
    if (!groups.length) setShowGroupForm(true)
  }, [groups.length])

  useEffect(() => {
    let cancelled = false

    async function runSearch() {
      const query = searchQ.trim()
      if (!query) {
        setResults(NEARBY.map((item, index) => ({ ...item, id: `${item.name}-${index}`, source: 'nearby' })))
        setSearchHint('')
        setLoadingPlaces(false)
        return
      }

      setLoadingPlaces(true)
      setSearchHint('')

      try {
        const googleApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
        const googleResults = await searchGooglePlaces(query, googleApiKey)

        if (cancelled) return

        if (googleResults.length) {
          setResults(googleResults)
        } else {
          setResults(filterNearby(query))
          setSearchHint(googleApiKey ? 'No Google Places match found. Showing nearby suggestions instead.' : 'Add VITE_GOOGLE_MAPS_API_KEY to use Google Places search.')
        }
      } catch {
        if (cancelled) return
        setResults(filterNearby(query))
        setSearchHint('Google search failed. Showing nearby suggestions instead.')
      } finally {
        if (!cancelled) setLoadingPlaces(false)
      }
    }

    const timer = setTimeout(runSearch, 350)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [searchQ])

  function pickPlace(place) {
    setV((prev) => ({
      ...prev,
      name: place.name,
      address: place.address,
      cuisine: place.cuisine || prev.cuisine,
      googleRating: place.googleRating ?? prev.googleRating,
      lat: place.lat ?? prev.lat,
      lng: place.lng ?? prev.lng,
    }))
    setLocationQuery(place.address)
    setLocationResults([])
    setStep(2)
  }

  function pickLocation(place) {
    setV((prev) => ({
      ...prev,
      address: place.address,
      lat: place.lat,
      lng: place.lng,
    }))
    setLocationQuery(place.address)
    setLocationResults([])
    setLocationHint('Location selected')
  }

  useEffect(() => {
    let cancelled = false

    async function searchLocation() {
      const query = locationQuery.trim()
      if (!query) {
        setLocationResults([])
        setLocationHint('')
        setLocationLoading(false)
        return
      }

      setLocationLoading(true)
      setLocationHint('')

      try {
        const results = await geocodeLocation(query)
        if (cancelled) return

        setLocationResults(results)
        setLocationHint(results.length ? 'Pick a location to save the coordinates' : 'No location found. Try a different address.')
      } catch {
        if (cancelled) return
        setLocationResults([])
        setLocationHint('Could not search for that location.')
      } finally {
        if (!cancelled) setLocationLoading(false)
      }
    }

    const timer = setTimeout(searchLocation, 400)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [locationQuery])

  async function handleCreateGroup() {
    const name = groupForm.name.trim()
    if (!name) return

    const created = {
      id: slugify(name),
      name,
      emoji: groupForm.emoji || '👥',
      type: groupForm.type || 'Group',
      members: groupForm.membersText.split(',').map((member) => member.trim()).filter(Boolean).length
        ? groupForm.membersText.split(',').map((member) => member.trim()).filter(Boolean)
        : ['You'],
      color: groupForm.color || '#7A9E7E',
    }

    const saved = onCreateGroup ? await onCreateGroup(created) : created
    set('group', saved?.id || created.id)
    setGroupForm(DEFAULT_GROUP_FORM)
    setShowGroupForm(false)
  }

  async function handleSave() {
    let lat = v.lat
    let lng = v.lng

    if ((!Number.isFinite(lat) || !Number.isFinite(lng)) && v.address) {
      try {
        const results = await geocodeLocation(v.address)
        const first = results[0]
        if (first) {
          lat = first.lat
          lng = first.lng
          setV((prev) => ({ ...prev, lat, lng, address: first.address }))
        }
      } catch {
        lat = DEFAULT_CENTER.lat
        lng = DEFAULT_CENTER.lng
      }
    }

    onSave({
      ...v,
      id: Date.now(),
      partnerRating: null,
      googleRating: Number.isFinite(v.googleRating) ? v.googleRating : null,
      lat: lat ?? DEFAULT_CENTER.lat,
      lng: lng ?? DEFAULT_CENTER.lng,
    })
  }

  return (
    <div
      className="fixed inset-0 bg-brown/60 z-50 flex items-end justify-center"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="animate-slide-up bg-cream rounded-t-3xl w-full max-w-lg max-h-[92vh] overflow-y-auto p-5">
        {/* Handle */}
        <div className="w-9 h-1 bg-[#F0E0D0] rounded-full mx-auto mb-5" />

        {/* Header */}
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-display font-black text-xl text-brown">
            {step === 1 ? 'Find a restaurant 🔍' : 'Your visit details ✍️'}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-warm border-none text-brown-mid
                       flex items-center justify-center text-lg cursor-pointer
                       hover:bg-orange-pale transition-colors"
          >
            ×
          </button>
        </div>

        {/* ── STEP 1 ── */}
        {step === 1 && (
          <div>
            <input
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search a restaurant name or place…"
              className="input-field mb-3.5"
            />

            {loadingPlaces && (
              <p className="mb-2 text-[11px] text-brown-light">Searching Google Places…</p>
            )}

            {searchHint && (
              <p className="mb-2 text-[11px] text-orange-dark">{searchHint}</p>
            )}

            <p className="text-[11px] font-bold text-brown-light uppercase tracking-wide mb-2">
              {searchQ.trim() ? '🔎 Search results' : '📍 Nearby places'}
            </p>

            {results.map((r, i) => (
              <button
                key={r.id || i}
                onClick={() => pickPlace(r)}
                className="flex items-center gap-3 w-full text-left
                           bg-white rounded-2xl border border-[#F0E0D0] shadow-card
                           px-3.5 py-3 mb-2 cursor-pointer
                           hover:border-orange-light hover:shadow-card-hover transition-all duration-150"
              >
                <span className="text-2xl">{CUISINE_ICONS[r.cuisine] || '🍽️'}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-brown truncate">{r.name}</p>
                  <p className="text-xs text-brown-light truncate">{r.address}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  {r.source === 'nearby' && <p className="text-[11px] font-bold text-orange">{r.dist}</p>}
                  <p className="text-[11px] text-gold">★ {r.source === 'google' ? (r.googleRating ?? '—') : '—'}</p>
                </div>
              </button>
            ))}

            {!results.length && (
              <div className="text-center py-8 text-brown-light text-sm">
                No matches found.
              </div>
            )}

            <button
              onClick={() => setStep(2)}
              className="w-full py-3 mt-1 rounded-xl border-2 border-dashed border-[#F0E0D0]
                         bg-transparent text-brown-mid font-bold text-sm
                         hover:border-orange-light hover:bg-orange-pale transition-colors cursor-pointer"
            >
              ✏️ Enter manually
            </button>
          </div>
        )}

        {/* ── STEP 2 ── */}
        {step === 2 && (
          <div>
            {/* Text fields */}
            {[
              ['Restaurant name *', 'name', 'text'],
              ['Address', 'address', 'text'],
              ['Visit date', 'visitDate', 'date'],
            ].map(([label, key, type]) => (
              <div key={key} className="mb-3">
                <label className="block text-xs font-bold text-brown-mid mb-1">{label}</label>
                <input
                  type={type}
                  value={v[key]}
                  onChange={(e) => {
                    set(key, e.target.value)
                    if (key === 'address') setLocationQuery(e.target.value)
                  }}
                  className="input-field"
                />
              </div>
            ))}

            <div className="mb-3">
              <label className="block text-xs font-bold text-brown-mid mb-1">Location search</label>
              <input
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                className="input-field"
                placeholder="Search address, postcode, or place name"
              />
              <p className="mt-1 text-[11px] text-brown-light">
                Use this to save the map pin and address together.
              </p>
              {locationLoading && <p className="mt-1 text-[11px] text-brown-light">Searching locations…</p>}
              {locationHint && <p className="mt-1 text-[11px] text-orange-dark">{locationHint}</p>}

              {locationResults.length > 0 && (
                <div className="mt-2 space-y-2">
                  {locationResults.map((result) => (
                    <button
                      key={result.id}
                      onClick={() => pickLocation(result)}
                      className="w-full text-left rounded-xl border border-[#F0E0D0] bg-white px-3.5 py-3 hover:border-orange-light transition-colors"
                    >
                      <p className="font-semibold text-sm text-brown truncate">{result.name}</p>
                      <p className="text-xs text-brown-light truncate">{result.address}</p>
                    </button>
                  ))}
                </div>
              )}

              {(Number.isFinite(v.lat) && Number.isFinite(v.lng)) && (
                <p className="mt-2 text-[11px] text-brown-light">
                  Saved pin: {v.lat.toFixed(4)}, {v.lng.toFixed(4)}
                </p>
              )}
            </div>

            {/* Cuisine */}
            <div className="mb-3">
              <label className="block text-xs font-bold text-brown-mid mb-1">Cuisine</label>
              <select
                value={v.cuisine}
                onChange={(e) => set('cuisine', e.target.value)}
                className="input-field"
              >
                {CUISINES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>

            {/* Notes */}
            <div className="mb-3">
              <label className="block text-xs font-bold text-brown-mid mb-1">Notes</label>
              <textarea
                value={v.notes}
                onChange={(e) => set('notes', e.target.value)}
                rows={2}
                placeholder="How was it? What did you order?"
                className="input-field resize-none"
              />
            </div>

            {/* Rating */}
            <div className="mb-3">
              <label className="block text-xs font-bold text-brown-mid mb-1.5">Your rating</label>
              <Stars value={v.rating} onChange={(r) => set('rating', r)} size={30} />
            </div>

            {/* Photos */}
            <div className="mb-3.5">
              <label className="block text-xs font-bold text-brown-mid mb-1.5">📸 Photos</label>
              <ImageGrid
                images={v.images}
                onAdd={(url) => set('images', [...v.images, url])}
                onRemove={(i) => set('images', v.images.filter((_, j) => j !== i))}
                editable
              />
              {v.images.length === 0 && (
                <div className="text-center py-3.5 text-brown-light text-[13px]
                                bg-warm rounded-xl border-2 border-dashed border-[#F0E0D0] mt-2">
                  No photos yet — tap the camera above to add
                </div>
              )}
            </div>

            {/* Group picker */}
            <div className="mb-5">
              <label className="block text-xs font-bold text-brown-mid mb-2">Who did you go with?</label>
              {groups.length > 0 ? (
                <div className="flex gap-2 flex-wrap">
                  {groups.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => set('group', g.id)}
                      className="flex-1 min-w-[120px] py-2.5 rounded-xl border-2 font-bold text-[13px] cursor-pointer transition-all duration-150"
                      style={{
                        borderColor: v.group === g.id ? g.color : '#F0E0D0',
                        background: v.group === g.id ? g.color + '18' : 'white',
                        color: v.group === g.id ? g.color : '#A0614A',
                      }}
                    >
                      {g.emoji} {g.name}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#F0E0D0] bg-white p-3 text-sm text-brown-light">
                  No groups yet. Create one below to link this visit.
                </div>
              )}

              <button
                onClick={() => setShowGroupForm((prev) => !prev)}
                className="mt-2 w-full py-2 rounded-xl border border-dashed border-[#F0E0D0] bg-transparent text-brown-mid font-bold text-sm cursor-pointer hover:border-orange-light hover:bg-orange-pale transition-colors"
              >
                {showGroupForm ? 'Hide new group form' : '+ Add a new group'}
              </button>

              {showGroupForm && (
                <div className="mt-3 rounded-2xl border border-[#F0E0D0] bg-white p-3 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-brown-mid mb-1">Group name</label>
                    <input
                      value={groupForm.name}
                      onChange={(e) => setGroupForm((prev) => ({ ...prev, name: e.target.value }))}
                      className="input-field"
                      placeholder="Friday Squad"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-brown-mid mb-1">Emoji</label>
                      <input
                        value={groupForm.emoji}
                        onChange={(e) => setGroupForm((prev) => ({ ...prev, emoji: e.target.value }))}
                        className="input-field text-center text-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-brown-mid mb-1">Color</label>
                      <input
                        type="color"
                        value={groupForm.color}
                        onChange={(e) => setGroupForm((prev) => ({ ...prev, color: e.target.value }))}
                        className="input-field h-[46px] p-1"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-brown-mid mb-1">Type</label>
                    <input
                      value={groupForm.type}
                      onChange={(e) => setGroupForm((prev) => ({ ...prev, type: e.target.value }))}
                      className="input-field"
                      placeholder="Friends, family, coworkers"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-brown-mid mb-1">Members</label>
                    <input
                      value={groupForm.membersText}
                      onChange={(e) => setGroupForm((prev) => ({ ...prev, membersText: e.target.value }))}
                      className="input-field"
                      placeholder="Enter names separated by commas"
                    />
                  </div>
                  <button
                    onClick={handleCreateGroup}
                    disabled={!groupForm.name.trim()}
                    className="w-full py-2.5 rounded-xl border-none font-bold text-sm text-white transition-all duration-150"
                    style={{
                      background: groupForm.name.trim() ? groupForm.color : '#F0E0D0',
                      cursor: groupForm.name.trim() ? 'pointer' : 'not-allowed',
                    }}
                  >
                    Create group
                  </button>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2.5">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 rounded-xl border border-[#F0E0D0] bg-white
                           text-brown-mid font-bold text-sm cursor-pointer
                           hover:bg-warm transition-colors"
              >
                ← Back
              </button>
              <button
                onClick={handleSave}
                disabled={!v.name}
                className="flex-[2] py-3 rounded-xl border-none font-bold text-sm text-white
                           transition-all duration-150"
                style={{
                  background: v.name ? '#FF6B2C' : '#F0E0D0',
                  boxShadow: v.name ? '0 4px 12px rgba(255,107,44,0.35)' : 'none',
                  cursor: v.name ? 'pointer' : 'not-allowed',
                }}
              >
                Save visit ✓
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
