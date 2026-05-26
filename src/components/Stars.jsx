import { useState } from 'react';

export default function Stars({ value, onChange, size = 22 }) {
  const [hover, setHover] = useState(0);

  return (
    <div style={{ display: 'flex', gap: 3 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          onClick={() => onChange && onChange(n)}
          onMouseEnter={() => onChange && setHover(n)}
          onMouseLeave={() => onChange && setHover(0)}
          style={{
            fontSize: size,
            cursor: onChange ? 'pointer' : 'default',
            color: n <= (hover || value) ? '#F0A500' : '#E8D5C4',
            transition: 'color 0.1s, transform 0.1s',
            display: 'inline-block',
            transform: onChange && n <= (hover || value) ? 'scale(1.15)' : 'scale(1)',
            userSelect: 'none',
          }}
        >
          ★
        </span>
      ))}
    </div>
  );
}
