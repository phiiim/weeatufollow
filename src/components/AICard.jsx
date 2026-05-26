import { useState } from 'react';

export default function AICard({ restaurants }) {
  const [state, setState] = useState('idle'); // idle | loading | done
  const [text, setText] = useState('');

  async function ask() {
    setState('loading');
    setText('');
    const summary = restaurants
      .map((r) => `${r.name}(${r.cuisine},${r.rating}/5,${r.group})`)
      .join(', ');

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [
            {
              role: 'user',
              content: `You're a warm, witty food advisor for a restaurant memory app called "I Eat We Follow". Based on these visits: ${summary}. Write 2–3 short paragraphs: first give a fun insight about their taste, then suggest 2 new cuisines or restaurant types they'd love, then end with a one-line "foodie verdict" summary of who they are as an eater. Keep it playful and personal, no bullet lists.`,
            },
          ],
        }),
      });

      const data = await res.json();
      setText(data.content?.[0]?.text || "Couldn't load recommendations right now.");
      setState('done');
    } catch {
      setText("Couldn't connect — please try again.");
      setState('done');
    }
  }

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #FFF8F0, #FEF4FF)',
        border: '1.5px solid #F0D8FF',
        borderRadius: 18,
        padding: 18,
        marginBottom: 16,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <span style={{ fontSize: 22 }}>✨</span>
        <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 17, color: '#4A1070' }}>
          Your food advisor
        </span>
        <span
          style={{
            fontSize: 10,
            background: '#F0D8FF',
            color: '#6B1FA0',
            padding: '2px 8px',
            borderRadius: 999,
            fontWeight: 700,
            marginLeft: 'auto',
          }}
        >
          Claude AI
        </span>
      </div>

      {state === 'idle' && (
        <button
          onClick={ask}
          style={{
            width: '100%',
            padding: '13px 0',
            background: '#7B2FBE',
            color: 'white',
            border: 'none',
            borderRadius: 12,
            fontWeight: 700,
            fontSize: 14,
            letterSpacing: 0.3,
          }}
        >
          Get my food personality read ✨
        </button>
      )}

      {state === 'loading' && (
        <div
          style={{
            textAlign: 'center',
            padding: '14px 0',
            color: '#7B2FBE',
            fontSize: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <span style={{ display: 'inline-block', animation: 'spin 0.8s linear infinite', fontSize: 18 }}>⟳</span>
          Reading your taste buds…
        </div>
      )}

      {state === 'done' && (
        <div>
          <p style={{ fontSize: 13.5, color: '#2C1810', lineHeight: 1.75 }}>{text}</p>
          <button
            onClick={ask}
            style={{
              marginTop: 10,
              fontSize: 12,
              color: '#7B2FBE',
              background: 'none',
              border: 'none',
              textDecoration: 'underline',
              padding: 0,
              cursor: 'pointer',
            }}
          >
            Ask again
          </button>
        </div>
      )}
    </div>
  );
}
