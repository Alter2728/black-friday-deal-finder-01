// Rendering: builds the deal cards and the summary header from deal records.
// Every card carries the full evidence trail a shopper needs: product, store,
// sale and usual price, discount, verdict with its reason, where the price was
// read, when it was checked, and the store link.

import { CHECKED_AT } from './deals.js';
import { discountPercent, money, summarise } from './logic.js';

const VERDICT_CLASS = {
  'New low': 'verdict-low',
  Strong: 'verdict-strong',
  Good: 'verdict-good',
  Routine: 'verdict-routine',
  Inflated: 'verdict-inflated',
};

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}

export function renderSummary(deals, element) {
  const summary = summarise(deals);
  element.innerHTML = `
    <div class="stat"><strong>${summary.count}</strong><span>checked deals</span></div>
    <div class="stat"><strong>${summary.stores.length}</strong><span>stores: ${summary.stores.join(', ')}</span></div>
    <div class="stat"><strong>${summary.deepest}%</strong><span>deepest discount</span></div>
    <div class="stat"><strong>${summary.newLows}</strong><span>flagged new lows</span></div>
    <div class="stat stat-wide"><strong>Checked ${escapeHtml(CHECKED_AT)}</strong><span>prices move during the sale — confirm at the store</span></div>`;
}

export function dealCard(deal) {
  const pct = discountPercent(deal);
  const saving = deal.usual - deal.sale;
  return `
  <article class="card">
    <div class="card-top">
      <span class="badge">-${pct}%</span>
      <span class="verdict ${VERDICT_CLASS[deal.verdict]}">${escapeHtml(deal.verdict)}</span>
    </div>
    <h3>${escapeHtml(deal.product)}</h3>
    <p class="store">${escapeHtml(deal.store)} · ${escapeHtml(deal.category)}</p>
    <p class="prices"><span class="sale">${money(deal.sale)}</span> <s>${money(deal.usual)}</s> <span class="saving">save ${money(saving)}</span></p>
    <p class="evidence">${escapeHtml(deal.evidence)}</p>
    <p class="checked">Price read at ${escapeHtml(deal.source)} · checked ${escapeHtml(CHECKED_AT)}</p>
    <a class="buy" href="${escapeHtml(deal.link)}" target="_blank" rel="noopener noreferrer">View at ${escapeHtml(deal.store)}</a>
  </article>`;
}

export function renderDeals(deals, grid, countLine) {
  countLine.textContent = deals.length === 1 ? 'Showing 1 deal' : `Showing ${deals.length} deals`;
  grid.innerHTML = deals.length
    ? deals.map(dealCard).join('')
    : '<p class="empty">No deals match those filters. Try widening the discount band or clearing the search.</p>';
}

export function fillSelect(select, values, allLabel) {
  select.innerHTML = `<option value="all">${escapeHtml(allLabel)}</option>` + values.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join('');
}
