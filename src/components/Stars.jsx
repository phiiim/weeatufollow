import { useState } from 'react'

export default function Stars({ value, onChange, size = 22 }) {
  const [hover, setHover] = useState(0)

  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          onClick={() => onChange?.(n)}
          onMouseEnter={() => onChange && setHover(n)}
          onMouseLeave={() => onChange && setHover(0)}
          className={`inline-block transition-all duration-100 select-none
            ${onChange ? 'cursor-pointer' : 'cursor-default'}
            ${n <= (hover || value) ? 'scale-110' : 'scale-100'}
          `}
          style={{
            fontSize: size,
            color: n <= (hover || value) ? '#F0A500' : '#E8D5C4',
          }}
        >
          ★
        </span>
      ))}
    </div>
  )
}
