/* ==========================================================================
   MY WALLET — Expense Management (add-expense.html)
   ========================================================================== */

(function (global, $) {
  'use strict';

  function renderExpensePage() {
    if (!document.getElementById('expense-page')) return;

    const data = global.WalletStorage.loadData();
    const symbol = data.user.currencySymbol || '₹';
    const summary = global.WalletCalc.calculateFinancialSummary(data);
    const thisMonth = global.WalletStorage.getTodayISO().slice(0, 7);
    const monthTotal = (data.expenses || [])
      .filter((e) => e.date && e.date.startsWith(thisMonth))
      .reduce((s, e) => s + Number(e.amount), 0);

    global.WalletApp.animateCurrency('#expense-total-metric', summary.totalExpenses, symbol);
    global.WalletApp.animateCurrency('#expense-month-metric', monthTotal, symbol);
    global.WalletApp.animateValue('#expense-count-metric', (data.expenses || []).length, {
      formatter: (val) => `${Math.round(val)}`,
    });

    const sorted = [...(data.expenses || [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const $tbody = $('#expense-list-tbody');

    if (!sorted.length) {
      $tbody.html(`
        <tr>
          <td colspan="5" class="text-secondary" style="text-align:center;padding:32px">
            No expenses recorded yet. Log an expense using the form.
          </td>
        </tr>
      `);
      return;
    }

    $tbody.html(
      sorted
        .map(
          (item) => `
      <tr>
        <td>
          <div class="cell-title">${global.WalletApp.escapeHtml(item.category)}</div>
          <div class="cell-meta">${global.WalletApp.escapeHtml(item.description || 'Personal expense')}</div>
        </td>
        <td>${global.WalletApp.escapeHtml(item.paymentMethod)}</td>
        <td class="num text-secondary">${global.WalletApp.formatDisplayDate(item.date)}</td>
        <td class="amount-col text-expense">-${global.WalletCalc.formatCurrency(item.amount, symbol)}</td>
        <td class="amount-col">
          <div class="row-actions">
            <button type="button" class="action-icon-btn" data-edit-expense="${item.id}" aria-label="Edit expense ${global.WalletApp.escapeHtml(item.category)}">
              <i data-lucide="pencil"></i>
            </button>
            <button type="button" class="action-icon-btn action-icon-btn--danger" data-delete-expense="${item.id}" aria-label="Delete expense ${global.WalletApp.escapeHtml(item.category)}">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </td>
      </tr>
    `
        )
        .join('')
    );
    global.WalletApp.refreshIcons();
    global.WalletApp.updateSidebarBalance();
  }

  function resetExpenseForm() {
    const form = document.getElementById('add-expense-form');
    if (form) {
      form.reset();
      global.WalletValidation.showFieldErrors(form, {});
    }
    $('#expense-edit-id').val('');
    $('#expense-date').val(global.WalletStorage.getTodayISO());
    $('#expense-form-title').text('Add Expense');
    $('#expense-submit-label').text('Save Expense');
    $('#expense-cancel-edit').hide();
  }

  function initExpensePage() {
    if (!document.getElementById('expense-page')) return;

    const $form = $('#add-expense-form');
    const dateInput = document.getElementById('expense-date');
    if (dateInput && !dateInput.value) {
      dateInput.value = global.WalletStorage.getTodayISO();
    }

    renderExpensePage();

    $form.on('submit', function (e) {
      e.preventDefault();
      const editId = $('#expense-edit-id').val().trim();
      const payload = {
        amount: $('#expense-amount').val(),
        category: $('#expense-category').val(),
        date: $('#expense-date').val(),
        paymentMethod: $('#expense-method').val(),
        description: $('#expense-description').val().trim(),
      };

      const check = global.WalletValidation.validateTransactionInput(payload);
      global.WalletValidation.showFieldErrors(this, check.errors);
      if (!check.valid) return;

      const data = global.WalletStorage.loadData();
      if (editId) {
        const idx = data.expenses.findIndex((ex) => ex.id === editId);
        if (idx !== -1) {
          data.expenses[idx] = {
            ...data.expenses[idx],
            amount: Number(payload.amount),
            category: payload.category,
            date: payload.date,
            paymentMethod: payload.paymentMethod,
            description: payload.description,
          };
        }
      } else {
        data.expenses.unshift({
          id: global.WalletStorage.generateId('exp'),
          amount: Number(payload.amount),
          category: payload.category,
          date: payload.date,
          paymentMethod: payload.paymentMethod,
          description: payload.description,
          createdAt: Date.now(),
        });
      }
      global.WalletStorage.saveData(data);

      resetExpenseForm();
      renderExpensePage();
      global.WalletApp.showToast(
        editId ? 'Expense updated' : 'Expense recorded',
        `${global.WalletCalc.formatCurrency(payload.amount, data.user.currencySymbol)} ${editId ? 'updated in' : 'logged under'} ${payload.category}.`,
        'success'
      );
    });

    $(document)
      .off('click.walletExpenses')
      .on('click.walletExpenses', '[data-edit-expense]', function () {
      const id = $(this).data('edit-expense');
      const data = global.WalletStorage.loadData();
      const record = (data.expenses || []).find((ex) => ex.id === id);
      if (!record) return;

      const form = document.getElementById('add-expense-form');
      if (form) global.WalletValidation.showFieldErrors(form, {});

      $('#expense-edit-id').val(record.id);
      $('#expense-amount').val(record.amount);
      $('#expense-category').val(record.category || 'Food');
      $('#expense-date').val(record.date || global.WalletStorage.getTodayISO());
      $('#expense-method').val(record.paymentMethod || 'UPI');
      $('#expense-description').val(record.description || '');
      $('#expense-form-title').text('Edit Expense');
      $('#expense-submit-label').text('Update Expense');
      $('#expense-cancel-edit').show();
      $('#expense-amount').trigger('focus');
    });

    $('#expense-cancel-edit').on('click', function () {
      resetExpenseForm();
    });

    $(document).on('click.walletExpenses', '[data-delete-expense]', function () {
      const id = $(this).data('delete-expense');
      global.WalletApp.showConfirmModal({
        title: 'Delete Expense Entry',
        message: 'Are you sure you want to remove this expense? Your balance will recalculate automatically.',
        confirmLabel: 'Delete Entry',
        danger: true,
        onConfirm: function () {
          const data = global.WalletStorage.loadData();
          data.expenses = data.expenses.filter((e) => e.id !== id);
          global.WalletStorage.saveData(data);
          if ($('#expense-edit-id').val() === id) {
            resetExpenseForm();
          }
          renderExpensePage();
          global.WalletApp.showToast('Expense deleted', 'Available balance updated.', 'info');
        },
      });
    });
  }

  if (global.WalletApp && typeof global.WalletApp.registerPageInit === 'function') {
    global.WalletApp.registerPageInit(initExpensePage);
  } else {
    $(initExpensePage);
  }
})(window, jQuery);
