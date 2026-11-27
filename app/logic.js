// Filtering, searching and sorting for the deal list. Pure functions over the
// deal records in deals.js: no DOM access here, so the rules stay testable.

export function discountPercent(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function money(amount) {
  return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: amount % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

export const DISCOUNT_BANDS = [
  { id: 'all', label: 'Any discount', test: () => true },
  { id: 'under25', label: 'Under 25% off', test: (pct) => pct < 25 },
  { id: 'mid', label: '25–44% off', test: (pct) => pct >= 25 && pct < 45 },
  { id: 'deep', label: '45% off or more', test: (pct) => pct >= 45 },
];

export const VERDICT_RANK = { 'New low': 0, Strong: 1, Good: 2, Routine: 3, Inflated: 4 };

export function uniqueValues(deals, field) {
  return [...new Set(deals.map((deal) => deal[field]))].sort();
}

export function applyFilters(deals, state) {
  const needle = state.query.trim().toLowerCase();
  const band = DISCOUNT_BANDS.find((entry) => entry.id === state.band) ?? DISCOUNT_BANDS[0];
  return deals.filter((deal) => {
    if (state.category !== 'all' && deal.category !== state.category) return false;
    if (state.store !== 'all' && deal.store !== state.store) return false;
    if (!band.test(discountPercent(deal))) return false;
    if (needle) {
      const haystack = `${deal.product} ${deal.store} ${deal.category} ${deal.verdict}`.toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    return true;
  });
}

export function sortDeals(deals, sortId) {
  const sorted = [...deals];
  if (sortId === 'discount') sorted.sort((a, b) => discountPercent(b) - discountPercent(a));
  else if (sortId === 'price-low') sorted.sort((a, b) => a.sale - b.sale);
  else if (sortId === 'price-high') sorted.sort((a, b) => b.sale - a.sale);
  else if (sortId === 'saving') sorted.sort((a, b) => b.usual - b.sale - (a.usual - a.sale));
  else sorted.sort((a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || discountPercent(b) - discountPercent(a));
  return sorted;
}

export function summarise(deals) {
  const stores = uniqueValues(deals, 'store');
  const deepest = deals.reduce((best, deal) => Math.max(best, discountPercent(deal)), 0);
  const newLows = deals.filter((deal) => deal.verdict === 'New low').length;
  return { count: deals.length, stores, deepest, newLows };
}
