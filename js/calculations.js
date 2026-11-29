/* ==========================================================================
   MY WALLET — Pure Financial Calculation Engine (ES6, UMD-compatible)
   ========================================================================== */

(function (global) {
  'use strict';

  function toNumber(val) {
    const num = Number(val);
    return Number.isFinite(num) ? num : 0;
  }

  function sumAmounts(items, field = 'amount') {
    if (!Array.isArray(items)) return 0;
    return items.reduce((sum, item) => sum + toNumber(item && item[field]), 0);
  }

  /**
   * Core Financial Summary adhering strictly to MY WALLET accounting rules:
   * - Available Balance = Opening Balance + Total Income + Total Udhaar Taken + Repayments Received
   *                     - Total Expenses - Total Udhaar Given - Repayments Made
   * - Total Receivable  = Total Udhaar Given - Repayments Received
   * - Total Payable     = Total Udhaar Taken - Repayments Made
   * - Savings allocations are never double-counted as expenses.
   */
  function calculateFinancialSummary(data) {
    const safe = data || {};
    const openingBalance = toNumber(safe.user && safe.user.openingBalance);
    const totalIncome = sumAmounts(safe.incomes, 'amount');
    const totalExpenses = sumAmounts(safe.expenses, 'amount');
    const totalUdhaarGiven = sumAmounts(safe.udhaarGiven, 'amount');
    const totalUdhaarTaken = sumAmounts(safe.udhaarTaken, 'amount');

    const repayments = Array.isArray(safe.repayments) ? safe.repayments : [];
    const repaymentsReceived = repayments
      .filter((r) => r && r.direction === 'received')
      .reduce((sum, r) => sum + toNumber(r.amount), 0);

    const repaymentsMade = repayments
      .filter((r) => r && r.direction === 'made')
      .reduce((sum, r) => sum + toNumber(r.amount), 0);

    const availableBalance =
      openingBalance +
      totalIncome +
      totalUdhaarTaken +
      repaymentsReceived -
      totalExpenses -
      totalUdhaarGiven -
      repaymentsMade;

    const totalReceivable = Math.max(0, totalUdhaarGiven - repaymentsReceived);
    const totalPayable = Math.max(0, totalUdhaarTaken - repaymentsMade);
    const totalSavings = sumAmounts(safe.savingsGoals, 'savedAmount');

    return {
      openingBalance,
      totalIncome,
      totalExpenses,
      totalUdhaarGiven,
      totalUdhaarTaken,
      repaymentsReceived,
      repaymentsMade,
      availableBalance,
      totalReceivable,
      totalPayable,
      totalSavings,
      netSavingsRate: totalIncome > 0 ? Math.round(((totalIncome - totalExpenses) / totalIncome) * 100) : 0,
    };
  }

  function calculateUdhaarRecordStats(record, repayments) {
    const principal = toNumber(record && record.amount);
    const matchedRepayments = (Array.isArray(repayments) ? repayments : []).filter(
      (r) => r && r.udhaarId === record.id
    );
    const repaid = matchedRepayments.reduce((sum, r) => sum + toNumber(r.amount), 0);
    const remaining = Math.max(0, principal - repaid);
    let status = 'Pending';
    if (remaining <= 0 && principal > 0) {
      status = 'Settled';
    } else if (repaid > 0 && remaining > 0) {
      status = 'Partial';
    }
    return {
      principal,
      repaid,
      remaining,
      status,
      progressPct: principal > 0 ? Math.min(100, Math.round((repaid / principal) * 100)) : 0,
    };
  }

  function calculateDailySummary(data, dateStr) {
    const safe = data || {};
    const targetDate = String(dateStr || '');
    const dayIncomes = (safe.incomes || []).filter((i) => i && i.date === targetDate);
    const dayExpenses = (safe.expenses || []).filter((e) => e && e.date === targetDate);
    const dayRepayments = (safe.repayments || []).filter((r) => r && r.date === targetDate);
    const dayUdhaarGiven = (safe.udhaarGiven || []).filter((u) => u && u.date === targetDate);
    const dayUdhaarTaken = (safe.udhaarTaken || []).filter((u) => u && u.date === targetDate);

    const incomeTotal = sumAmounts(dayIncomes, 'amount');
    const expenseTotal = sumAmounts(dayExpenses, 'amount');

    return {
      date: targetDate,
      incomeTotal,
      expenseTotal,
      netActivity: incomeTotal - expenseTotal,
      incomes: dayIncomes,
      expenses: dayExpenses,
      repayments: dayRepayments,
      udhaarGiven: dayUdhaarGiven,
      udhaarTaken: dayUdhaarTaken,
    };
  }

  function calculateCategoryBreakdown(expenses, monthPrefix) {
    const map = {};
    (Array.isArray(expenses) ? expenses : []).forEach((item) => {
      if (!item) return;
      if (monthPrefix && (!item.date || !item.date.startsWith(monthPrefix))) return;
      const cat = item.category || 'Other';
      map[cat] = (map[cat] || 0) + toNumber(item.amount);
    });
    return Object.entries(map)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  }

  function calculateMonthlySeries(incomes, expenses, referenceDateStr, monthCount = 6) {
    const refDate = referenceDateStr ? new Date(referenceDateStr + 'T00:00:00') : new Date();
    const months = [];
    for (let i = monthCount - 1; i >= 0; i--) {
      const d = new Date(refDate.getFullYear(), refDate.getMonth() - i, 1);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const key = `${yyyy}-${mm}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      months.push({ key, label, income: 0, expense: 0 });
    }

    const byKey = new Map(months.map((m) => [m.key, m]));
    (Array.isArray(incomes) ? incomes : []).forEach((item) => {
      if (!item || !item.date) return;
      const bucket = byKey.get(item.date.slice(0, 7));
      if (bucket) bucket.income += toNumber(item.amount);
    });
    (Array.isArray(expenses) ? expenses : []).forEach((item) => {
      if (!item || !item.date) return;
      const bucket = byKey.get(item.date.slice(0, 7));
      if (bucket) bucket.expense += toNumber(item.amount);
    });

    return months;
  }

  function calculateBudgetProgress(budgets, expenses, targetMonth) {
    const safeBudgets = Array.isArray(budgets) ? budgets : [];
    const safeExpenses = Array.isArray(expenses) ? expenses : [];

    return safeBudgets.map((b) => {
      const month = b.month || targetMonth;
      const spent = safeExpenses
        .filter((e) => e && e.category === b.category && (!month || (e.date && e.date.startsWith(month))))
        .reduce((sum, e) => sum + toNumber(e.amount), 0);
      const limit = toNumber(b.limitAmount);
      const remaining = limit - spent;
      const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
      let status = 'Healthy';
      if (pct >= 100) status = 'Exceeded';
      else if (pct >= 80) status = 'Near Limit';

      return {
        ...b,
        month,
        limitAmount: limit,
        spent,
        remaining,
        pct,
        clampedPct: Math.min(100, Math.max(0, pct)),
        status,
      };
    });
  }

  function calculateSavingsProgress(goal) {
    const target = toNumber(goal && goal.targetAmount);
    const saved = toNumber(goal && goal.savedAmount);
    const remaining = Math.max(0, target - saved);
    const pct = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
    return {
      target,
      saved,
      remaining,
      pct,
      isCompleted: target > 0 && saved >= target,
    };
  }

  function formatCurrency(amount, symbol = '₹') {
    const num = toNumber(amount);
    const absFormatted = new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(Math.abs(num));
    return num < 0 ? `-${symbol}${absFormatted}` : `${symbol}${absFormatted}`;
  }

  const WalletCalc = {
    toNumber,
    sumAmounts,
    calculateFinancialSummary,
    calculateUdhaarRecordStats,
    calculateDailySummary,
    calculateCategoryBreakdown,
    calculateMonthlySeries,
    calculateBudgetProgress,
    calculateSavingsProgress,
    formatCurrency,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = WalletCalc;
  } else {
    global.WalletCalc = WalletCalc;
  }
})(typeof window !== 'undefined' ? window : globalThis);
