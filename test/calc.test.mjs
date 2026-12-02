import { test } from 'node:test';
import assert from 'node:assert/strict';
import { envelopeBalance, rollover, summarize, totalSpent } from '../js/calc.js';

const near = (a, b, tol = 0.005) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

test('budget 300, spends 120 + 50, carry 20 leaves 150', () => near(envelopeBalance(300, [120, 50], 20), 150));

test('no spends and no carry leaves the full budget', () => near(envelopeBalance(200, [], 0), 200));

test('overspending goes negative: 100 - 130 = -30', () => near(envelopeBalance(100, [130]), -30));

test('a negative carry reduces the month: 150 - 30 - 40 = 80', () => near(envelopeBalance(150, [{ amount: 40 }], -30), 80));

test('blank, text and negative spends are ignored, never NaN', () => {
  near(totalSpent([10.25, 'abc', -5, null, { amount: '4.75' }]), 15);
  near(envelopeBalance(undefined, undefined, undefined), 0);
});

test('summarize only counts spends for the matching envelope and caps fill at 1', () => {
  const rows = summarize(
    [{ name: 'Gas', amount: 220, carry: 0 }, { name: 'Dining out', amount: 100, carry: 0 }],
    [{ envelope: 'gas ', amount: 55 }, { envelope: 'Dining out', amount: 130 }, { envelope: 'Missing', amount: 9 }],
  );
  near(rows[0].spent, 55);
  near(rows[0].remaining, 165);
  near(rows[0].fill, 0.25);
  near(rows[1].remaining, -30);
  assert.equal(rows[1].fill, 1);
});

test('rollover carries unspent money forward and overspending as negative', () => {
  const next = rollover(
    [{ name: 'Groceries', amount: 300, carry: 20 }, { name: 'Gifts', amount: 75, carry: 0 }, { name: 'Gas', amount: 220, carry: 0 }],
    [{ envelope: 'Groceries', amount: 120 }, { envelope: 'Groceries', amount: 50 }, { envelope: 'Gifts', amount: 80 }],
  );
  near(next[0].carry, 150); // 300 + 20 - 170
  near(next[1].carry, -5); // 75 - 80
  near(next[2].carry, 220); // untouched
  near(next[0].amount, 300);
});
