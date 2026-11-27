// Boot: wires the search box, filter selects and sort control to the deal
// data, then renders. State lives in one object; every change re-runs the
// filter + sort + render pipeline so the visible list always matches the
// controls.

import { DEALS } from './deals.js';
import { applyFilters, sortDeals, uniqueValues, DISCOUNT_BANDS } from './logic.js';
import { renderSummary, renderDeals, fillSelect } from './render.js';

const state = { query: '', category: 'all', store: 'all', band: 'all', sort: 'verdict' };

const grid = document.querySelector('#deal-grid');
const countLine = document.querySelector('#count-line');
const summary = document.querySelector('#summary');
const searchBox = document.querySelector('#search');
const categorySelect = document.querySelector('#category');
const storeSelect = document.querySelector('#store');
const bandSelect = document.querySelector('#band');
const sortSelect = document.querySelector('#sort');

fillSelect(categorySelect, uniqueValues(DEALS, 'category'), 'All categories');
fillSelect(storeSelect, uniqueValues(DEALS, 'store'), 'All stores');
bandSelect.innerHTML = DISCOUNT_BANDS.map((band) => `<option value="${band.id}">${band.label}</option>`).join('');

function refresh() {
  renderDeals(sortDeals(applyFilters(DEALS, state), state.sort), grid, countLine);
}

// A link can carry a preset view, e.g. #category=Kitchen&band=deep&sort=discount,
// so a shopper can share a filtered list. Unknown values fall back to defaults.
function applyHashPreset() {
  const params = new URLSearchParams(location.hash.replace(/^#/, ''));
  const pick = (key, select) => {
    const value = params.get(key);
    if (value && [...select.options].some((option) => option.value === value)) {
      select.value = value;
      state[key] = value;
    }
  };
  pick('category', categorySelect);
  pick('store', storeSelect);
  pick('band', bandSelect);
  pick('sort', sortSelect);
  const query = params.get('q');
  if (query) {
    searchBox.value = query;
    state.query = query;
  }
}

searchBox.addEventListener('input', () => {
  state.query = searchBox.value;
  refresh();
});
categorySelect.addEventListener('change', () => {
  state.category = categorySelect.value;
  refresh();
});
storeSelect.addEventListener('change', () => {
  state.store = storeSelect.value;
  refresh();
});
bandSelect.addEventListener('change', () => {
  state.band = bandSelect.value;
  refresh();
});
sortSelect.addEventListener('change', () => {
  state.sort = sortSelect.value;
  refresh();
});

renderSummary(DEALS, summary);
applyHashPreset();
refresh();
