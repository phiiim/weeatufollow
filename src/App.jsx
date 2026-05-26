import { useState } from 'react';
import { SAMPLE_RESTAURANTS, GROUPS, CUISINE_ICONS } from './data';
import Stars from './components/Stars';
import MapView from './components/MapView';
import AICard from './components/AICard';
import AddVisitModal from './components/AddVisitModal';
import DetailModal from './components/DetailModal';

const TABS = [
  ['visits', '🍽️', 'Visits'],
  ['map',    '🗺️',  'Map'],
  ['groups', '👥', 'Groups'],
  ['ai',     '✨',  'AI'],
];

export default function App() {
  const [tab, setTab] = useState('visits');
  const [restaurants, setRestaurants] = useState(SAMPLE_RESTAURANTS);
  const [filterGroup, setFilterGroup] = useState('all');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [selected, setSelected] = useState(null);

  const filtered = restaurants.filter(
    (r) =>
      (filterGroup === 'all' || r.group === filterGroup) &&
      (r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.cuisine.toLowerCase().includes(search.toLowerCase()))
  );

  const avg =
    restaurants.length
      ? (restaurants.reduce((a, r) => a + r.rating, 0) / restaurants.length).toFixed(1)
      : '—';

  function handleSave(visit) {
    setRestaurants((prev) => [visit, ...prev]);
    setShowAdd(false);
  }

  function handleDelete(id) {
    setRestaurants((prev) => prev.filter((r) => r.id !== id));
    setSelected(null);
  }

  return (
    <div
      style={{
        fontFamily: "'Outfit', sans-serif",
        background: 'var(--cream)',
        minHeight: '100vh',
        maxWidth: 480,
        margin: '0 auto',
        paddingBottom: 80,
        position: 'relative',
      }}
    >
      {/* ─── HEADER ─── */}
      <div
        style={{
          background: 'white',
          padding: '18px 18px 0',
          borderBottom: '1px solid var(--border)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div>
            <h1
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 22,
                fontWeight: 900,
                color: 'var(--brown)',
                margin: 0,
                letterSpacing: '-0.3px',
              }}
            >
              I Eat <span style={{ color: 'var(--orange)' }}>We</span> Follow
            </h1>
            <p style={{ fontSize: 12, color: 'var(--text-soft)', margin: '2px 0 0', fontWeight: 500 }}>
              {restaurants.length} places · avg {avg}★
            </p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            style={{
              background: 'var(--orange)',
              color: 'white',
              border: 'none',
              borderRadius: 12,
              padding: '10px 15px',
              fontWeight: 700,
              fontSize: 13,
              boxShadow: '0 4px 12px rgba(255,107,44,0.35)',
              cursor: 'pointer',
            }}
          >
            + Log visit
          </button>
        </div>

        {/* Tab bar */}
        <div style={{ display: 'flex', borderTop: '1px solid var(--border)' }}>
          {TABS.map(([id, icon, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              style={{
                flex: 1,
                padding: '10px 0',
                border: 'none',
                background: 'none',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer',
                color: tab === id ? 'var(--orange)' : 'var(--text-soft)',
                borderBottom: tab === id ? '2.5px solid var(--orange)' : '2.5px solid transparent',
                transition: 'all 0.15s',
              }}
            >
              <div style={{ fontSize: 18 }}>{icon}</div>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ─── CONTENT ─── */}
      <div style={{ padding: '16px 14px 0' }}>

        {/* VISITS */}
        {tab === 'visits' && (
          <div className="fade-up">
            {/* Search */}
            <div style={{ position: 'relative', marginBottom: 10 }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 15, pointerEvents: 'none' }}>
                🔍
              </span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search restaurants, cuisines…"
                style={{
                  width: '100%', padding: '10px 12px 10px 36px',
                  border: '1.5px solid var(--border)', borderRadius: 12,
                  fontSize: 14, background: 'white', outline: 'none', boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Group filter */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 14, overflowX: 'auto', paddingBottom: 2 }}>
              {[['all', 'All 🍽️'], ['couple', '❤️ Couple'], ['friends', '👥 Friends']].map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setFilterGroup(id)}
                  style={{
                    flexShrink: 0, padding: '6px 14px', borderRadius: 999,
                    border: '1.5px solid',
                    borderColor: filterGroup === id ? 'var(--orange)' : 'var(--border)',
                    background: filterGroup === id ? 'var(--orange-pale)' : 'white',
                    color: filterGroup === id ? 'var(--orange)' : 'var(--text-mid)',
                    fontSize: 12, fontWeight: 700, cursor: 'pointer',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {filtered.length === 0 && (
              <div style={{ textAlign: 'center', padding: '50px 0', color: 'var(--text-soft)', fontSize: 14 }}>
                No restaurants found
              </div>
            )}

            {filtered.map((r, i) => {
              const group = GROUPS.find((g) => g.id === r.group);
              return (
                <div
                  key={r.id}
                  onClick={() => setSelected(r)}
                  className="fade-up"
                  style={{
                    background: 'white', borderRadius: 18,
                    border: '1px solid var(--border)',
                    marginBottom: 12, overflow: 'hidden', cursor: 'pointer',
                    boxShadow: 'var(--shadow)',
                    animationDelay: `${i * 0.04}s`,
                    transition: 'transform 0.15s, box-shadow 0.15s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(44,24,16,0.14)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = 'var(--shadow)'; }}
                >
                  {/* Cover */}
                  {r.images?.length > 0 ? (
                    <div style={{ position: 'relative', height: 160, overflow: 'hidden' }}>
                      <img src={r.images[0]} alt={r.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      {r.images.length > 1 && (
                        <span style={{
                          position: 'absolute', bottom: 8, right: 8,
                          background: 'rgba(0,0,0,0.6)', color: 'white',
                          fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 999,
                        }}>
                          +{r.images.length - 1} photos
                        </span>
                      )}
                      <GroupBadge group={group} />
                    </div>
                  ) : (
                    <div style={{ height: 72, background: 'var(--warm)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, position: 'relative' }}>
                      {CUISINE_ICONS[r.cuisine] || '🍽️'}
                      <GroupBadge group={group} />
                    </div>
                  )}

                  {/* Body */}
                  <div style={{ padding: '12px 14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 5 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 16, color: 'var(--brown)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {r.name}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-soft)', marginTop: 2 }}>{r.address}</div>
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-soft)', flexShrink: 0, marginLeft: 8, textAlign: 'right' }}>
                        {r.visitDate}
                      </div>
                    </div>
                    <Stars value={r.rating} size={16} />
                    {r.notes && (
                      <p style={{
                        fontSize: 12, color: 'var(--text-mid)', margin: '8px 0 0',
                        fontStyle: 'italic', lineHeight: 1.5,
                        display: '-webkit-box', WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical', overflow: 'hidden',
                      }}>
                        "{r.notes}"
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* MAP */}
        {tab === 'map' && (
          <div className="fade-up">
            <div style={{ background: 'white', borderRadius: 18, border: '1px solid var(--border)', padding: 14, marginBottom: 12, boxShadow: 'var(--shadow)' }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: 'var(--brown)', margin: '0 0 12px', fontWeight: 900 }}>
                Food footprint 🗺️
              </h2>
              <MapView restaurants={restaurants} />
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 12 }}>
              {[['🍽️', restaurants.length, 'Visited'], ['⭐', avg, 'Avg rating'], ['👥', GROUPS.length, 'Groups']].map(([icon, val, label]) => (
                <div key={label} style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 14, padding: '12px 8px', textAlign: 'center', boxShadow: 'var(--shadow)' }}>
                  <div style={{ fontSize: 20, marginBottom: 2 }}>{icon}</div>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 900, fontSize: 22, color: 'var(--brown)' }}>{val}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-soft)', fontWeight: 600 }}>{label}</div>
                </div>
              ))}
            </div>

            {/* List */}
            {restaurants.map((r) => (
              <div
                key={r.id}
                onClick={() => setSelected(r)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  background: 'white', borderRadius: 14,
                  border: '1px solid var(--border)', padding: '10px 14px',
                  marginBottom: 8, cursor: 'pointer', boxShadow: 'var(--shadow)',
                }}
              >
                {r.images?.length > 0 ? (
                  <img src={r.images[0]} alt="" style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                ) : (
                  <div style={{ width: 44, height: 44, borderRadius: 10, background: 'var(--warm)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                    {CUISINE_ICONS[r.cuisine] || '🍽️'}
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--brown)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-soft)' }}>{r.cuisine} · {r.visitDate}</div>
                </div>
                <Stars value={r.rating} size={13} />
              </div>
            ))}
          </div>
        )}

        {/* GROUPS */}
        {tab === 'groups' && (
          <div className="fade-up">
            {GROUPS.map((g) => {
              const gr = restaurants.filter((r) => r.group === g.id);
              const gavg = gr.length
                ? (gr.reduce((a, r) => a + r.rating, 0) / gr.length).toFixed(1)
                : '—';
              const disputes = gr.filter(
                (r) => r.partnerRating !== null && Math.abs(r.rating - (r.partnerRating || 0)) >= 2
              ).length;

              return (
                <div key={g.id} style={{ background: 'white', borderRadius: 18, border: '1px solid var(--border)', padding: 16, marginBottom: 14, boxShadow: 'var(--shadow)' }}>
                  {/* Group header */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid var(--border)' }}>
                    <div style={{ width: 48, height: 48, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, background: g.color + '22' }}>
                      {g.emoji}
                    </div>
                    <div>
                      <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 900, fontSize: 18, color: 'var(--brown)' }}>{g.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>{g.type} · {g.members.join(', ')}</div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 14 }}>
                    {[['Places', gr.length], ['Avg ★', gavg], ['Disputes', disputes]].map(([label, val]) => (
                      <div key={label} style={{ background: 'var(--warm)', borderRadius: 12, padding: '10px 6px', textAlign: 'center' }}>
                        <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 900, fontSize: 20, color: g.color }}>{val}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-soft)', fontWeight: 700 }}>{label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Mutual ratings */}
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-soft)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>
                    Mutual ratings
                  </div>
                  {gr.map((r) => (
                    <div key={r.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
                        {r.images?.length > 0 ? (
                          <img src={r.images[0]} alt="" style={{ width: 30, height: 30, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
                        ) : (
                          <span style={{ fontSize: 18, flexShrink: 0 }}>{CUISINE_ICONS[r.cuisine] || '🍽️'}</span>
                        )}
                        <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--brown)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {r.name}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                        <span style={{ fontSize: 11, padding: '2px 7px', borderRadius: 999, background: 'var(--orange-pale)', color: 'var(--orange)', fontWeight: 700 }}>
                          You {r.rating}★
                        </span>
                        {r.partnerRating && (
                          <span style={{ fontSize: 11, padding: '2px 7px', borderRadius: 999, background: g.color + '18', color: g.color, fontWeight: 700 }}>
                            {g.members[1]} {r.partnerRating}★
                          </span>
                        )}
                      </div>
                    </div>
                  ))}

                  {gr.length === 0 && (
                    <p style={{ textAlign: 'center', color: 'var(--text-soft)', fontSize: 13, padding: '16px 0' }}>
                      No visits logged for this group yet
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* AI */}
        {tab === 'ai' && (
          <div className="fade-up">
            <AICard restaurants={restaurants} />

            {/* Taste profile */}
            <div style={{ background: 'white', borderRadius: 18, border: '1px solid var(--border)', padding: 16, boxShadow: 'var(--shadow)' }}>
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 900, fontSize: 17, color: 'var(--brown)', margin: '0 0 14px' }}>
                Taste profile 📊
              </h3>
              {Object.entries(
                restaurants.reduce((acc, r) => {
                  acc[r.cuisine] = (acc[r.cuisine] || 0) + 1;
                  return acc;
                }, {})
              )
                .sort((a, b) => b[1] - a[1])
                .map(([cuisine, count]) => (
                  <div key={cuisine} style={{ marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600, color: 'var(--text-mid)', marginBottom: 4 }}>
                      <span>{CUISINE_ICONS[cuisine] || '🍽️'} {cuisine}</span>
                      <span style={{ color: 'var(--text-soft)' }}>{count} visit{count > 1 ? 's' : ''}</span>
                    </div>
                    <div style={{ background: 'var(--border)', borderRadius: 999, height: 7, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', borderRadius: 999, background: 'var(--orange)',
                        width: `${(count / restaurants.length) * 100}%`,
                        transition: 'width 0.6s cubic-bezier(0.34,1.56,0.64,1)',
                      }} />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* ─── BOTTOM NAV ─── */}
      <div
        style={{
          position: 'fixed', bottom: 0,
          left: '50%', transform: 'translateX(-50%)',
          width: '100%', maxWidth: 480,
          background: 'white', borderTop: '1px solid var(--border)',
          display: 'flex', zIndex: 100,
          boxShadow: '0 -4px 20px rgba(44,24,16,0.08)',
        }}
      >
        {TABS.map(([id, icon, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            style={{
              flex: 1, padding: '8px 0 12px',
              border: 'none', background: 'none', cursor: 'pointer',
              color: tab === id ? 'var(--orange)' : 'var(--text-soft)',
              fontSize: 10, fontWeight: 700, transition: 'color 0.15s',
            }}
          >
            <div style={{ fontSize: 22 }}>{icon}</div>
            {label}
          </button>
        ))}
      </div>

      {/* ─── MODALS ─── */}
      {showAdd && (
        <AddVisitModal
          onSave={handleSave}
          onClose={() => setShowAdd(false)}
        />
      )}

      {selected && (
        <DetailModal
          restaurant={selected}
          onClose={() => setSelected(null)}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

function GroupBadge({ group }) {
  if (!group) return null;
  return (
    <div style={{
      position: 'absolute', top: 8, left: 8,
      background: 'rgba(255,255,255,0.92)', borderRadius: 999,
      padding: '3px 10px', fontSize: 11, fontWeight: 700,
      color: group.color,
    }}>
      {group.id === 'couple' ? '❤️' : '👥'} {group.name}
    </div>
  );
}
