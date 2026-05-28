import { useMemo, useState } from 'react'

const DEFAULT_GROUP = {
  id: '',
  name: '',
  emoji: '👥',
  type: 'Group',
  membersText: '',
  color: '#7A9E7E',
}

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export default function GroupModal({ group, onSave, onClose }) {
  const initial = useMemo(() => {
    if (!group) return DEFAULT_GROUP
    return {
      id: group.id,
      name: group.name || '',
      emoji: group.emoji || '👥',
      type: group.type || 'Group',
      membersText: Array.isArray(group.members) ? group.members.join(', ') : '',
      color: group.color || '#7A9E7E',
    }
  }, [group])

  const [form, setForm] = useState(initial)
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  function handleSubmit() {
    const name = form.name.trim()
    if (!name) return

    const members = form.membersText
      .split(',')
      .map((member) => member.trim())
      .filter(Boolean)

    onSave({
      id: form.id || slugify(name),
      name,
      emoji: form.emoji || '👥',
      type: form.type || 'Group',
      members: members.length ? members : ['You'],
      color: form.color || '#7A9E7E',
    })
  }

  return (
    <div
      className="fixed inset-0 bg-brown/60 z-[55] flex items-end justify-center"
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="animate-slide-up bg-cream rounded-t-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-5">
        <div className="w-9 h-1 bg-[#F0E0D0] rounded-full mx-auto mb-5" />

        <div className="flex justify-between items-center mb-5">
          <h2 className="font-display font-black text-xl text-brown">
            {group ? 'Edit group ✏️' : 'Add new group ➕'}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-warm border-none text-brown-mid flex items-center justify-center text-lg cursor-pointer hover:bg-orange-pale transition-colors"
          >
            ×
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-brown-mid mb-1">Group name</label>
            <input
              value={form.name}
              onChange={(event) => set('name', event.target.value)}
              className="input-field"
              placeholder="Friday Squad"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-brown-mid mb-1">Emoji</label>
              <input
                value={form.emoji}
                onChange={(event) => set('emoji', event.target.value)}
                className="input-field text-center text-lg"
                placeholder="👥"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-brown-mid mb-1">Color</label>
              <input
                type="color"
                value={form.color}
                onChange={(event) => set('color', event.target.value)}
                className="input-field h-[46px] p-1"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-brown-mid mb-1">Type</label>
            <input
              value={form.type}
              onChange={(event) => set('type', event.target.value)}
              className="input-field"
              placeholder="Friends, family, coworkers"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-brown-mid mb-1">Members</label>
            <input
              value={form.membersText}
              onChange={(event) => set('membersText', event.target.value)}
              className="input-field"
              placeholder="Enter names separated by commas"
            />
            <p className="mt-1 text-[11px] text-brown-light">Separate names with commas.</p>
          </div>
        </div>

        <div className="flex gap-2.5 mt-5">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-[#F0E0D0] bg-white text-brown-mid font-bold text-sm cursor-pointer hover:bg-warm transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!form.name.trim()}
            className="flex-[2] py-3 rounded-xl border-none font-bold text-sm text-white transition-all duration-150"
            style={{
              background: form.name.trim() ? form.color : '#F0E0D0',
              boxShadow: form.name.trim() ? '0 4px 12px rgba(255,107,44,0.18)' : 'none',
              cursor: form.name.trim() ? 'pointer' : 'not-allowed',
            }}
          >
            Save group ✓
          </button>
        </div>
      </div>
    </div>
  )
}
