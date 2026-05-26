import { useState } from 'react';
import { GROUPS, CUISINE_ICONS } from '../data';

export default function MapView({ restaurants }) {
  const [active, setActive] = useState(null);

  const pins = restaurants.map((r) => {
    const x = 30 + ((r.lng - 0.26) / 0.09) * 320;
    const y = 185 - ((r.lat - 51.47) / 0.025) * 155;
    return {
      ...r,
      px: Math.max(20, Math.min(355, x)),
      py: Math.max(20, Math.min(185, y)),
    };
  });

  return (
    <div style={{ borderRadius: 16, overflow: 'hidden', border: '1.5px solid var(--border)' }}>
      <svg viewBox="0 0 380 210" style={{ width: '100%', display: 'block', background: '#DFF0E0' }}>
        {/* Background terrain */}
        <rect width="380" height="210" fill="#DFF0E0" />
        <ellipse cx="190" cy="148" rx="190" ry="30" fill="#C8E4D0" opacity="0.5" />
        {/* Roads */}
        <path d="M0,120 Q95,108 190,118 Q285,128 380,112" stroke="#B8D4C0" strokeWidth="22" fill="none" opacity="0.55" />
        <path d="M0,130 Q95,118 190,128 Q285,138 380,122" stroke="#A8C8B0" strokeWidth="10" fill="none" opacity="0.4" />
        {/* Buildings */}
        <rect x="25"  y="35"  width="65" height="42" rx="5" fill="#C8DCC8" opacity="0.6" />
        <rect x="200" y="45"  width="75" height="36" rx="5" fill="#C8DCC8" opacity="0.6" />
        <rect x="115" y="128" width="95" height="40" rx="5" fill="#C8DCC8" opacity="0.6" />
        <rect x="285" y="140" width="55" height="32" rx="5" fill="#C8DCC8" opacity="0.6" />
        {/* Dashed road */}
        <path d="M20,118 Q190,100 360,114" stroke="#9AB8A0" strokeWidth="2" fill="none" strokeDasharray="6,4" opacity="0.5" />

        {/* Pins */}
        {pins.map((r) => {
          const col = GROUPS.find((g) => g.id === r.group)?.color || '#FF6B2C';
          const isActive = active?.id === r.id;
          return (
            <g key={r.id} onClick={() => setActive(isActive ? null : r)} style={{ cursor: 'pointer' }}>
              <circle cx={r.px} cy={r.py} r={isActive ? 18 : 13} fill={col} opacity="0.95" />
              <circle cx={r.px} cy={r.py} r={isActive ? 18 : 13} fill="none" stroke="white" strokeWidth="2.5" />
              <text x={r.px} y={r.py + 5} textAnchor="middle" fontSize="12" fill="white" fontWeight="700">★</text>
            </g>
          );
        })}

        {/* Active tooltip */}
        {active && (() => {
          const bx = Math.min(active.px - 8, 210);
          const by = active.py > 130 ? active.py - 70 : active.py + 22;
          return (
            <g>
              <rect x={bx} y={by} width="155" height="54" rx="8" fill="white" opacity="0.97" />
              <text x={bx + 10} y={by + 17} fontSize="10" fontWeight="700" fill="#1A0A00">
                {active.name.length > 20 ? active.name.slice(0, 20) + '…' : active.name}
              </text>
              <text x={bx + 10} y={by + 31} fontSize="9" fill="#7A5C4F">
                {active.cuisine} · {active.visitDate}
              </text>
              <text x={bx + 10} y={by + 46} fontSize="12" fill="#F0A500">
                {'★'.repeat(active.rating)}{'☆'.repeat(5 - active.rating)}
              </text>
            </g>
          );
        })()}
      </svg>

      {/* Legend */}
      <div style={{ padding: '10px 14px', display: 'flex', gap: 14, background: 'white', borderTop: '1px solid var(--border)' }}>
        {GROUPS.map((g) => (
          <div key={g.id} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-mid)' }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: g.color }} />
            {g.name}
          </div>
        ))}
      </div>
    </div>
  );
}
