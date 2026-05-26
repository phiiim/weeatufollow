import { useState } from 'react'
import { GROUPS, CUISINE_ICONS } from '../data'
import Stars from './Stars'

export default function DetailModal({ restaurant: r, onClose, onDelete }) {
  const [lightbox, setLightbox] = useState(null)
  const group = GROUPS.find((g) => g.id === r.group)

  return (
    <>
      <div
        className="fixed inset-0 bg-brown/60 z-50 flex items-end justify-center"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className="animate-slide-up bg-cream rounded-t-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

          {/* Handle */}
          <div className="w-9 h-1 bg-[#F0E0D0] rounded-full mx-auto mt-3" />

          {/* Hero */}
          {r.images?.length > 0 ? (
            <div className="relative h-56 overflow-hidden mt-1">
              <img src={r.images[0]} alt={r.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-brown/60 to-transparent" />
              <button
                onClick={onClose}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50
                           text-white border-none flex items-center justify-center text-lg cursor-pointer"
              >
                ×
              </button>
              <div className="absolute bottom-3.5 left-4 right-12">
                <h2 className="font-display font-black text-xl text-white">{r.name}</h2>
                <p className="text-xs text-white/80 mt-0.5">{r.address}</p>
              </div>
            </div>
          ) : (
            <div className="relative h-24 bg-warm flex items-center justify-center text-5xl mt-1">
              {CUISINE_ICONS[r.cuisine] || '🍽️'}
              <button
                onClick={onClose}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#F0E0D0]
                           border-none text-brown-mid flex items-center justify-center text-lg cursor-pointer"
              >
                ×
              </button>
            </div>
          )}

          <div className="p-4 pb-6">
            {/* Title when no hero */}
            {!r.images?.length && (
              <div className="mb-3">
                <h2 className="font-display font-black text-xl text-brown">{r.name}</h2>
                <p className="text-xs text-brown-light mt-0.5">{r.address}</p>
              </div>
            )}

            {/* Rating grid */}
            <div className="grid grid-cols-2 gap-2.5 mb-3">
              <div className="bg-orange-pale rounded-xl p-3">
                <p className="text-[11px] font-bold text-orange-light mb-1.5">YOUR RATING</p>
                <Stars value={r.rating} size={20} />
              </div>
              <div className="bg-warm rounded-xl p-3">
                <p className="text-[11px] font-bold text-brown-light mb-1">GOOGLE</p>
                <p className="font-display font-black text-2xl text-gold">★ {r.googleRating}</p>
              </div>
            </div>

            {/* Partner rating */}
            {r.partnerRating && (
              <div className="bg-sage-light rounded-xl p-3 mb-3">
                <p className="text-[11px] font-bold text-sage mb-1.5">
                  {group?.members[1]?.toUpperCase()}'S RATING
                </p>
                <Stars value={r.partnerRating} size={18} />
              </div>
            )}

            {/* Notes */}
            {r.notes && (
              <div className="bg-white rounded-xl border border-[#F0E0D0] p-3 mb-3">
                <p className="text-sm text-brown-mid italic leading-relaxed">"{r.notes}"</p>
              </div>
            )}

            {/* Photo gallery */}
            {r.images?.length > 1 && (
              <div className="mb-3">
                <p className="text-[11px] font-bold text-brown-light uppercase tracking-wide mb-2">
                  All photos
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {r.images.map((img, i) => (
                    <div
                      key={i}
                      onClick={() => setLightbox(img)}
                      className="aspect-square rounded-xl overflow-hidden cursor-pointer
                                 hover:opacity-90 transition-opacity"
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Meta */}
            <div className="flex gap-2 mb-3.5">
              <div
                className="flex-1 p-2.5 rounded-xl text-center"
                style={{ background: group?.color + '15' }}
              >
                <p className="text-[11px] font-bold text-brown-light">GROUP</p>
                <p className="text-sm font-bold mt-0.5" style={{ color: group?.color }}>
                  {r.group === 'couple' ? '❤️' : '👥'} {group?.name}
                </p>
              </div>
              <div className="flex-1 p-2.5 rounded-xl bg-warm text-center">
                <p className="text-[11px] font-bold text-brown-light">DATE</p>
                <p className="text-sm font-bold text-brown mt-0.5">{r.visitDate}</p>
              </div>
            </div>

            <button
              onClick={() => onDelete(r.id)}
              className="w-full py-3 rounded-xl border border-red-100 bg-white
                         text-red-500 font-bold text-sm cursor-pointer
                         hover:bg-red-50 transition-colors"
            >
              🗑️ Remove this visit
            </button>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 bg-black/92 z-[60] animate-fade-in
                     flex items-center justify-center p-5"
        >
          <img src={lightbox} alt="" className="max-w-full max-h-[90vh] rounded-xl object-contain" />
          <button
            onClick={() => setLightbox(null)}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/15
                       text-white border-none flex items-center justify-center
                       text-xl cursor-pointer hover:bg-white/25 transition-colors"
          >
            ×
          </button>
        </div>
      )}
    </>
  )
}
