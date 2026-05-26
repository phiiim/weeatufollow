import { useState } from 'react'

export default function AICard({ restaurants }) {
  const [state, setState] = useState('idle')
  const [text, setText] = useState('')

  async function ask() {
    setState('loading')
    setText('')
    const summary = restaurants
      .map((r) => `${r.name}(${r.cuisine},${r.rating}/5,${r.group})`)
      .join(', ')

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: `You're a warm, witty food advisor for a restaurant memory app called "I Eat We Follow". Based on these visits: ${summary}. Write 2–3 short paragraphs: first a fun insight about their taste, then suggest 2 new cuisines they'd love, then end with a one-line "foodie verdict". Keep it playful and personal, no bullet lists.`,
          }],
        }),
      })
      const data = await res.json()
      setText(data.content?.[0]?.text || "Couldn't load right now.")
      setState('done')
    } catch {
      setText("Couldn't connect — please try again.")
      setState('done')
    }
  }

  return (
    <div className="rounded-2xl border border-purple-200 bg-gradient-to-br from-orange-pale to-purple-50 p-4 mb-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">✨</span>
        <span className="font-display font-bold text-[17px] text-purple-900">Your food advisor</span>
        <span className="ml-auto pill bg-purple-100 text-purple-700">Claude AI</span>
      </div>

      {state === 'idle' && (
        <button
          onClick={ask}
          className="w-full py-3 bg-purple-700 text-white font-bold rounded-xl
                     hover:bg-purple-800 active:scale-95 transition-all duration-150"
        >
          Get my food personality read ✨
        </button>
      )}

      {state === 'loading' && (
        <div className="flex items-center justify-center gap-2 py-3.5 text-purple-700 text-sm">
          <span className="inline-block animate-spin-slow text-lg">⟳</span>
          Reading your taste buds…
        </div>
      )}

      {state === 'done' && (
        <div>
          <p className="text-sm text-brown leading-relaxed">{text}</p>
          <button
            onClick={ask}
            className="mt-2.5 text-xs text-purple-700 underline bg-transparent border-none cursor-pointer p-0"
          >
            Ask again
          </button>
        </div>
      )}
    </div>
  )
}
