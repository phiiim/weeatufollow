import { useEffect, useState } from 'react'
import { CUISINE_ICONS } from './data'
import Stars from './components/Stars'
import MapView from './components/MapView'
import AICard from './components/AICard'
import AddVisitModal from './components/AddVisitModal'
import DetailModal from './components/DetailModal'
import GroupModal from './components/GroupModal'
import { createRestaurant, deleteRestaurant, getAppData, saveGroup, updateRestaurant } from './lib/api'

const TABS = [
  { id: 'visits', icon: '🍽️', label: 'Visits' },
  { id: 'map',    icon: '🗺️',  label: 'Map' },
  { id: 'groups', icon: '👥', label: 'Groups' },
  { id: 'ai',     icon: '✨',  label: 'AI' },
]

export default function App() {
  const [tab, setTab]               = useState('visits')
  const [restaurants, setRestaurants] = useState([])
  const [groups, setGroups]         = useState([])
  const [filterGroup, setFilterGroup] = useState('all')
  const [search, setSearch]         = useState('')
  const [showAdd, setShowAdd]       = useState(false)
  const [selected, setSelected]     = useState(null)
  const [groupModal, setGroupModal] = useState(null)
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadData() {
      try {
        const data = await getAppData()
        if (cancelled) return
        setRestaurants(data.restaurants || [])
        setGroups(data.groups || [])
      } catch {
        if (cancelled) return
        setError('Could not load saved data from the backend.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadData()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (filterGroup !== 'all' && !groups.some((group) => group.id === filterGroup)) {
      setFilterGroup('all')
    }
  }, [groups, filterGroup])

  const filtered = restaurants.filter(
    (r) =>
      (filterGroup === 'all' || r.group === filterGroup) &&
      (r.name.toLowerCase().includes(search.toLowerCase()) ||
       r.cuisine.toLowerCase().includes(search.toLowerCase()))
  )

  const avg = restaurants.length
    ? (restaurants.reduce((a, r) => a + r.rating, 0) / restaurants.length).toFixed(1)
    : '—'

  const handleSave = async (restaurant) => {
    const saved = await createRestaurant(restaurant)
    setRestaurants((prev) => [saved, ...prev])
    setShowAdd(false)
  }

  const handleDelete = async (id) => {
    await deleteRestaurant(id)
    setRestaurants((prev) => prev.filter((restaurant) => restaurant.id !== id))
    setSelected(null)
  }

  const handleUpdate = async (updated) => {
    const saved = await updateRestaurant(updated)
    setRestaurants((prev) => prev.map((restaurant) => (restaurant.id === saved.id ? saved : restaurant)))
    setSelected(saved)
  }

  const handleSaveGroup = async (group) => {
    const saved = await saveGroup(group)
    setGroups((prev) => {
      const exists = prev.some((entry) => entry.id === saved.id)
      return exists
        ? prev.map((entry) => (entry.id === saved.id ? saved : entry))
        : [...prev, saved]
    })
    setGroupModal(null)
    return saved
  }

  const openNewGroup = () => setGroupModal({ mode: 'add', group: null })
  const openEditGroup = (group) => setGroupModal({ mode: 'edit', group })

  return (
    <div className="font-body bg-cream min-h-screen max-w-lg mx-auto pb-20">

      {/* ── STICKY HEADER ── */}
      <header className="bg-white border-b border-[#F0E0D0] sticky top-0 z-40 pt-4 px-4">
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <h1 className="font-display font-black text-[22px] text-brown tracking-tight leading-none">
              You Eat <span className="text-orange">I</span> Follow
            </h1>
            <p className="text-[12px] text-brown-light font-medium mt-0.5">
              {restaurants.length} places · avg {avg}★
            </p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="btn-orange px-4 py-2.5 text-sm font-bold"
          >
            + Log visit
          </button>
        </div>

        {/* Tab row */}
        <div className="flex border-t border-[#F0E0D0]">
          {TABS.map(({ id, icon, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`tab-btn ${tab === id ? 'text-orange border-b-2 border-orange' : 'text-brown-light border-b-2 border-transparent'}`}
            >
              <span className="text-[18px]">{icon}</span>
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* ── MAIN CONTENT ── */}
      <main className="px-3.5 pt-4">

        {/* ────── VISITS ────── */}
        {tab === 'visits' && (
          <div className="animate-fade-up">
            {error && (
              <div className="card p-3 mb-3 text-sm text-red-600 bg-red-50 border-red-100">
                {error}
              </div>
            )}

            {/* Search */}
            <div className="relative mb-2.5">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[15px] pointer-events-none">🔍</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search restaurants, cuisines…"
                className="input-field pl-9"
              />
            </div>

            {/* Filter pills */}
            <div className="flex gap-1.5 mb-3.5 overflow-x-auto pb-0.5">
              {[['all', 'All 🍽️'], ...groups.map((group) => [group.id, `${group.emoji} ${group.name}`])].map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setFilterGroup(id)}
                  className={`flex-shrink-0 px-3.5 py-1.5 rounded-full border text-xs font-bold cursor-pointer transition-colors
                    ${filterGroup === id
                      ? 'border-orange bg-orange-pale text-orange'
                      : 'border-[#F0E0D0] bg-white text-brown-mid hover:border-orange-light'}`}
                >
                  {label}
                </button>
              ))}
            </div>

            {filtered.length === 0 && (
              <div className="text-center py-12 text-brown-light text-sm">No restaurants found</div>
            )}

            {filtered.map((r, i) => {
              const group = groups.find((g) => g.id === r.group)
              return (
                <article
                  key={r.id}
                  onClick={() => setSelected(r)}
                  className="card mb-3 overflow-hidden cursor-pointer
                             hover:-translate-y-0.5 hover:shadow-card-hover transition-all duration-150 animate-fade-up"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  {/* Cover */}
                  {r.images?.length > 0 ? (
                    <div className="relative h-40 overflow-hidden">
                      <img src={r.images[0]} alt={r.name} className="w-full h-full object-cover" />
                      {r.images.length > 1 && (
                        <span className="absolute bottom-2 right-2 pill bg-black/60 text-white">
                          +{r.images.length - 1} photos
                        </span>
                      )}
                      <GroupBadge group={group} />
                    </div>
                  ) : (
                    <div className="relative h-16 bg-warm flex items-center justify-center text-4xl">
                      {CUISINE_ICONS[r.cuisine] || '🍽️'}
                      <GroupBadge group={group} />
                    </div>
                  )}

                  {/* Body */}
                  <div className="px-3.5 py-3">
                    <div className="flex justify-between items-start mb-1.5">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-display font-bold text-base text-brown truncate">{r.name}</h3>
                        <p className="text-xs text-brown-light mt-0.5 truncate">{r.address}</p>
                      </div>
                      <span className="text-[11px] text-brown-light ml-2 flex-shrink-0">{r.visitDate}</span>
                    </div>
                    <Stars value={r.rating} size={16} />
                    {r.notes && (
                      <p className="text-xs text-brown-mid italic mt-2 leading-relaxed line-clamp-2">
                        "{r.notes}"
                      </p>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}

        {/* ────── MAP ────── */}
        {tab === 'map' && (
          <div className="animate-fade-up">
            <div className="card p-3.5 mb-3">
              <h2 className="font-display font-black text-lg text-brown mb-3">Food footprint 🗺️</h2>
              <MapView restaurants={restaurants} groups={groups} />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-2.5 mb-3">
              {[['🍽️', restaurants.length, 'Visited'], ['⭐', avg, 'Avg rating'], ['👥', groups.length, 'Groups']].map(([icon, val, label]) => (
                <div key={label} className="card p-3 text-center">
                  <span className="text-xl">{icon}</span>
                  <p className="font-display font-black text-[22px] text-brown mt-0.5">{val}</p>
                  <p className="text-[11px] text-brown-light font-semibold">{label}</p>
                </div>
              ))}
            </div>

            {restaurants.map((r) => (
              <button
                key={r.id}
                onClick={() => setSelected(r)}
                className="flex items-center gap-2.5 w-full text-left
                           card px-3.5 py-2.5 mb-2 cursor-pointer
                           hover:shadow-card-hover transition-shadow duration-150"
              >
                {r.images?.length > 0 ? (
                  <img src={r.images[0]} alt="" className="w-11 h-11 rounded-xl object-cover flex-shrink-0" />
                ) : (
                  <div className="w-11 h-11 rounded-xl bg-warm flex items-center justify-center text-xl flex-shrink-0">
                    {CUISINE_ICONS[r.cuisine] || '🍽️'}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[13px] text-brown truncate">{r.name}</p>
                  <p className="text-[11px] text-brown-light">{r.cuisine} · {r.visitDate}</p>
                </div>
                <Stars value={r.rating} size={13} />
              </button>
            ))}
          </div>
        )}

        {/* ────── GROUPS ────── */}
        {tab === 'groups' && (
          <div className="animate-fade-up">
            <div className="flex justify-end mb-3">
              <button onClick={openNewGroup} className="btn-orange px-4 py-2 text-sm">
                + New group
              </button>
            </div>

            {groups.length === 0 && (
              <div className="card p-4 text-center text-sm text-brown-light mb-3.5">
                No groups yet. Create your first group to start saving shared reviews.
              </div>
            )}

            {groups.map((g) => {
              const gr  = restaurants.filter((r) => r.group === g.id)
              const avg = gr.length
                ? (gr.reduce((a, r) => a + r.rating, 0) / gr.length).toFixed(1) : '—'
              const disputes = gr.filter(
                (r) => r.partnerRating != null && Math.abs(r.rating - r.partnerRating) >= 2
              ).length

              return (
                <div key={g.id} className="card p-4 mb-3.5">
                  {/* Group header */}
                  <div className="flex items-center gap-3 pb-3.5 mb-3.5 border-b border-[#F0E0D0]">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                      style={{ background: g.color + '22' }}
                    >
                      {g.emoji}
                    </div>
                    <div>
                      <h3 className="font-display font-black text-[18px] text-brown">{g.name}</h3>
                      <p className="text-xs text-brown-light">{g.type} · {g.members.join(', ')}</p>
                    </div>
                    <button
                      onClick={() => openEditGroup(g)}
                      className="ml-auto text-xs font-bold text-orange bg-orange-pale px-3 py-1.5 rounded-full"
                    >
                      Edit
                    </button>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 mb-3.5">
                    {[['Places', gr.length], ['Avg ★', avg], ['Disputes', disputes]].map(([label, val]) => (
                      <div key={label} className="bg-warm rounded-xl p-2.5 text-center">
                        <p className="font-display font-black text-xl" style={{ color: g.color }}>{val}</p>
                        <p className="text-[10px] text-brown-light font-bold">{label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Mutual ratings */}
                  <p className="text-[11px] font-bold text-brown-light uppercase tracking-wide mb-2">
                    Mutual ratings
                  </p>
                  {gr.length === 0 && (
                    <p className="text-center text-brown-light text-sm py-4">No visits logged yet</p>
                  )}
                  {gr.map((r) => (
                    <div key={r.id} className="flex items-center justify-between py-2 border-b border-[#F0E0D0] last:border-0">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        {r.images?.length > 0 ? (
                          <img src={r.images[0]} alt="" className="w-7 h-7 rounded-lg object-cover flex-shrink-0" />
                        ) : (
                          <span className="text-[18px] flex-shrink-0">{CUISINE_ICONS[r.cuisine] || '🍽️'}</span>
                        )}
                        <span className="font-semibold text-[13px] text-brown truncate">{r.name}</span>
                      </div>
                      <div className="flex gap-1 flex-shrink-0">
                        <span className="pill bg-orange-pale text-orange">You {r.rating}★</span>
                        {r.partnerRating && (
                          <span className="pill" style={{ background: g.color + '18', color: g.color }}>
                            {g.members[1]} {r.partnerRating}★
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
        )}

        {/* ────── AI ────── */}
        {tab === 'ai' && (
          <div className="animate-fade-up">
            <AICard restaurants={restaurants} />

            <div className="card p-4">
              <h3 className="font-display font-black text-[17px] text-brown mb-3.5">Taste profile 📊</h3>
              {Object.entries(
                restaurants.reduce((acc, r) => {
                  acc[r.cuisine] = (acc[r.cuisine] || 0) + 1
                  return acc
                }, {})
              )
                .sort(([, a], [, b]) => b - a)
                .map(([cuisine, count]) => (
                  <div key={cuisine} className="mb-2.5">
                    <div className="flex justify-between text-[13px] font-semibold text-brown-mid mb-1">
                      <span>{CUISINE_ICONS[cuisine] || '🍽️'} {cuisine}</span>
                      <span className="text-brown-light">{count} visit{count > 1 ? 's' : ''}</span>
                    </div>
                    <div className="h-1.5 bg-[#F0E0D0] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-orange transition-all duration-700"
                        style={{ width: `${(count / restaurants.length) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </main>

      {/* ── BOTTOM NAV ── */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg
                      bg-white border-t border-[#F0E0D0] flex shadow-top-bar z-40">
        {TABS.map(({ id, icon, label }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`tab-btn ${tab === id ? 'text-orange' : 'text-brown-light hover:text-brown-mid'}`}
          >
            <span className="text-[22px]">{icon}</span>
            {label}
          </button>
        ))}
      </nav>

      {/* ── MODALS ── */}
      {showAdd  && <AddVisitModal groups={groups} onCreateGroup={handleSaveGroup} onSave={handleSave}  onClose={() => setShowAdd(false)} />}
      {selected && <DetailModal  restaurant={selected} groups={groups} onClose={() => setSelected(null)} onDelete={handleDelete} onUpdate={handleUpdate} />}
      {groupModal && (
        <GroupModal
          group={groupModal.group}
          onClose={() => setGroupModal(null)}
          onSave={handleSaveGroup}
        />
      )}
      {loading && (
        <div className="fixed inset-0 bg-white/70 z-[70] flex items-center justify-center text-brown font-bold">
          Loading saved data…
        </div>
      )}
    </div>
  )
}

function GroupBadge({ group }) {
  if (!group) return null
  return (
    <div
      className="absolute top-2 left-2 pill bg-white/92"
      style={{ color: group.color }}
    >
      {group.emoji || '👥'} {group.name}
    </div>
  )
}
