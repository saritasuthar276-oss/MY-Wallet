/* ==========================================================================
   MY WALLET — Financial Analytics & Multi-Chart Visualizations (analytics.html)
   ========================================================================== */

(function (global, $) {
  'use strict';

  const charts = {};

  function getPalette() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    return {
      text: isLight ? '#4D4D57' : '#A5A5AE',
      grid: isLight ? 'rgba(15, 15, 20, 0.08)' : 'rgba(255, 255, 255, 0.07)',
      gold: isLight ? '#9C782B' : '#D6B66C',
      green: isLight ? '#14865A' : '#36C98F',
      red: isLight ? '#C63644' : '#F16D78',
      palette: ['#D6B66C', '#36C98F', '#F16D78', '#F0AE54', '#7C93C3', '#B99A50', '#6CC4A1', '#9F86C0'],
    };
  }

  function destroyChart(key) {
    if (charts[key]) {
      charts[key].destroy();
      charts[key] = null;
    }
  }

  function filterByRange(items, fromDate, toDate) {
    return (items || []).filter((item) => {
      if (!item || !item.date) return false;
      if (fromDate && item.date < fromDate) return false;
      if (toDate && item.date > toDate) return false;
      return true;
    });
  }

  function renderAnalytics() {
    if (!document.getElementById('analytics-page')) return;

    const data = global.WalletStorage.loadData();
    const symbol = data.user.currencySymbol || '₹';
    const fromDate = $('#analytics-from').val();
    const toDate = $('#analytics-to').val();

    const incomes = filterByRange(data.incomes, fromDate, toDate);
    const expenses = filterByRange(data.expenses, fromDate, toDate);

    const totalIncome = global.WalletCalc.sumAmounts(incomes, 'amount');
    const totalExpense = global.WalletCalc.sumAmounts(expenses, 'amount');
    const netCashFlow = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? Math.round((netCashFlow / totalIncome) * 100) : 0;

    global.WalletApp.animateCurrency('#analytics-total-income', totalIncome, symbol);
    global.WalletApp.animateCurrency('#analytics-total-expense', totalExpense, symbol);
    const $net = $('#analytics-net-flow');
    global.WalletApp.animateCurrency($net, netCashFlow, symbol);
    $net.removeClass('text-income text-expense').addClass(netCashFlow >= 0 ? 'text-income' : 'text-expense');
    global.WalletApp.animateValue('#analytics-savings-rate', savingsRate, {
      formatter: (val) => `${Math.round(val)}%`,
    });

    if (typeof global.Chart === 'undefined') return;

    const colors = getPalette();
    const refDate = toDate || global.WalletStorage.getTodayISO();
    const series = global.WalletCalc.calculateMonthlySeries(incomes, expenses, refDate, 6);
    const breakdown = global.WalletCalc.calculateCategoryBreakdown(expenses);

    const commonScales = {
      x: { ticks: { color: colors.text }, grid: { display: false } },
      y: {
        ticks: {
          color: colors.text,
          callback: (val) => `${symbol}${Number(val).toLocaleString('en-IN')}`,
        },
        grid: { color: colors.grid },
      },
    };

    // 1. Monthly Income Chart
    const incEl = document.getElementById('analytics-income-chart');
    if (incEl) {
      destroyChart('income');
      charts.income = new global.Chart(incEl, {
        type: 'line',
        data: {
          labels: series.map((m) => m.label),
          datasets: [
            {
              label: 'Monthly Income',
              data: series.map((m) => m.income),
              borderColor: colors.green,
              backgroundColor: 'rgba(54, 201, 143, 0.16)',
              fill: true,
              tension: 0.32,
              pointRadius: 4,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { labels: { color: colors.text } } },
          scales: commonScales,
        },
      });
    }

    // 2. Monthly Expense Chart
    const expEl = document.getElementById('analytics-expense-chart');
    if (expEl) {
      destroyChart('expense');
      charts.expense = new global.Chart(expEl, {
        type: 'line',
        data: {
          labels: series.map((m) => m.label),
          datasets: [
            {
              label: 'Monthly Expenses',
              data: series.map((m) => m.expense),
              borderColor: colors.red,
              backgroundColor: 'rgba(241, 109, 120, 0.16)',
              fill: true,
              tension: 0.32,
              pointRadius: 4,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { labels: { color: colors.text } } },
          scales: commonScales,
        },
      });
    }

    // 3. Category Expense Chart
    const catEl = document.getElementById('analytics-category-chart');
    if (catEl) {
      destroyChart('category');
      charts.category = new global.Chart(catEl, {
        type: 'doughnut',
        data: {
          labels: breakdown.length ? breakdown.map((b) => b.category) : ['No Data'],
          datasets: [
            {
              data: breakdown.length ? breakdown.map((b) => b.amount) : [1],
              backgroundColor: breakdown.length ? colors.palette.slice(0, breakdown.length) : [colors.grid],
              borderWidth: 0,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '64%',
          plugins: {
            legend: { position: 'bottom', labels: { color: colors.text, boxWidth: 11 } },
          },
        },
      });
    }

    // 4. Income vs Expense Comparison Chart
    const cmpEl = document.getElementById('analytics-comparison-chart');
    if (cmpEl) {
      destroyChart('comparison');
      charts.comparison = new global.Chart(cmpEl, {
        type: 'bar',
        data: {
          labels: series.map((m) => m.label),
          datasets: [
            {
              label: 'Income',
              data: series.map((m) => m.income),
              backgroundColor: colors.green,
              borderRadius: 6,
            },
            {
              label: 'Expenses',
              data: series.map((m) => m.expense),
              backgroundColor: colors.red,
              borderRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { labels: { color: colors.text } } },
          scales: commonScales,
        },
      });
    }

    // Top Spending Category summary text
    const $summaryBody = $('#analytics-category-table');
    if (!breakdown.length) {
      $summaryBody.html('<tr><td colspan="3" class="text-secondary" style="text-align:center;padding:24px">No expenses in selected date range.</td></tr>');
    } else {
      $summaryBody.html(
        breakdown
          .map((row) => {
            const share = totalExpense > 0 ? Math.round((row.amount / totalExpense) * 100) : 0;
            return `
          <tr>
            <td class="cell-title">${global.WalletApp.escapeHtml(row.category)}</td>
            <td class="num text-secondary">${share}%</td>
            <td class="amount-col text-expense">${global.WalletCalc.formatCurrency(row.amount, symbol)}</td>
          </tr>
        `;
          })
          .join('')
      );
    }
  }

  $(function () {
    if (!document.getElementById('analytics-page')) return;

    renderAnalytics();
    $('#analytics-from, #analytics-to').on('change', renderAnalytics);

    $('[data-range-preset]').on('click', function () {
      $('[data-range-preset]').removeClass('is-active');
      $(this).addClass('is-active');
      const preset = $(this).data('range-preset');
      const today = global.WalletStorage.getTodayISO();

      if (preset === 'all') {
        $('#analytics-from').val('');
        $('#analytics-to').val('');
      } else if (preset === 'month') {
        $('#analytics-from').val(today.slice(0, 7) + '-01');
        $('#analytics-to').val(today);
      } else if (preset === '3m') {
        const d = new Date(today + 'T00:00:00');
        d.setMonth(d.getMonth() - 2);
        d.setDate(1);
        $('#analytics-from').val(d.toISOString().slice(0, 10));
        $('#analytics-to').val(today);
      } else if (preset === '6m') {
        const d = new Date(today + 'T00:00:00');
        d.setMonth(d.getMonth() - 5);
        d.setDate(1);
        $('#analytics-from').val(d.toISOString().slice(0, 10));
        $('#analytics-to').val(today);
      }
      renderAnalytics();
    });

    document.addEventListener('wallet:themeChanged', renderAnalytics);
  });
})(window, jQuery);
