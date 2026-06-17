// Pure logic extracted for unit testing.
// popup.js keeps its own inline copies so the extension needs no module bundler.

export const INGREDIENTS = [
  { id: 'lettuce', label: 'Lettuce', emoji: '🥬', layerClass: 'layer-lettuce', layerLabel: 'Lettuce', points: 10 },
  { id: 'tomato',  label: 'Tomato',  emoji: '🍅', layerClass: 'layer-tomato',  layerLabel: 'Tomato',  points: 12 },
  { id: 'cheese',  label: 'Cheese',  emoji: '🧀', layerClass: 'layer-cheese',  layerLabel: 'Cheese',  points: 15 },
  { id: 'ham',     label: 'Ham',     emoji: '🍖', layerClass: 'layer-ham',     layerLabel: 'Ham',     points: 18 },
  { id: 'bacon',   label: 'Bacon',   emoji: '🥓', layerClass: 'layer-bacon',   layerLabel: 'Bacon',   points: 20 },
  { id: 'pickles', label: 'Pickles', emoji: '🥒', layerClass: 'layer-pickles', layerLabel: 'Pickles', points:  8 },
  { id: 'onion',   label: 'Onion',   emoji: '🧅', layerClass: 'layer-onion',   layerLabel: 'Onion',   points:  7 },
  { id: 'sauce',   label: 'Sauce',   emoji: '🫙', layerClass: 'layer-sauce',   layerLabel: 'Sauce',   points: 10 },
];

export const RATINGS = [
  { min: 0,   max: 0,        text: 'Add ingredients to start your sandwich!' },
  { min: 1,   max: 19,       text: 'A lonely bread... needs more love.' },
  { min: 20,  max: 39,       text: 'Getting somewhere. Keep stacking!' },
  { min: 40,  max: 59,       text: "Now we're talking! A proper sandwich." },
  { min: 60,  max: 79,       text: "Oh wow. That's a seriously tasty stack." },
  { min: 80,  max: 99,       text: 'Legendary sandwich! Pure perfection.' },
  { min: 100, max: Infinity, text: '🏆 ULTIMATE SANDWICH ACHIEVED! 🏆' },
];

export const MAX_SCORE = INGREDIENTS.reduce((sum, ing) => sum + ing.points, 0);

export function calcScore(activeSet) {
  let total = 0;
  activeSet.forEach((id) => {
    const ing = INGREDIENTS.find((i) => i.id === id);
    if (ing) total += ing.points;
  });
  return total;
}

export function getRating(score) {
  return RATINGS.find((r) => score >= r.min && score <= r.max) ?? null;
}
