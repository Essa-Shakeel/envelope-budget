// UI wiring for Envelope Budget.
import { $, h, money, num, kpis, rowEditor, progress, readForm, store, ready } from './ui.js';
import { summarize, rollover } from './calc.js';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const monthName = (m) => { const [y, n] = m.split('-').map(Number); return `${MONTHS[(n || 1) - 1]} ${y}`; };
const nextMonth = (m) => { const [y, n] = m.split('-').map(Number); return n >= 12 ? `${y + 1}-01` : `${y}-${String(n + 1).padStart(2, '0')}`; };

const DEFAULTS = {
  month: '2026-12',
  envelopes: [
    { name: 'Groceries', amount: 640, carry: 0 },
    { name: 'Gas', amount: 220, carry: 0 },
    { name: 'Dining out', amount: 180, carry: 0 },
    { name: 'Kids activities', amount: 150, carry: 0 },
    { name: 'Gifts', amount: 75, carry: 0 },
    { name: 'Household', amount: 120, carry: 0 },
  ],
  spends: [
    { date: '2026-12-02', envelope: 'Groceries', amount: 112.47, note: 'No Frills' },
    { date: '2026-12-03', envelope: 'Gas', amount: 68.4, note: 'Petro-Canada' },
    { date: '2026-12-05', envelope: 'Groceries', amount: 241.08, note: 'Costco' },
    { date: '2026-12-06', envelope: 'Kids activities', amount: 95, note: 'Skating lessons, winter session' },
    { date: '2026-12-08', envelope: 'Household', amount: 58.29, note: 'Canadian Tire' },
    { date: '2026-12-10', envelope: 'Gifts', amount: 47.99, note: 'Indigo' },
    { date: '2026-12-12', envelope: 'Dining out', amount: 112.4, note: 'Boston Pizza, family dinner' },
    { date: '2026-12-14', envelope: 'Gas', amount: 71.15, note: 'Petro-Canada' },
    { date: '2026-12-15', envelope: 'Dining out', amount: 14.26, note: 'Tim Hortons' },
    { date: '2026-12-17', envelope: 'Dining out', amount: 61.38, note: 'Pizza Pizza' },
  ],
};

const saved = store('envelope-budget');
const state = saved.get(null) || structuredClone(DEFAULTS);
const save = () => saved.set(state);

// shortcut: spends match envelopes by name, so renaming an envelope orphans its old spends.
const editor = rowEditor($('#envs'), {
  columns: [
    { key: 'name', label: 'Envelope', type: 'text', placeholder: 'e.g. Groceries' },
    { key: 'amount', label: 'Monthly ($)', type: 'number', min: 0 },
  ],
  rows: state.envelopes,
  blank: { name: '', amount: 0, carry: 0 },
  addLabel: '+ Add envelope',
  onChange: (rows) => { state.envelopes = rows; render(); },
});

function fillSelect(names) {
  const sel = $('#envelope');
  const cur = sel.value;
  sel.replaceChildren(...names.map((n) => h('option', { value: n, text: n })));
  if (names.includes(cur)) sel.value = cur;
}

function render() {
  save();
  const rows = summarize(state.envelopes, state.spends);
  const total = rows.reduce((t, r) => t + r.available, 0);
  const spent = rows.reduce((t, r) => t + r.spent, 0);
  const over = rows.filter((r) => r.remaining < 0);
  fillSelect(rows.map((r) => r.name));

  $('#monthTitle').textContent = monthName(state.month);
  kpis($('#kpis'), [
    { label: 'Available this month', value: money(total), tone: 'main' },
    { label: 'Spent', value: money(spent) },
    { label: 'Left to spend', value: money(total - spent), tone: total - spent < 0 ? 'bad' : 'good' },
    { label: 'Envelopes overspent', value: num(over.length), tone: over.length ? 'warn' : '' },
  ]);

  const verdict = $('#verdict');
  verdict.className = 'note' + (over.length ? ' warn' : '');
  verdict.textContent = !rows.length
    ? 'Add an envelope to start budgeting.'
    : over.length
      ? `${over.map((r) => `${r.name} (${money(-r.remaining)} over)`).join(', ')}. Move money from another envelope or let it carry into next month.`
      : `Every envelope is within its limit. ${money(total - spent)} is left across ${num(rows.length)} envelopes.`;

  $('#cards').replaceChildren(...rows.map((r) => {
    const bar = h('div');
    progress(bar, r.fill);
    if (r.remaining < 0) bar.querySelector('i').style.background = 'var(--bad)';
    const carryNote = r.carry ? ` (includes ${money(r.carry)} carried)` : '';
    return h('div', { class: 'env' },
      h('div', { style: 'display:flex;justify-content:space-between;gap:12px;font-size:14px;margin-top:10px' },
        h('strong', { text: r.name }),
        h('span', { text: r.remaining < 0 ? `${money(-r.remaining)} over` : `${money(r.remaining)} left` })),
      bar,
      h('div', { class: 'muted', style: 'font-size:13px', text: `${money(r.spent)} spent of ${money(r.available)}${carryNote}` }));
  }));

  const list = state.spends.map((s, i) => ({ ...s, i })).sort((a, b) => b.date.localeCompare(a.date) || b.i - a.i);
  $('#spends').replaceChildren(list.length
    ? h('div', { class: 'table-wrap' }, h('table', {},
      h('thead', {}, h('tr', {}, ['Date', 'Envelope', 'Note', 'Amount', ''].map((x, c) => h('th', { scope: 'col', class: c === 3 ? 'n' : '', text: x })))),
      h('tbody', {}, list.map((s) => h('tr', {},
        h('td', { text: s.date }), h('td', { text: s.envelope }), h('td', { text: s.note || '' }), h('td', { class: 'n', text: money(s.amount) }),
        h('td', {}, h('button', { type: 'button', class: 'icon', 'aria-label': `Remove spend ${s.note || s.envelope}`, text: '✕', onclick: () => { state.spends.splice(s.i, 1); render(); } })))))))
    : h('p', { class: 'muted', text: 'No spends logged this month.' }));
}

$('#add').addEventListener('click', () => {
  const form = $('#inputs');
  const f = readForm(form);
  if (!(f.amount > 0) || !f.envelope) return;
  state.spends.push({ date: f.date || `${state.month}-01`, envelope: f.envelope, amount: f.amount, note: f.note.trim() });
  form.elements.amount.value = '';
  form.elements.note.value = '';
  render();
});

$('#newmonth').addEventListener('click', () => {
  const next = readForm($('#inputs')).carry
    ? rollover(state.envelopes, state.spends)
    : state.envelopes.map((e) => ({ ...e, carry: 0 }));
  state.spends = [];
  state.month = nextMonth(state.month);
  editor.set(next); // set() fires onChange, which updates state.envelopes and renders
});

$('#reset').addEventListener('click', () => {
  saved.clear();
  const d = structuredClone(DEFAULTS);
  state.month = d.month;
  state.spends = d.spends;
  editor.set(d.envelopes);
});

render();
ready();
