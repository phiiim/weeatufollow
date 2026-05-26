import { useState } from 'react';
import { GROUPS, CUISINE_ICONS } from '../data';
import Stars from './Stars';

export default function DetailModal({ restaurant, onClose, onDelete }) {
  const [lightbox, setLightbox] = useState(null);
  const group = GROUPS.find((g) => g.id === restaurant.group);

  return (
    <>
      <div
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(26,10,0,0.6)',
          zIndex: 200,
          display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
        }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div
          className="slide-up"
          style={{
            background: 'var(--cream)',
            borderRadius: '24px 24px 0 0',
            width: '100%', maxWidth: 480,
            maxHeight: '90vh', overflowY: 'auto',
          }}
        >
          {/* Handle */}
          <div style={{ width: 36, height: 4, background: 'var(--border)', borderRadius: 2, margin: '12px auto 0' }} />

          {/* Hero image or emoji banner */}
          {restaurant.images?.length > 0 ? (
            <div style={{ position: 'relative', height: 220, overflow: 'hidden' }}>
              <img
                src={restaurant.images[0]}
                alt={restaurant.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(26,10,0,0.65), transparent)' }} />
              <button
                onClick={onClose}
                style={{
                  position: 'absolute', top: 12, right: 12,
                  background: 'rgba(0,0,0,0.5)', color: 'white',
                  border: 'none', borderRadius: '50%',
                  width: 32, height: 32, fontSize: 18, cursor: 'pointer',
                }}
              >
                ×
              </button>
              <div style={{ position: 'absolute', bottom: 14, left: 16, right: 52 }}>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 900, fontSize: 20, color: 'white', margin: 0 }}>
                  {restaurant.name}
                </h2>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>{restaurant.address}</div>
              </div>
            </div>
          ) : (
            <div style={{ background: 'var(--warm)', height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, position: 'relative' }}>
              {CUISINE_ICONS[restaurant.cuisine] || '🍽️'}
              <button
                onClick={onClose}
                style={{
                  position: 'absolute', top: 12, right: 12,
                  background: 'var(--border)', border: 'none', borderRadius: '50%',
                  width: 32, height: 32, fontSize: 18, color: 'var(--text-mid)', cursor: 'pointer',
                }}
              >
                ×
              </button>
            </div>
          )}

          <div style={{ padding: '16px 18px 24px' }}>
            {/* Name + address (only if no hero image) */}
            {!(restaurant.images?.length > 0) && (
              <div style={{ marginBottom: 14 }}>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 900, fontSize: 20, color: 'var(--brown)', margin: 0 }}>
                  {restaurant.name}
                </h2>
                <div style={{ fontSize: 12, color: 'var(--text-soft)', marginTop: 2 }}>{restaurant.address}</div>
              </div>
            )}

            {/* Rating cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
              <div style={{ background: 'var(--orange-pale)', borderRadius: 12, padding: 12 }}>
                <div style={{ fontSize: 11, color: 'var(--orange-light)', fontWeight: 700, marginBottom: 5 }}>YOUR RATING</div>
                <Stars value={restaurant.rating} size={20} />
              </div>
              <div style={{ background: 'var(--warm)', borderRadius: 12, padding: 12 }}>
                <div style={{ fontSize: 11, color: 'var(--text-soft)', fontWeight: 700, marginBottom: 5 }}>GOOGLE</div>
                <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 900, fontSize: 22, color: 'var(--gold)' }}>
                  ★ {restaurant.googleRating}
                </div>
              </div>
            </div>

            {/* Partner rating */}
            {restaurant.partnerRating && (
              <div style={{ background: 'var(--sage-light)', borderRadius: 12, padding: 12, marginBottom: 12 }}>
                <div style={{ fontSize: 11, color: 'var(--sage)', fontWeight: 700, marginBottom: 5 }}>
                  {group?.members[1]?.toUpperCase()}'S RATING
                </div>
                <Stars value={restaurant.partnerRating} size={18} />
              </div>
            )}

            {/* Notes */}
            {restaurant.notes && (
              <div style={{ background: 'white', borderRadius: 12, padding: 12, marginBottom: 12, border: '1px solid var(--border)' }}>
                <p style={{ fontSize: 13, color: 'var(--text-mid)', fontStyle: 'italic', lineHeight: 1.6, margin: 0 }}>
                  "{restaurant.notes}"
                </p>
              </div>
            )}

            {/* Photo gallery */}
            {restaurant.images?.length > 1 && (
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-soft)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>
                  All photos
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                  {restaurant.images.map((img, i) => (
                    <div
                      key={i}
                      onClick={() => setLightbox(img)}
                      style={{ aspectRatio: '1', borderRadius: 10, overflow: 'hidden', cursor: 'pointer' }}
                    >
                      <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Meta row */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <div style={{ flex: 1, padding: 10, background: group?.color + '15', borderRadius: 12, textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: 'var(--text-soft)', fontWeight: 700 }}>GROUP</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: group?.color, marginTop: 2 }}>
                  {restaurant.group === 'couple' ? '❤️' : '👥'} {group?.name}
                </div>
              </div>
              <div style={{ flex: 1, padding: 10, background: 'var(--warm)', borderRadius: 12, textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: 'var(--text-soft)', fontWeight: 700 }}>DATE</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--brown)', marginTop: 2 }}>{restaurant.visitDate}</div>
              </div>
            </div>

            <button
              onClick={() => onDelete(restaurant.id)}
              style={{
                width: '100%', padding: 12, borderRadius: 12,
                border: '1.5px solid #FFE0E0', background: 'white',
                color: '#D94040', fontWeight: 700, fontSize: 14, cursor: 'pointer',
              }}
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
          className="fade-in"
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.92)',
            zIndex: 300,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 20,
          }}
        >
          <img src={lightbox} alt="" style={{ maxWidth: '100%', maxHeight: '90vh', borderRadius: 12, objectFit: 'contain' }} />
          <button
            onClick={() => setLightbox(null)}
            style={{
              position: 'absolute', top: 16, right: 16,
              background: 'rgba(255,255,255,0.15)', border: 'none',
              color: 'white', borderRadius: '50%',
              width: 36, height: 36, fontSize: 20, cursor: 'pointer',
            }}
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}
