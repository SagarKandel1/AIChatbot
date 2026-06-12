/**
 * The Sandwich — popup.js
 *
 * Manages ingredient state, renders the sandwich visual,
 * and calculates the tastiness score.
 */

'use strict';

// ── Ingredient Definitions ──────────────────────────────────────────────────
// Order here determines the top→bottom stacking order in the sandwich visual.
// 'bread-top' and 'bread-bottom' are always shown as anchors.

const INGREDIENTS = [
  {
    id: 'lettuce',
    label: 'Lettuce',
    emoji: '🥬',
    layerClass: 'layer-lettuce',
    layerLabel: 'Lettuce',
    points: 10,
  },
  {
    id: 'tomato',
    label: 'Tomato',
    emoji: '🍅',
    layerClass: 'layer-tomato',
    layerLabel: 'Tomato',
    points: 12,
  },
  {
    id: 'cheese',
    label: 'Cheese',
    emoji: '🧀',
    layerClass: 'layer-cheese',
    layerLabel: 'Cheese',
    points: 15,
  },
  {
    id: 'ham',
    label: 'Ham',
    emoji: '🍖',
    layerClass: 'layer-ham',
    layerLabel: 'Ham',
    points: 18,
  },
  {
    id: 'bacon',
    label: 'Bacon',
    emoji: '🥓',
    layerClass: 'layer-bacon',
    layerLabel: 'Bacon',
    points: 20,
  },
  {
    id: 'pickles',
    label: 'Pickles',
    emoji: '🥒',
    layerClass: 'layer-pickles',
    layerLabel: 'Pickles',
    points: 8,
  },
  {
    id: 'onion',
    label: 'Onion',
    emoji: '🧅',
    layerClass: 'layer-onion',
    layerLabel: 'Onion',
    points: 7,
  },
  {
    id: 'sauce',
    label: 'Sauce',
    emoji: '🫙',
    layerClass: 'layer-sauce',
    layerLabel: 'Sauce',
    points: 10,
  },
];

// ── Tastiness Ratings ───────────────────────────────────────────────────────

const RATINGS = [
  { min: 0,   max: 0,   text: 'Add ingredients to start your sandwich!' },
  { min: 1,   max: 19,  text: 'A lonely bread... needs more love.' },
  { min: 20,  max: 39,  text: 'Getting somewhere. Keep stacking!' },
  { min: 40,  max: 59,  text: 'Now we\'re talking! A proper sandwich.' },
  { min: 60,  max: 79,  text: 'Oh wow. That\'s a seriously tasty stack.' },
  { min: 80,  max: 99,  text: 'Legendary sandwich! Pure perfection.' },
  { min: 100, max: Infinity, text: '🏆 ULTIMATE SANDWICH ACHIEVED! 🏆' },
];

// Maximum score possible (all ingredients)
const MAX_SCORE = INGREDIENTS.reduce((sum, ing) => sum + ing.points, 0);

// ── State ───────────────────────────────────────────────────────────────────

const state = {
  active: new Set(), // Set of ingredient IDs currently active
};

// ── DOM Refs ────────────────────────────────────────────────────────────────

const sandwichVisual = document.getElementById('sandwichVisual');
const ingredientGrid  = document.getElementById('ingredientGrid');
const meterFill       = document.getElementById('meterFill');
const meterRating     = document.getElementById('meterRating');
const scoreValue      = document.getElementById('scoreValue');
const resetBtn        = document.getElementById('resetBtn');
const allBtn          = document.getElementById('allBtn');

// ── Render Functions ────────────────────────────────────────────────────────

/**
 * Build / refresh the sandwich visual area.
 */
function renderSandwich() {
  sandwichVisual.innerHTML = '';

  // Always show top bread
  const topBread = createLayerEl('layer-bread-top', 'Bread');
  topBread.classList.add('visible');
  sandwichVisual.appendChild(topBread);

  let anyActive = false;

  // Render each ingredient layer in order
  INGREDIENTS.forEach((ing) => {
    const layerEl = createLayerEl(ing.layerClass, ing.layerLabel);
    layerEl.dataset.ingredient = ing.id;

    if (state.active.has(ing.id)) {
      layerEl.classList.add('visible');
      anyActive = true;
    } else {
      layerEl.classList.add('hidden');
    }

    sandwichVisual.appendChild(layerEl);
  });

  // If nothing is active, show a nudge inside the sandwich area
  if (!anyActive) {
    const nudge = document.createElement('div');
    nudge.className = 'sandwich-empty';
    nudge.innerHTML = `
      <span class="empty-icon">🍞</span>
      <span>Pick some ingredients below!</span>
    `;
    // Insert nudge between breads
    sandwichVisual.insertBefore(nudge, sandwichVisual.lastChild);
  }

  // Always show bottom bread
  const bottomBread = createLayerEl('layer-bread-bottom', 'Bread');
  bottomBread.classList.add('visible');
  sandwichVisual.appendChild(bottomBread);
}

/**
 * Create a single layer <div>.
 */
function createLayerEl(cssClass, labelText) {
  const el = document.createElement('div');
  el.className = `sandwich-layer ${cssClass}`;
  el.textContent = labelText;
  return el;
}

/**
 * Build the ingredient control buttons.
 */
function renderControls() {
  ingredientGrid.innerHTML = '';

  INGREDIENTS.forEach((ing) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ingredient-btn';
    btn.dataset.id = ing.id;
    btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML = `
      <span class="btn-emoji">${ing.emoji}</span>
      <span class="btn-label">${ing.label}</span>
    `;

    btn.addEventListener('click', () => toggleIngredient(ing.id, btn));
    ingredientGrid.appendChild(btn);
  });
}

/**
 * Refresh the tastiness meter.
 */
function renderMeter() {
  const score = calcScore();
  const pct   = MAX_SCORE > 0 ? Math.min((score / MAX_SCORE) * 100, 100) : 0;
  const rating = RATINGS.find((r) => score >= r.min && score <= r.max);

  meterFill.style.width = `${pct}%`;
  meterRating.textContent = rating ? rating.text : '';

  // Bump animation on score number
  scoreValue.textContent = score;
  scoreValue.classList.remove('bump');
  // Trigger reflow to restart the transition
  void scoreValue.offsetWidth;
  scoreValue.classList.add('bump');
  setTimeout(() => scoreValue.classList.remove('bump'), 200);
}

// ── State Helpers ───────────────────────────────────────────────────────────

function calcScore() {
  let total = 0;
  state.active.forEach((id) => {
    const ing = INGREDIENTS.find((i) => i.id === id);
    if (ing) total += ing.points;
  });
  return total;
}

function toggleIngredient(id, btnEl) {
  if (state.active.has(id)) {
    state.active.delete(id);
    btnEl.classList.remove('active');
    btnEl.setAttribute('aria-pressed', 'false');
  } else {
    state.active.add(id);
    btnEl.classList.add('active');
    btnEl.setAttribute('aria-pressed', 'true');
  }
  animateLayer(id, state.active.has(id));
  renderMeter();
}

/**
 * Smoothly show/hide a layer in the sandwich visual without a full re-render.
 */
function animateLayer(id, isVisible) {
  const layerEl = sandwichVisual.querySelector(`[data-ingredient="${id}"]`);
  const nudge   = sandwichVisual.querySelector('.sandwich-empty');

  if (!layerEl) {
    // Layer doesn't exist yet — full re-render
    renderSandwich();
    return;
  }

  if (isVisible) {
    layerEl.classList.remove('hidden');
    layerEl.classList.add('visible');
  } else {
    layerEl.classList.remove('visible');
    layerEl.classList.add('hidden');
  }

  // Toggle the "nothing added" nudge
  const anyActive = state.active.size > 0;
  if (anyActive && nudge) {
    nudge.remove();
  } else if (!anyActive && !nudge) {
    const newNudge = document.createElement('div');
    newNudge.className = 'sandwich-empty';
    newNudge.innerHTML = `
      <span class="empty-icon">🍞</span>
      <span>Pick some ingredients below!</span>
    `;
    // Insert just before bottom bread
    sandwichVisual.insertBefore(newNudge, sandwichVisual.lastChild);
  }
}

// ── Button Actions ──────────────────────────────────────────────────────────

resetBtn.addEventListener('click', () => {
  state.active.clear();
  // Reset all buttons
  document.querySelectorAll('.ingredient-btn').forEach((btn) => {
    btn.classList.remove('active');
    btn.setAttribute('aria-pressed', 'false');
  });
  renderSandwich();
  renderMeter();
});

allBtn.addEventListener('click', () => {
  INGREDIENTS.forEach((ing) => state.active.add(ing.id));
  // Mark all buttons active
  document.querySelectorAll('.ingredient-btn').forEach((btn) => {
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
  });
  renderSandwich();
  renderMeter();
});

// ── Init ────────────────────────────────────────────────────────────────────

renderControls();
renderSandwich();
renderMeter();
