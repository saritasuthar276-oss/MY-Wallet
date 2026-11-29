/* ==========================================================================
   MY WALLET — Dashboard Overview, KPIs & Chart.js Visualizations
   ========================================================================== */

(function (global, $) {
  'use strict';

  let monthlyChart = null;
  let categoryChart = null;

  function getChartColors() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    return {
      text: isLight ? '#4D4D57' : '#A5A5AE',
      grid: isLight ? 'rgba(15, 15, 20, 0.08)' : 'rgba(255, 255, 255, 0.07)',
      gold: isLight ? '#9C782B' : '#D6B66C',
      green: isLight ? '#14865A' : '#36C98F',
      red: isLight ? '#C63644' : '#F16D78',
      amber: isLight ? '#B86F14' : '#F0AE54',
      palette: ['#D6B66C', '#36C98F', '#F16D78', '#F0AE54', '#7C93C3', '#B99A50', '#6CC4A1', '#9F86C0'],
    };
  }

  function renderKPIs(data, summary, symbol) {
    global.WalletApp.animateCurrency('#kpi-available-balance', summary.availableBalance, symbol);
    global.WalletApp.animateCurrency('#kpi-total-income', summary.totalIncome, symbol);
    global.WalletApp.animateCurrency('#kpi-total-expenses', summary.totalExpenses, symbol);
    global.WalletApp.animateCurrency('#kpi-total-receivable', summary.totalReceivable, symbol);
    global.WalletApp.animateCurrency('#kpi-total-payable', summary.totalPayable, symbol);

    global.WalletApp.animateValue('#kpi-income-count', (data.incomes || []).length, {
      formatter: (val) => `${Math.round(val)} recorded entries`,
    });
    global.WalletApp.animateValue('#kpi-expense-count', (data.expenses || []).length, {
      formatter: (val) => `${Math.round(val)} recorded entries`,
    });
    global.WalletApp.animateValue('#kpi-opening-meta', summary.openingBalance, {
      symbol,
      formatter: (val) => `Opening ${global.WalletCalc.formatCurrency(val, symbol)}`,
    });
  }

  function setCardVisible($card, isVisible) {
    if ($card && $card.length) {
      $card.prop('hidden', !isVisible);
    }
  }

  function syncGridSection($section) {
    if (!$section || !$section.length) return;
    const $cards = $section.children('.card');
    const visibleCount = $cards.filter((_, el) => !el.hidden).length;
    $section.prop('hidden', visibleCount === 0);
    $section.toggleClass('has-single-card', visibleCount === 1);
  }

  function renderCharts(data, symbol) {
    const hasIncomes = (data.incomes || []).length > 0;
    const hasExpenses = (data.expenses || []).length > 0;
    const showMonthly = hasIncomes || hasExpenses;
    const showCategory = hasExpenses;

    const monthlyCtx = document.getElementById('dashboard-monthly-chart');
    const catCtx = document.getElementById('dashboard-category-chart');
    const $monthlyCard = monthlyCtx ? $(monthlyCtx).closest('.card') : $();
    const $catCard = catCtx ? $(catCtx).closest('.card') : $();

    setCardVisible($monthlyCard, showMonthly);
    setCardVisible($catCard, showCategory);
    syncGridSection($monthlyCard.closest('.grid-charts'));

    if (!showMonthly && monthlyChart) {
      monthlyChart.destroy();
      monthlyChart = null;
    }
    if (!showCategory && categoryChart) {
      categoryChart.destroy();
      categoryChart = null;
    }

    if (typeof global.Chart === 'undefined') return;

    const colors = getChartColors();
    const today = global.WalletStorage.getTodayISO();
    const series = global.WalletCalc.calculateMonthlySeries(data.incomes, data.expenses, today, 6);

    if (monthlyCtx && showMonthly) {
      if (monthlyChart) monthlyChart.destroy();
      monthlyChart = new global.Chart(monthlyCtx, {
        type: 'bar',
        data: {
          labels: series.map((m) => m.label),
          datasets: [
            {
              label: 'Income',
              data: series.map((m) => m.income),
              backgroundColor: colors.green,
              borderRadius: 6,
              barPercentage: 0.65,
            },
            {
              label: 'Expenses',
              data: series.map((m) => m.expense),
              backgroundColor: colors.red,
              borderRadius: 6,
              barPercentage: 0.65,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: { color: colors.text, boxWidth: 12, font: { family: 'Manrope', size: 12 } },
            },
            tooltip: {
              callbacks: {
                label: (ctx) => `${ctx.dataset.label}: ${global.WalletCalc.formatCurrency(ctx.raw, symbol)}`,
              },
            },
          },
          scales: {
            x: {
              ticks: { color: colors.text },
              grid: { display: false },
            },
            y: {
              ticks: {
                color: colors.text,
                callback: (val) => `${symbol}${Number(val).toLocaleString('en-IN')}`,
              },
              grid: { color: colors.grid },
            },
          },
        },
      });
    }

    if (catCtx && showCategory) {
      if (categoryChart) categoryChart.destroy();
      const breakdown = global.WalletCalc.calculateCategoryBreakdown(data.expenses);
      const labels = breakdown.length ? breakdown.map((b) => b.category) : ['No Expenses'];
      const values = breakdown.length ? breakdown.map((b) => b.amount) : [1];
      const bgColors = breakdown.length ? colors.palette.slice(0, breakdown.length) : [colors.grid];

      categoryChart = new global.Chart(catCtx, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: bgColors,
              borderWidth: 0,
              hoverOffset: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '68%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: colors.text, boxWidth: 10, padding: 14, font: { family: 'Manrope', size: 12 } },
            },
            tooltip: {
              callbacks: {
                label: (ctx) =>
                  breakdown.length
                    ? `${ctx.label}: ${global.WalletCalc.formatCurrency(ctx.raw, symbol)}`
                    : 'No expense records yet',
              },
            },
          },
        },
      });
    }
  }

  function renderRecentTransactions(data, symbol) {
    const $tbody = $('#dashboard-recent-tbody');
    const $card = $tbody.closest('.card');
    const items = [];

    (data.incomes || []).forEach((i) => {
      items.push({
        type: 'Income',
        title: i.source || i.category,
        category: i.category,
        date: i.date,
        method: i.paymentMethod || 'Bank',
        amount: Number(i.amount),
        isCredit: true,
      });
    });

    (data.expenses || []).forEach((e) => {
      items.push({
        type: 'Expense',
        title: e.description || e.category,
        category: e.category,
        date: e.date,
        method: e.paymentMethod || 'Card',
        amount: Number(e.amount),
        isCredit: false,
      });
    });

    items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const top = items.slice(0, 6);

    if (!top.length) {
      $tbody.empty();
      setCardVisible($card, false);
      return;
    }

    setCardVisible($card, true);

    const html = top
      .map(
        (t) => `
      <tr>
        <td>
          <div class="cell-title">${global.WalletApp.escapeHtml(t.title)}</div>
          <div class="cell-meta">${global.WalletApp.escapeHtml(t.category)} · ${global.WalletApp.escapeHtml(t.method)}</div>
        </td>
        <td class="num text-secondary">${global.WalletApp.formatDisplayDate(t.date)}</td>
        <td>
          <span class="status-label ${t.isCredit ? 'status-label--income' : 'status-label--expense'}">
            ${t.type}
          </span>
        </td>
        <td class="amount-col ${t.isCredit ? 'text-income' : 'text-expense'}">
          ${t.isCredit ? '+' : '-'}${global.WalletCalc.formatCurrency(t.amount, symbol)}
        </td>
      </tr>
    `
      )
      .join('');
    $tbody.html(html);
  }

  function renderUdhaarSummary(data, summary, symbol) {
    const $container = $('#dashboard-udhaar-list');
    const $card = $container.closest('.card');
    const hasUdhaarRecords = (data.udhaarGiven || []).length > 0 || (data.udhaarTaken || []).length > 0;

    if (!hasUdhaarRecords) {
      $container.empty();
      setCardVisible($card, false);
      return;
    }

    setCardVisible($card, true);

    const pendingGiven = (data.udhaarGiven || [])
      .map((u) => ({
        ...u,
        direction: 'Receivable',
        stats: global.WalletCalc.calculateUdhaarRecordStats(u, data.repayments),
      }))
      .filter((u) => u.stats.remaining > 0);

    const pendingTaken = (data.udhaarTaken || [])
      .map((u) => ({
        ...u,
        direction: 'Payable',
        stats: global.WalletCalc.calculateUdhaarRecordStats(u, data.repayments),
      }))
      .filter((u) => u.stats.remaining > 0);

    const combined = [...pendingGiven, ...pendingTaken].slice(0, 4);

    global.WalletApp.animateCurrency('#udhaar-summary-receivable', summary.totalReceivable, symbol);
    global.WalletApp.animateCurrency('#udhaar-summary-payable', summary.totalPayable, symbol);

    if (!combined.length) {
      $container.html('<p class="text-secondary" style="font-size:0.875rem">No pending Udhaar balances.</p>');
      return;
    }

    $container.html(
      combined
        .map(
          (item) => `
      <div class="progress-item">
        <div class="progress-head">
          <div>
            <div class="progress-name">${global.WalletApp.escapeHtml(item.personName)}</div>
            <div class="cell-meta">${item.direction} · Due ${global.WalletApp.formatDisplayDate(item.dueDate)}</div>
          </div>
          <div class="num ${item.direction === 'Receivable' ? 'text-income' : 'text-expense'}" style="font-weight:600">
            ${global.WalletCalc.formatCurrency(item.stats.remaining, symbol)}
          </div>
        </div>
      </div>
    `
        )
        .join('')
    );
  }

  function renderSavingsPreview(data, symbol) {
    const $container = $('#dashboard-savings-list');
    const $card = $container.closest('.card');
    const goals = (data.savingsGoals || []).slice(0, 3);
    if (!goals.length) {
      $container.empty();
      setCardVisible($card, false);
      return;
    }

    setCardVisible($card, true);

    $container.html(
      goals
        .map((g) => {
          const p = global.WalletCalc.calculateSavingsProgress(g);
          return `
        <div class="progress-item">
          <div class="progress-head">
            <span class="progress-name">${global.WalletApp.escapeHtml(g.name)}</span>
            <span class="progress-numbers">${global.WalletCalc.formatCurrency(p.saved, symbol)} / ${global.WalletCalc.formatCurrency(p.target, symbol)}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${p.pct}%"></div>
          </div>
          <div class="progress-foot">
            <span>${p.pct}% funded</span>
            <span>Target ${global.WalletApp.formatDisplayDate(g.targetDate)}</span>
          </div>
        </div>
      `;
        })
        .join('')
    );
  }

  function renderBudgetPreview(data, symbol) {
    const $container = $('#dashboard-budget-list');
    const $card = $container.closest('.card');
    const currentMonth = global.WalletStorage.getTodayISO().slice(0, 7);
    const budgets = global.WalletCalc.calculateBudgetProgress(data.budgets, data.expenses, currentMonth).slice(0, 4);

    if (!budgets.length) {
      $container.empty();
      setCardVisible($card, false);
      return;
    }

    setCardVisible($card, true);

    $container.html(
      budgets
        .map((b) => {
          const fillClass =
            b.status === 'Exceeded'
              ? 'progress-fill--over'
              : b.status === 'Near Limit'
              ? 'progress-fill--warn'
              : 'progress-fill--ok';
          return `
        <div class="progress-item">
          <div class="progress-head">
            <span class="progress-name">${global.WalletApp.escapeHtml(b.category)}</span>
            <span class="progress-numbers">${global.WalletCalc.formatCurrency(b.spent, symbol)} / ${global.WalletCalc.formatCurrency(b.limitAmount, symbol)}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${fillClass}" style="width:${b.clampedPct}%"></div>
          </div>
          <div class="progress-foot">
            <span>${b.pct}% spent</span>
            <span>${b.remaining >= 0 ? global.WalletCalc.formatCurrency(b.remaining, symbol) + ' left' : 'Over by ' + global.WalletCalc.formatCurrency(Math.abs(b.remaining), symbol)}</span>
          </div>
        </div>
      `;
        })
        .join('')
    );
  }

  function renderDashboard() {
    if (!document.getElementById('dashboard-page')) return;
    const data = global.WalletStorage.loadData();
    const summary = global.WalletCalc.calculateFinancialSummary(data);
    const symbol = data.user.currencySymbol || '₹';

    renderKPIs(data, summary, symbol);
    renderCharts(data, symbol);
    renderRecentTransactions(data, symbol);
    renderUdhaarSummary(data, summary, symbol);
    renderSavingsPreview(data, symbol);
    renderBudgetPreview(data, symbol);

    $('#dashboard-page .grid-2').each(function () {
      syncGridSection($(this));
    });

    global.WalletApp.updateSidebarBalance();
  }

  $(function () {
    renderDashboard();
    document.addEventListener('wallet:themeChanged', function () {
      const data = global.WalletStorage.loadData();
      renderCharts(data, data.user.currencySymbol || '₹');
    });
  });
})(window, jQuery);
