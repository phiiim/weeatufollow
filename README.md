# I Eat We Follow 🍽️

Your shared food diary — log restaurants, rate them, add photos, and track visits with your groups.

## Features

- **Visit log** — log every restaurant with star rating, notes, cuisine, date, and photos
- **Photo uploads** — add multiple photos per visit; first photo becomes the card cover
- **Groups** — separate couple & friends groups with mutual rating comparisons
- **Map view** — visual food footprint with colour-coded pins per group
- **AI food advisor** — powered by Claude, gives personalised taste insights (requires API key)
- **Taste profile** — bar chart breakdown of your most visited cuisines

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Add your Anthropic API key (for the AI tab)

Create a `.env` file in the root:

```
REACT_APP_ANTHROPIC_API_KEY=your_key_here
```

Then update `src/components/AICard.jsx` — replace the fetch headers with:

```js
headers: {
  'Content-Type': 'application/json',
  'x-api-key': process.env.REACT_APP_ANTHROPIC_API_KEY,
  'anthropic-version': '2023-06-01',
},
```

> **Note:** In production, never expose your API key in the frontend. Route calls through a backend server instead.

### 3. Start the app

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

### 4. Build for production

```bash
npm run build
```

## Project Structure

```
src/
├── App.jsx                   # Main app — tabs, state, layout
├── index.js                  # React entry point
├── index.css                 # Global CSS variables & animations
├── data.js                   # Sample data, constants, cuisine icons
└── components/
    ├── Stars.jsx             # Interactive star rating
    ├── ImageGrid.jsx         # Photo upload grid with add/remove
    ├── MapView.jsx           # SVG map with visit pins
    ├── AICard.jsx            # Claude AI food advisor
    ├── AddVisitModal.jsx     # 2-step add visit flow
    └── DetailModal.jsx       # Restaurant detail + photo gallery
```

## Extending the App

### Add real Google Places search
In `AddVisitModal.jsx`, replace the `NEARBY` list with a real call to the [Google Places Autocomplete API](https://developers.google.com/maps/documentation/places/web-service/autocomplete).

### Add a real map
Replace `MapView.jsx` with [Google Maps JS API](https://developers.google.com/maps/documentation/javascript) or [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js/).

### Persist data
Currently data lives in React state (resets on refresh). Add a backend (e.g. Firebase, Supabase) or use `localStorage`:

```js
// In App.jsx
const [restaurants, setRestaurants] = useState(
  () => JSON.parse(localStorage.getItem('restaurants') || 'null') || SAMPLE_RESTAURANTS
);

useEffect(() => {
  localStorage.setItem('restaurants', JSON.stringify(restaurants));
}, [restaurants]);
```

### Add more groups
Edit the `GROUPS` array in `src/data.js`.
