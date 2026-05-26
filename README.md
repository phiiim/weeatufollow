# I Eat We Follow 🍽️

Your shared food diary — log restaurants, rate them, upload photos, and track visits with your groups.

Built with **React + Vite + Tailwind CSS v3**.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

```bash
# Build for production
npm run build
```

---

## Project Structure

```
src/
├── main.jsx                   Entry point
├── App.jsx                    Main app — all 4 tabs + state
├── index.css                  Tailwind directives + base styles
├── data.js                    Sample data, groups, cuisine icons
└── components/
    ├── Stars.jsx              Interactive star rating
    ├── ImageGrid.jsx          Photo upload grid (add / remove)
    ├── MapView.jsx            SVG map with group-coloured pins
    ├── AICard.jsx             Claude AI food advisor
    ├── AddVisitModal.jsx      2-step log-a-visit sheet
    └── DetailModal.jsx        Full detail view + photo lightbox
```

---

## Features

| Feature | Details |
|---|---|
| Visit log | Name, address, cuisine, date, notes, star rating |
| Photo uploads | Multiple photos per visit; first = cover image; lightbox viewer |
| Groups | Separate couple & friends groups; mutual rating comparison |
| Map view | SVG footprint map with colour-coded pins; tap for tooltip |
| AI advisor | Claude API reads your visits → personalised food personality |
| Taste profile | Bar chart of your most-visited cuisines |

---

## Adding Your Anthropic API Key

The AI tab calls `https://api.anthropic.com/v1/messages` directly (fine for local dev).

For production, route through a backend. Add your key to a `.env` file:

```
VITE_ANTHROPIC_API_KEY=sk-ant-...
```

Then update `src/components/AICard.jsx`:

```js
headers: {
  'Content-Type': 'application/json',
  'x-api-key': import.meta.env.VITE_ANTHROPIC_API_KEY,
  'anthropic-version': '2023-06-01',
},
```

---

## Persist Data (localStorage)

In `src/App.jsx`, replace the state initialiser and add an effect:

```js
const [restaurants, setRestaurants] = useState(
  () => JSON.parse(localStorage.getItem('iewf-restaurants') || 'null') ?? SAMPLE_RESTAURANTS
)

useEffect(() => {
  localStorage.setItem('iewf-restaurants', JSON.stringify(restaurants))
}, [restaurants])
```

---

## Add Real Google Places Search

Replace the `NEARBY` list in `AddVisitModal.jsx` with a real call to the
[Google Places Autocomplete API](https://developers.google.com/maps/documentation/places/web-service/autocomplete).

---

## Add a Real Map

Replace `MapView.jsx` with
[Google Maps JS API](https://developers.google.com/maps/documentation/javascript) or
[Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js/).
