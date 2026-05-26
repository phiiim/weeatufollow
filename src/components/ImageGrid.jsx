import { useRef } from 'react'

export default function ImageGrid({ images = [], onAdd, onRemove, editable = false }) {
  const inputRef = useRef()

  const handleFiles = (e) => {
    Array.from(e.target.files).forEach((file) => {
      const reader = new FileReader()
      reader.onload = (ev) => onAdd?.(ev.target.result)
      reader.readAsDataURL(file)
    })
    e.target.value = ''
  }

  if (!images.length && !editable) return null

  return (
    <div className="mt-2.5">
      <div className="grid grid-cols-3 gap-1.5">
        {images.map((img, i) => (
          <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-orange-pale">
            <img src={img} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
            {editable && (
              <button
                onClick={() => onRemove?.(i)}
                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60
                           text-white text-sm leading-5 text-center border-none cursor-pointer
                           flex items-center justify-center hover:bg-black/80 transition-colors"
                aria-label="Remove photo"
              >
                ×
              </button>
            )}
          </div>
        ))}

        {editable && (
          <button
            onClick={() => inputRef.current.click()}
            className="aspect-square rounded-xl border-2 border-dashed border-[#F0E0D0]
                       bg-warm flex flex-col items-center justify-center gap-1
                       text-[11px] font-semibold text-brown-light
                       hover:border-orange-light hover:bg-orange-pale transition-colors cursor-pointer"
          >
            <span className="text-2xl">📷</span>
            <span>Add</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFiles}
      />
    </div>
  )
}
