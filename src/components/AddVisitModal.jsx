import { useState } from 'react'
import { GROUPS, NEARBY, CUISINES, CUISINE_ICONS } from '../data'
import Stars from './Stars'
import ImageGrid from './ImageGrid'

const BLANK = {
  name: '', address: '', cuisine: 'Japanese',
  rating: 5, group: 'couple', notes: '',
  visitDate: new Date().toISOString().slice(0, 10),
  images: [],
}

export default function AddVisitModal({ onSave, onClose }) {
  const [step, setStep] = useState(1)
  const [searchQ, setSearchQ] = useState('')
  const [v, setV] = useState(BLANK)
  const set = (k, val) => setV((prev) => ({ ...prev, [k]: val }))

  const filtered = NEARBY.filter(
    (r) => !searchQ || r.name.toLowerCase().includes(searchQ.toLowerCase())
  )

  function pickNearby(r) {
    setV((prev) => ({ ...prev, name: r.name, address: r.address, cuisine: r.cuisine }))
    setStep(2)
  }

  function handleSave() {
    onSave({
      ...v,
      id: Date.now(),
      partnerRating: null,
      googleRating: parseFloat((Math.random() * 1.5 + 3.5).toFixed(1)),
      lat: 51.47 + Math.random() * 0.025,
      lng: 0.27 + Math.random() * 0.08,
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
              placeholder="Search a restaurant name…"
              className="input-field mb-3.5"
            />

            <p className="text-[11px] font-bold text-brown-light uppercase tracking-wide mb-2">
              📍 Nearby places
            </p>

            {filtered.map((r, i) => (
              <button
                key={i}
                onClick={() => pickNearby(r)}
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
                  <p className="text-[11px] font-bold text-orange">{r.dist}</p>
                  <p className="text-[11px] text-gold">★ {r.googleRating}</p>
                </div>
              </button>
            ))}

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
                  onChange={(e) => set(key, e.target.value)}
                  className="input-field"
                />
              </div>
            ))}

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
              <div className="flex gap-2">
                {GROUPS.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => set('group', g.id)}
                    className="flex-1 py-2.5 rounded-xl border-2 font-bold text-[13px] cursor-pointer transition-all duration-150"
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
