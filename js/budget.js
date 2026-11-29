/* ==========================================================================
   MY WALLET — Budget Planner Controller (budget.html)
   ========================================================================== */

(function (global, $) {
  'use strict';

  function renderBudgets() {
    if (!document.getElementById('budget-page')) return;

    const data = global.WalletStorage.loadData();
    const symbol = data.user.currencySymbol || '₹';
    const selectedMonth = $('#budget-month-filter').val() || global.WalletStorage.getTodayISO().slice(0, 7);

    const budgetsForMonth = (data.budgets || []).filter((b) => !b.month || b.month === selectedMonth);
    const items = global.WalletCalc.calculateBudgetProgress(budgetsForMonth, data.expenses, selectedMonth);

    const totalBudgeted = items.reduce((s, b) => s + b.limitAmount, 0);
    const totalSpent = items.reduce((s, b) => s + b.spent, 0);
    const totalRemaining = totalBudgeted - totalSpent;

    global.WalletApp.animateCurrency('#budget-total-limit', totalBudgeted, symbol);
    global.WalletApp.animateCurrency('#budget-total-spent', totalSpent, symbol);
    const $rem = $('#budget-total-remaining');
    global.WalletApp.animateCurrency($rem, totalRemaining, symbol);
    $rem.removeClass('text-income text-expense').addClass(totalRemaining >= 0 ? 'text-income' : 'text-expense');

    const $grid = $('#budget-cards-grid');
    if (!items.length) {
      $grid.html(`
        <div class="empty-state" style="grid-column:1 / -1">
          <div class="empty-state-icon"><i data-lucide="pie-chart"></i></div>
          <div class="empty-state-title">No category budgets for ${global.WalletApp.escapeHtml(selectedMonth)}</div>
          <div class="empty-state-desc">Create a monthly category limit using the budget form to monitor spending and receive threshold alerts.</div>
        </div>
      `);
      global.WalletApp.refreshIcons();
      return;
    }

    $grid.html(
      items
        .map((b) => {
          const fillClass =
            b.status === 'Exceeded'
              ? 'progress-fill--over'
              : b.status === 'Near Limit'
              ? 'progress-fill--warn'
              : 'progress-fill--ok';
          const statusClass =
            b.status === 'Exceeded'
              ? 'status-label--overdue'
              : b.status === 'Near Limit'
              ? 'status-label--warning'
              : 'status-label--income';
          return `
        <article class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${global.WalletApp.escapeHtml(b.category)}</h3>
              <div class="card-subtitle">${global.WalletApp.escapeHtml(b.month)}</div>
            </div>
            <span class="status-label ${statusClass}">${b.status}</span>
          </div>
          <div>
            <div class="progress-head" style="margin-bottom:8px">
              <span class="progress-numbers">${global.WalletCalc.formatCurrency(b.spent, symbol)} spent</span>
              <span class="progress-numbers">Limit ${global.WalletCalc.formatCurrency(b.limitAmount, symbol)}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${fillClass}" style="width:${b.clampedPct}%"></div>
            </div>
            <div class="progress-foot" style="margin-top:8px">
              <span>${b.pct}% utilized</span>
              <span>${b.remaining >= 0 ? global.WalletCalc.formatCurrency(b.remaining, symbol) + ' left' : 'Over by ' + global.WalletCalc.formatCurrency(Math.abs(b.remaining), symbol)}</span>
            </div>
          </div>
          <div class="row-actions" style="justify-content:flex-end;margin-top:auto">
            <button type="button" class="btn btn-secondary btn-sm" data-edit-budget="${b.id}">Edit</button>
            <button type="button" class="btn btn-danger btn-sm" data-delete-budget="${b.id}">Delete</button>
          </div>
        </article>
      `;
        })
        .join('')
    );

    global.WalletApp.refreshIcons();
    global.WalletApp.updateSidebarBalance();
  }

  $(function () {
    if (!document.getElementById('budget-page')) return;

    const currentMonth = global.WalletStorage.getTodayISO().slice(0, 7);
    $('#budget-month-filter').val(currentMonth);
    $('#budget-month').val(currentMonth);

    renderBudgets();

    $('#budget-month-filter').on('change', renderBudgets);

    $('#budget-form').on('submit', function (e) {
      e.preventDefault();
      const editId = $('#budget-edit-id').val();
      const category = $('#budget-category').val();
      const month = $('#budget-month').val();
      const limitAmount = $('#budget-limit').val();

      const errors = {};
      if (!category) errors.budgetCategory = 'Select a category.';
      if (!month) errors.budgetMonth = 'Select a month.';
      if (!global.WalletValidation.isPositiveAmount(limitAmount)) {
        errors.budgetLimit = 'Enter a budget limit greater than 0.';
      }
      global.WalletValidation.showFieldErrors(this, errors);
      if (Object.keys(errors).length) return;

      const data = global.WalletStorage.loadData();
      if (editId) {
        const target = data.budgets.find((b) => b.id === editId);
        if (target) {
          target.category = category;
          target.month = month;
          target.limitAmount = Number(limitAmount);
        }
      } else {
        const existing = data.budgets.find((b) => b.category === category && b.month === month);
        if (existing) {
          existing.limitAmount = Number(limitAmount);
        } else {
          data.budgets.push({
            id: global.WalletStorage.generateId('bud'),
            category,
            month,
            limitAmount: Number(limitAmount),
          });
        }
      }
      global.WalletStorage.saveData(data);

      $('#budget-edit-id').val('');
      $('#budget-submit-btn').text('Save Budget');
      $('#budget-cancel-edit').hide();
      $('#budget-limit').val('');
      $('#budget-month-filter').val(month);
      renderBudgets();
      global.WalletApp.showToast('Budget saved', `${category} limit set for ${month}.`, 'success');
    });

    $(document).on('click', '[data-edit-budget]', function () {
      const id = $(this).data('edit-budget');
      const data = global.WalletStorage.loadData();
      const target = data.budgets.find((b) => b.id === id);
      if (!target) return;

      $('#budget-edit-id').val(target.id);
      $('#budget-category').val(target.category);
      $('#budget-month').val(target.month);
      $('#budget-limit').val(target.limitAmount);
      $('#budget-submit-btn').text('Update Budget');
      $('#budget-cancel-edit').show();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    $('#budget-cancel-edit').on('click', function () {
      $('#budget-edit-id').val('');
      $('#budget-form')[0].reset();
      $('#budget-month').val($('#budget-month-filter').val() || currentMonth);
      $('#budget-submit-btn').text('Save Budget');
      $(this).hide();
    });

    $(document).on('click', '[data-delete-budget]', function () {
      const id = $(this).data('delete-budget');
      global.WalletApp.showConfirmModal({
        title: 'Delete Budget',
        message: 'Remove this category budget limit?',
        confirmLabel: 'Delete',
        danger: true,
        onConfirm: function () {
          const data = global.WalletStorage.loadData();
          data.budgets = data.budgets.filter((b) => b.id !== id);
          global.WalletStorage.saveData(data);
          renderBudgets();
          global.WalletApp.showToast('Budget deleted', 'Category limit removed.', 'info');
        },
      });
    });
  });
})(window, jQuery);
