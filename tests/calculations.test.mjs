import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const calc = require('../js/calculations.js');
const validation = require('../js/validation.js');

test('Available Balance follows exact financial accounting rules', () => {
  const sample = {
    user: { openingBalance: 10000 },
    incomes: [{ amount: 50000 }],
    expenses: [{ amount: 12000 }],
    udhaarGiven: [{ id: 'ug-1', amount: 5000 }],
    udhaarTaken: [{ id: 'ut-1', amount: 3000 }],
    repayments: [
      { id: 'r-1', udhaarId: 'ug-1', direction: 'received', amount: 2000 },
      { id: 'r-2', udhaarId: 'ut-1', direction: 'made', amount: 1000 },
    ],
  };

  // 10000 + 50000 + 3000 + 2000 - 12000 - 5000 - 1000 = 47000
  const summary = calc.calculateFinancialSummary(sample);
  assert.equal(summary.availableBalance, 47000);
  assert.equal(summary.totalReceivable, 3000);
  assert.equal(summary.totalPayable, 2000);
  assert.equal(summary.totalIncome, 50000);
  assert.equal(summary.totalExpenses, 12000);
});

test('Udhaar record stats calculate Pending, Partial, and Settled accurately', () => {
  const record = { id: 'ug-1', amount: 5000 };
  assert.equal(calc.calculateUdhaarRecordStats(record, []).status, 'Pending');
  assert.equal(
    calc.calculateUdhaarRecordStats(record, [{ udhaarId: 'ug-1', amount: 2000 }]).status,
    'Partial'
  );
  assert.equal(
    calc.calculateUdhaarRecordStats(record, [
      { udhaarId: 'ug-1', amount: 2000 },
      { udhaarId: 'ug-1', amount: 3000 },
    ]).status,
    'Settled'
  );
});

test('Validation rejects invalid amounts, emails, and empty Udhaar names', () => {
  assert.equal(validation.isValidEmail('bad-email'), false);
  assert.equal(validation.isValidEmail('user@example.com'), true);
  assert.equal(validation.isPositiveAmount(-50), false);
  assert.equal(validation.isPositiveAmount(0), false);
  assert.equal(validation.isPositiveAmount(250), true);
  assert.equal(
    validation.validateUdhaarInput({ personName: '', amount: 500, date: '2026-11-28' }).valid,
    false
  );
});
