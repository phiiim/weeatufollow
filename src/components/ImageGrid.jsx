import { useRef } from 'react';

export default function ImageGrid({ images, onAdd, onRemove, editable = false }) {
  const inputRef = useRef();

  const handleFiles = (e) => {
    Array.from(e.target.files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => onAdd && onAdd(ev.target.result);
      reader.readAsDataURL(file);
    });
    // Reset so same file can be re-selected
    e.target.value = '';
  };

  if (!images.length && !editable) return null;

  return (
    <div style={{ marginTop: 10 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 6,
        }}
      >
        {images.map((img, i) => (
          <div
            key={i}
            style={{
              position: 'relative',
              aspectRatio: '1',
              borderRadius: 10,
              overflow: 'hidden',
              background: '#f0e0d0',
            }}
          >
            <img
              src={img}
              alt={`Visit photo ${i + 1}`}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            {editable && (
              <button
                onClick={() => onRemove && onRemove(i)}
                aria-label="Remove photo"
                style={{
                  position: 'absolute',
                  top: 4,
                  right: 4,
                  background: 'rgba(0,0,0,0.55)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  width: 22,
                  height: 22,
                  fontSize: 14,
                  lineHeight: '22px',
                  textAlign: 'center',
                  padding: 0,
                  cursor: 'pointer',
                }}
              >
                ×
              </button>
            )}
          </div>
        ))}

        {editable && (
          <button
            onClick={() => inputRef.current.click()}
            style={{
              aspectRatio: '1',
              borderRadius: 10,
              border: '2px dashed var(--border)',
              background: 'var(--warm)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-soft)',
              fontSize: 11,
              fontWeight: 600,
              gap: 4,
              cursor: 'pointer',
            }}
          >
            <span style={{ fontSize: 22 }}>📷</span>
            Add
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={handleFiles}
      />
    </div>
  );
}
