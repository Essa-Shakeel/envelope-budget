// Pure calculation logic for Envelope Budget. No DOM access: unit-tested in Node.

const amt = (x) => Math.max(0, Number(x) || 0); // blanks, text and negatives count as zero

/** Total of a spends list. Entries may be plain numbers or {amount} objects. */
export function totalSpent(spends) {
  return (spends || []).reduce((t, s) => t + amt(typeof s === 'object' && s ? s.amount : s), 0);
}

/**
 * Money left in one envelope: monthly budget + carried balance - spent.
 * carry is positive for unspent money brought forward, negative for an overspend.
 */
export function envelopeBalance(budget, spends, carry = 0) {
  return amt(budget) + (Number(carry) || 0) - totalSpent(spends);
}

/** Case-insensitive name key so "groceries " and "Groceries" are the same envelope. */
const key = (n) => String(n || '').trim().toLowerCase();

/**
 * Per-envelope summary for one month.
 * @param {{name:string, amount:number, carry?:number}[]} envelopes
 * @param {{envelope:string, amount:number}[]} spends
 * @returns rows with available (budget + carry), spent, remaining and fill (spent / available, 0..1).
 */
export function summarize(envelopes, spends) {
  return (envelopes || []).map((e) => {
    const mine = (spends || []).filter((s) => key(s.envelope) === key(e.name));
    const spent = totalSpent(mine);
    const carry = Number(e.carry) || 0;
    const available = amt(e.amount) + carry;
    return {
      name: String(e.name || '').trim() || 'Untitled',
      budget: amt(e.amount),
      carry,
      available,
      spent,
      remaining: envelopeBalance(e.amount, mine, carry),
      fill: available > 0 ? Math.min(1, spent / available) : spent > 0 ? 1 : 0,
    };
  });
}

/**
 * Envelopes for next month with each balance carried forward:
 * unspent money as a positive carry, an overspend as a negative one.
 */
export function rollover(envelopes, spends) {
  const rows = summarize(envelopes, spends);
  return (envelopes || []).map((e, i) => ({ ...e, carry: rows[i].remaining }));
}
