import { useState } from 'react';
import { GROUPS, NEARBY, CUISINES, CUISINE_ICONS } from '../data';
import Stars from './Stars';
import ImageGrid from './ImageGrid';

const EMPTY_VISIT = {
  name: '',
  address: '',
  cuisine: 'Japanese',
  rating: 5,
  group: 'couple',
  notes: '',
  visitDate: new Date().toISOString().slice(0, 10),
  images: [],
};

export default function AddVisitModal({ onSave, onClose }) {
  const [step, setStep] = useState(1);
  const [searchQ, setSearchQ] = useState('');
  const [visit, setVisit] = useState(EMPTY_VISIT);

  const set = (key, val) => setVisit((v) => ({ ...v, [key]: val }));

  function pickNearby(r) {
    setVisit((v) => ({ ...v, name: r.name, address: r.address, cuisine: r.cuisine }));
    setStep(2);
  }

  function handleSave() {
    onSave({
      ...visit,
      id: Date.now(),
      partnerRating: null,
      googleRating: parseFloat((Math.random() * 1.5 + 3.5).toFixed(1)),
      lat: 51.47 + Math.random() * 0.025,
      lng: 0.27 + Math.random() * 0.08,
    });
  }

  const filteredNearby = NEARBY.filter(
    (r) => !searchQ || r.name.toLowerCase().includes(searchQ.toLowerCase())
  );

  return (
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
          width: '100%',
          maxWidth: 480,
          maxHeight: '92vh',
          overflowY: 'auto',
          padding: 20,
        }}
      >
        {/* Handle bar */}
        <div style={{ width: 36, height: 4, background: 'var(--border)', borderRadius: 2, margin: '0 auto 18px' }} />

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 900, fontSize: 20, color: 'var(--brown)', margin: 0 }}>
            {step === 1 ? 'Find a restaurant 🔍' : 'Your visit details ✍️'}
          </h2>
          <button
            onClick={onClose}
            style={{ background: 'var(--warm)', border: 'none', borderRadius: 999, width: 32, height: 32, fontSize: 18, color: 'var(--text-mid)', cursor: 'pointer' }}
          >
            ×
          </button>
        </div>

        {/* STEP 1 — Search */}
        {step === 1 && (
          <div>
            <input
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search a restaurant name…"
              style={{
                width: '100%', padding: '12px 14px',
                border: '1.5px solid var(--border)', borderRadius: 12,
                fontSize: 14, marginBottom: 14, boxSizing: 'border-box', outline: 'none',
                background: 'white',
              }}
            />

            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-soft)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>
              📍 Nearby places
            </div>

            {filteredNearby.map((r, i) => (
              <div
                key={i}
                onClick={() => pickNearby(r)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 14px',
                  background: 'white', borderRadius: 14, marginBottom: 8,
                  cursor: 'pointer', border: '1.5px solid var(--border)',
                  boxShadow: 'var(--shadow)',
                }}
              >
                <span style={{ fontSize: 26 }}>{CUISINE_ICONS[r.cuisine] || '🍽️'}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--brown)' }}>{r.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>{r.address}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 11, color: 'var(--orange)', fontWeight: 700 }}>{r.dist}</div>
                  <div style={{ fontSize: 11, color: 'var(--gold)' }}>★ {r.googleRating}</div>
                </div>
              </div>
            ))}

            <button
              onClick={() => setStep(2)}
              style={{
                width: '100%', padding: '12px 0',
                background: 'none', border: '2px dashed var(--border)',
                borderRadius: 12, color: 'var(--text-mid)',
                fontWeight: 700, fontSize: 14, marginTop: 4,
              }}
            >
              ✏️ Enter manually
            </button>
          </div>
        )}

        {/* STEP 2 — Details */}
        {step === 2 && (
          <div>
            {[
              ['Restaurant name *', 'name', 'text'],
              ['Address', 'address', 'text'],
              ['Visit date', 'visitDate', 'date'],
            ].map(([label, key, type]) => (
              <div key={key} style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-mid)', display: 'block', marginBottom: 4 }}>
                  {label}
                </label>
                <input
                  type={type}
                  value={visit[key]}
                  onChange={(e) => set(key, e.target.value)}
                  style={{
                    width: '100%', padding: '11px 14px',
                    border: '1.5px solid var(--border)', borderRadius: 12,
                    fontSize: 14, boxSizing: 'border-box', outline: 'none',
                    background: 'white',
                  }}
                />
              </div>
            ))}

            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-mid)', display: 'block', marginBottom: 4 }}>
                Cuisine
              </label>
              <select
                value={visit.cuisine}
                onChange={(e) => set('cuisine', e.target.value)}
                style={{
                  width: '100%', padding: '11px 14px',
                  border: '1.5px solid var(--border)', borderRadius: 12,
                  fontSize: 14, boxSizing: 'border-box', outline: 'none',
                  background: 'white',
                }}
              >
                {CUISINES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-mid)', display: 'block', marginBottom: 4 }}>
                Notes
              </label>
              <textarea
                value={visit.notes}
                onChange={(e) => set('notes', e.target.value)}
                rows={2}
                placeholder="How was it? What did you order?"
                style={{
                  width: '100%', padding: '11px 14px',
                  border: '1.5px solid var(--border)', borderRadius: 12,
                  fontSize: 14, boxSizing: 'border-box', outline: 'none',
                  resize: 'none', background: 'white',
                }}
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-mid)', display: 'block', marginBottom: 6 }}>
                Your rating
              </label>
              <Stars value={visit.rating} onChange={(r) => set('rating', r)} size={30} />
            </div>

            {/* Photo upload */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-mid)', display: 'block', marginBottom: 6 }}>
                📸 Photos
              </label>
              <ImageGrid
                images={visit.images}
                onAdd={(url) => set('images', [...visit.images, url])}
                onRemove={(i) => set('images', visit.images.filter((_, j) => j !== i))}
                editable={true}
              />
              {visit.images.length === 0 && (
                <div
                  style={{
                    textAlign: 'center', padding: '14px 0',
                    color: 'var(--text-soft)', fontSize: 13,
                    background: 'var(--warm)', borderRadius: 12,
                    border: '1.5px dashed var(--border)',
                  }}
                >
                  No photos yet — tap the camera to add
                </div>
              )}
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-mid)', display: 'block', marginBottom: 8 }}>
                Who did you go with?
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                {GROUPS.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => set('group', g.id)}
                    style={{
                      flex: 1, padding: '10px 8px', borderRadius: 12,
                      border: '2px solid',
                      borderColor: visit.group === g.id ? g.color : 'var(--border)',
                      background: visit.group === g.id ? g.color + '15' : 'white',
                      color: visit.group === g.id ? g.color : 'var(--text-soft)',
                      fontWeight: 700, fontSize: 13,
                    }}
                  >
                    {g.emoji} {g.name}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => setStep(1)}
                style={{
                  flex: 1, padding: '13px 0', borderRadius: 12,
                  border: '1.5px solid var(--border)',
                  background: 'white', color: 'var(--text-mid)',
                  fontWeight: 700, fontSize: 14,
                }}
              >
                ← Back
              </button>
              <button
                onClick={handleSave}
                disabled={!visit.name}
                style={{
                  flex: 2, padding: '13px 0', borderRadius: 12,
                  border: 'none',
                  background: visit.name ? 'var(--orange)' : 'var(--border)',
                  color: 'white', fontWeight: 700, fontSize: 14,
                  boxShadow: visit.name ? '0 4px 12px rgba(255,107,44,0.35)' : 'none',
                }}
              >
                Save visit ✓
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
