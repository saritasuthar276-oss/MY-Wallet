/* ==========================================================================
   MY WALLET — Savings Goals Controller (savings.html)
   ========================================================================== */

(function (global, $) {
  'use strict';

  function renderSavingsPage() {
    if (!document.getElementById('savings-page')) return;

    const data = global.WalletStorage.loadData();
    const symbol = data.user.currencySymbol || '₹';
    const goals = data.savingsGoals || [];

    const totalSaved = goals.reduce((s, g) => s + Number(g.savedAmount || 0), 0);
    const totalTarget = goals.reduce((s, g) => s + Number(g.targetAmount || 0), 0);
    const completed = goals.filter((g) => Number(g.savedAmount) >= Number(g.targetAmount) && Number(g.targetAmount) > 0).length;

    global.WalletApp.animateCurrency('#savings-total-saved', totalSaved, symbol);
    global.WalletApp.animateCurrency('#savings-total-target', totalTarget, symbol);
    global.WalletApp.animateValue('#savings-completed-count', completed, {
      formatter: (val) => `${Math.round(val)} / ${goals.length}`,
    });

    const $grid = $('#savings-goals-grid');
    if (!goals.length) {
      $grid.html(`
        <div class="empty-state" style="grid-column:1 / -1">
          <div class="empty-state-icon"><i data-lucide="target"></i></div>
          <div class="empty-state-title">No savings goals yet</div>
          <div class="empty-state-desc">Create goals for a New Laptop, Emergency Fund, or Travel Fund to track milestones without distorting expense reports.</div>
        </div>
      `);
      global.WalletApp.refreshIcons();
      return;
    }

    $grid.html(
      goals
        .map((g) => {
          const p = global.WalletCalc.calculateSavingsProgress(g);
          return `
        <article class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${global.WalletApp.escapeHtml(g.name)}</h3>
              <div class="card-subtitle">${global.WalletApp.escapeHtml(g.notes || 'Dedicated goal reserve')}</div>
            </div>
            <span class="status-label ${p.isCompleted ? 'status-label--settled' : 'status-label--pending'}">
              ${p.isCompleted ? 'Goal Reached' : `${p.pct}% Funded`}
            </span>
          </div>
          <div>
            <div class="progress-head" style="margin-bottom:8px">
              <span class="progress-numbers text-gold">${global.WalletCalc.formatCurrency(p.saved, symbol)} saved</span>
              <span class="progress-numbers">Target ${global.WalletCalc.formatCurrency(p.target, symbol)}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${p.isCompleted ? 'progress-fill--ok' : ''}" style="width:${p.pct}%"></div>
            </div>
            <div class="progress-foot" style="margin-top:8px">
              <span>${global.WalletCalc.formatCurrency(p.remaining, symbol)} remaining</span>
              <span>Target ${global.WalletApp.formatDisplayDate(g.targetDate)}</span>
            </div>
          </div>
          <div class="row-actions" style="justify-content:flex-end;margin-top:auto">
            <button type="button" class="btn btn-gold btn-sm" data-add-money="${g.id}">Add Money</button>
            <button type="button" class="btn btn-secondary btn-sm" data-edit-goal="${g.id}">Edit</button>
            <button type="button" class="btn btn-danger btn-sm" data-delete-goal="${g.id}">Delete</button>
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
    if (!document.getElementById('savings-page')) return;

    renderSavingsPage();

    $('#savings-goal-form').on('submit', function (e) {
      e.preventDefault();
      const editId = $('#goal-edit-id').val();
      const name = $('#goal-name').val().trim();
      const targetAmount = $('#goal-target').val();
      const savedAmount = $('#goal-saved').val() || 0;
      const targetDate = $('#goal-date').val();
      const notes = $('#goal-notes').val().trim();

      const errors = {};
      if (!name) errors.goalName = 'Enter a goal name.';
      if (!global.WalletValidation.isPositiveAmount(targetAmount)) {
        errors.goalTarget = 'Enter a target amount greater than 0.';
      }
      if (!global.WalletValidation.isNonNegativeAmount(savedAmount)) {
        errors.goalSaved = 'Saved amount cannot be negative.';
      }
      if (!global.WalletValidation.isValidDate(targetDate)) {
        errors.goalDate = 'Select a target date.';
      }
      global.WalletValidation.showFieldErrors(this, errors);
      if (Object.keys(errors).length) return;

      const data = global.WalletStorage.loadData();
      if (editId) {
        const g = data.savingsGoals.find((item) => item.id === editId);
        if (g) {
          g.name = name;
          g.targetAmount = Number(targetAmount);
          g.savedAmount = Number(savedAmount);
          g.targetDate = targetDate;
          g.notes = notes;
        }
      } else {
        data.savingsGoals.unshift({
          id: global.WalletStorage.generateId('sav'),
          name,
          targetAmount: Number(targetAmount),
          savedAmount: Number(savedAmount),
          targetDate,
          notes,
          createdAt: Date.now(),
        });
      }
      global.WalletStorage.saveData(data);

      this.reset();
      $('#goal-edit-id').val('');
      $('#goal-submit-btn').text('Create Goal');
      $('#goal-cancel-edit').hide();
      renderSavingsPage();
      global.WalletApp.showToast('Savings goal saved', `${name} updated without affecting expense totals.`, 'success');
    });

    $(document).on('click', '[data-edit-goal]', function () {
      const id = $(this).data('edit-goal');
      const data = global.WalletStorage.loadData();
      const g = data.savingsGoals.find((item) => item.id === id);
      if (!g) return;

      $('#goal-edit-id').val(g.id);
      $('#goal-name').val(g.name);
      $('#goal-target').val(g.targetAmount);
      $('#goal-saved').val(g.savedAmount);
      $('#goal-date').val(g.targetDate);
      $('#goal-notes').val(g.notes || '');
      $('#goal-submit-btn').text('Update Goal');
      $('#goal-cancel-edit').show();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    $('#goal-cancel-edit').on('click', function () {
      $('#goal-edit-id').val('');
      $('#savings-goal-form')[0].reset();
      $('#goal-submit-btn').text('Create Goal');
      $(this).hide();
    });

    $(document).on('click', '[data-add-money]', function () {
      const id = $(this).data('add-money');
      const data = global.WalletStorage.loadData();
      const g = data.savingsGoals.find((item) => item.id === id);
      if (!g) return;

      $('#fund-goal-id').val(g.id);
      $('#fund-goal-title').text(`Allocate funds to ${g.name}`);
      $('#fund-amount').val('');
      $('#fund-goal-modal').addClass('is-open');
    });

    $('#fund-modal-close, #fund-modal-cancel').on('click', function () {
      $('#fund-goal-modal').removeClass('is-open');
    });

    $('#fund-goal-form').on('submit', function (e) {
      e.preventDefault();
      const id = $('#fund-goal-id').val();
      const amount = $('#fund-amount').val();
      const errors = {};
      if (!global.WalletValidation.isPositiveAmount(amount)) {
        errors.fundAmount = 'Enter an allocation amount greater than 0.';
      }
      global.WalletValidation.showFieldErrors(this, errors);
      if (Object.keys(errors).length) return;

      const data = global.WalletStorage.loadData();
      const g = data.savingsGoals.find((item) => item.id === id);
      if (g) {
        g.savedAmount = Number(g.savedAmount || 0) + Number(amount);
        global.WalletStorage.saveData(data);
      }
      $('#fund-goal-modal').removeClass('is-open');
      renderSavingsPage();
      global.WalletApp.showToast(
        'Funds allocated',
        `${global.WalletCalc.formatCurrency(amount, data.user.currencySymbol)} added to ${g ? g.name : 'goal'}.`,
        'success'
      );
    });

    $(document).on('click', '[data-delete-goal]', function () {
      const id = $(this).data('delete-goal');
      global.WalletApp.showConfirmModal({
        title: 'Delete Savings Goal',
        message: 'Remove this savings goal permanently?',
        confirmLabel: 'Delete',
        danger: true,
        onConfirm: function () {
          const data = global.WalletStorage.loadData();
          data.savingsGoals = data.savingsGoals.filter((g) => g.id !== id);
          global.WalletStorage.saveData(data);
          renderSavingsPage();
          global.WalletApp.showToast('Goal deleted', 'Savings goals updated.', 'info');
        },
      });
    });
  });
})(window, jQuery);
