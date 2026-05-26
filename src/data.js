export const SAMPLE_RESTAURANTS = [
  {
    id: 1,
    name: 'Tonkotsu Ramen House',
    address: '14 High St, Grays, Essex',
    cuisine: 'Japanese',
    rating: 5,
    partnerRating: 4,
    notes: 'Best broth ever, rich and silky. Will definitely be back!',
    visitDate: '2026-05-18',
    group: 'couple',
    images: [],
    lat: 51.475,
    lng: 0.323,
    googleRating: 4.5,
  },
  {
    id: 2,
    name: 'Franco Manca',
    address: 'Lakeside Retail Park, Thurrock',
    cuisine: 'Pizza',
    rating: 4,
    partnerRating: 4,
    notes: 'Sourdough perfection. The number 4 is elite.',
    visitDate: '2026-05-10',
    group: 'friends',
    images: [],
    lat: 51.489,
    lng: 0.278,
    googleRating: 4.3,
  },
  {
    id: 3,
    name: 'Yo! Sushi Lakeside',
    address: 'Unit 42, Lakeside Shopping Centre',
    cuisine: 'Sushi',
    rating: 3,
    partnerRating: 4,
    notes: 'Good fun but a bit pricey for the portion sizes.',
    visitDate: '2026-05-02',
    group: 'couple',
    images: [],
    lat: 51.487,
    lng: 0.281,
    googleRating: 3.8,
  },
  {
    id: 4,
    name: 'The Theobald Arms',
    address: '23 Kings Walk, Grays',
    cuisine: 'British',
    rating: 4,
    partnerRating: 5,
    notes: 'Sunday roast was outstanding. Massive portions.',
    visitDate: '2026-04-20',
    group: 'friends',
    images: [],
    lat: 51.478,
    lng: 0.332,
    googleRating: 4.1,
  },
];

export const GROUPS = [
  {
    id: 'couple',
    name: 'Me & Sarah',
    emoji: '❤️',
    type: 'Couple',
    members: ['You', 'Sarah'],
    color: '#E8737A',
  },
  {
    id: 'friends',
    name: 'Friday Squad',
    emoji: '🍻',
    type: 'Friends',
    members: ['You', 'James', 'Priya', 'Lena'],
    color: '#7A9E7E',
  },
];

export const NEARBY = [
  { name: 'Sakura Garden',    address: '2 Thames Rd, Grays',          cuisine: 'Japanese',    dist: '0.2 mi', googleRating: 4.6 },
  { name: 'Spice Route',      address: '88 Bridge Rd, Grays',         cuisine: 'Indian',      dist: '0.5 mi', googleRating: 4.4 },
  { name: 'Pizza Express',    address: 'Lakeside Way, Thurrock',       cuisine: 'Pizza',       dist: '1.1 mi', googleRating: 4.0 },
  { name: "Nando's Thurrock", address: 'Lakeside Retail Park',         cuisine: 'Portuguese',  dist: '1.3 mi', googleRating: 4.2 },
  { name: 'Wagamama',         address: 'Lakeside Shopping Centre',     cuisine: 'Japanese',    dist: '1.5 mi', googleRating: 4.5 },
];

export const CUISINES = [
  'Japanese', 'Pizza', 'Sushi', 'British', 'Italian',
  'Chinese', 'Indian', 'Mexican', 'Thai', 'Korean',
  'Mediterranean', 'American', 'French', 'Portuguese', 'Other',
];

export const CUISINE_ICONS = {
  Japanese: '🍜', Pizza: '🍕', Sushi: '🍣', British: '🫖',
  Italian: '🍝', Chinese: '🥡', Indian: '🍛', Mexican: '🌮',
  Thai: '🍲', Korean: '🍖', Mediterranean: '🥗', American: '🍔',
  French: '🥐', Portuguese: '🍗', Other: '🍽️',
};
