/* ==========================================================================
   MY WALLET — Income Management (add-income.html)
   ========================================================================== */

(function (global, $) {
  'use strict';

  function renderIncomePage() {
    if (!document.getElementById('income-page')) return;

    const data = global.WalletStorage.loadData();
    const symbol = data.user.currencySymbol || '₹';
    const summary = global.WalletCalc.calculateFinancialSummary(data);
    const thisMonth = global.WalletStorage.getTodayISO().slice(0, 7);
    const monthTotal = (data.incomes || [])
      .filter((i) => i.date && i.date.startsWith(thisMonth))
      .reduce((s, i) => s + Number(i.amount), 0);

    global.WalletApp.animateCurrency('#income-total-metric', summary.totalIncome, symbol);
    global.WalletApp.animateCurrency('#income-month-metric', monthTotal, symbol);
    global.WalletApp.animateValue('#income-count-metric', (data.incomes || []).length, {
      formatter: (val) => `${Math.round(val)}`,
    });

    const sorted = [...(data.incomes || [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const $tbody = $('#income-list-tbody');

    if (!sorted.length) {
      $tbody.html(`
        <tr>
          <td colspan="6" class="text-secondary" style="text-align:center;padding:32px">
            No income entries yet. Use the form to record your first income.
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
          <div class="cell-title">${global.WalletApp.escapeHtml(item.source)}</div>
          <div class="cell-meta">${global.WalletApp.escapeHtml(item.description || 'No notes')}</div>
        </td>
        <td>${global.WalletApp.escapeHtml(item.category)}</td>
        <td>${global.WalletApp.escapeHtml(item.paymentMethod)}</td>
        <td class="num text-secondary">${global.WalletApp.formatDisplayDate(item.date)}</td>
        <td class="amount-col text-income">+${global.WalletCalc.formatCurrency(item.amount, symbol)}</td>
        <td class="amount-col">
          <div class="row-actions">
            <button type="button" class="action-icon-btn" data-edit-income="${item.id}" aria-label="Edit income ${global.WalletApp.escapeHtml(item.source)}">
              <i data-lucide="pencil"></i>
            </button>
            <button type="button" class="action-icon-btn action-icon-btn--danger" data-delete-income="${item.id}" aria-label="Delete income ${global.WalletApp.escapeHtml(item.source)}">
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

  function resetIncomeForm() {
    const form = document.getElementById('add-income-form');
    if (form) {
      form.reset();
      global.WalletValidation.showFieldErrors(form, {});
    }
    $('#income-edit-id').val('');
    $('#income-date').val(global.WalletStorage.getTodayISO());
    $('#income-form-title').text('Add Income');
    $('#income-submit-label').text('Save Income');
    $('#income-cancel-edit').hide();
  }

  function initIncomePage() {
    if (!document.getElementById('income-page')) return;

    const $form = $('#add-income-form');
    const dateInput = document.getElementById('income-date');
    if (dateInput && !dateInput.value) {
      dateInput.value = global.WalletStorage.getTodayISO();
    }

    renderIncomePage();

    $form.on('submit', function (e) {
      e.preventDefault();
      const editId = $('#income-edit-id').val().trim();
      const payload = {
        amount: $('#income-amount').val(),
        source: $('#income-source').val().trim(),
        category: $('#income-category').val(),
        date: $('#income-date').val(),
        paymentMethod: $('#income-method').val(),
        description: $('#income-description').val().trim(),
        requireSource: true,
      };

      const check = global.WalletValidation.validateTransactionInput(payload);
      global.WalletValidation.showFieldErrors(this, check.errors);
      if (!check.valid) return;

      const data = global.WalletStorage.loadData();
      if (editId) {
        const idx = data.incomes.findIndex((i) => i.id === editId);
        if (idx !== -1) {
          data.incomes[idx] = {
            ...data.incomes[idx],
            amount: Number(payload.amount),
            source: payload.source,
            category: payload.category,
            date: payload.date,
            paymentMethod: payload.paymentMethod,
            description: payload.description,
          };
        }
      } else {
        data.incomes.unshift({
          id: global.WalletStorage.generateId('inc'),
          amount: Number(payload.amount),
          source: payload.source,
          category: payload.category,
          date: payload.date,
          paymentMethod: payload.paymentMethod,
          description: payload.description,
          createdAt: Date.now(),
        });
      }
      global.WalletStorage.saveData(data);

      resetIncomeForm();
      renderIncomePage();
      global.WalletApp.showToast(
        editId ? 'Income updated' : 'Income saved',
        `${global.WalletCalc.formatCurrency(payload.amount, data.user.currencySymbol)} ${editId ? 'updated for' : 'added from'} ${payload.source}.`,
        'success'
      );
    });

    $(document)
      .off('click.walletIncome')
      .on('click.walletIncome', '[data-edit-income]', function () {
      const id = $(this).data('edit-income');
      const data = global.WalletStorage.loadData();
      const record = (data.incomes || []).find((i) => i.id === id);
      if (!record) return;

      const form = document.getElementById('add-income-form');
      if (form) global.WalletValidation.showFieldErrors(form, {});

      $('#income-edit-id').val(record.id);
      $('#income-amount').val(record.amount);
      $('#income-source').val(record.source || '');
      $('#income-category').val(record.category || 'Salary');
      $('#income-date').val(record.date || global.WalletStorage.getTodayISO());
      $('#income-method').val(record.paymentMethod || 'Bank Transfer');
      $('#income-description').val(record.description || '');
      $('#income-form-title').text('Edit Income');
      $('#income-submit-label').text('Update Income');
      $('#income-cancel-edit').show();
      $('#income-amount').trigger('focus');
    });

    $('#income-cancel-edit').on('click', function () {
      resetIncomeForm();
    });

    $(document).on('click.walletIncome', '[data-delete-income]', function () {
      const id = $(this).data('delete-income');
      global.WalletApp.showConfirmModal({
        title: 'Delete Income Entry',
        message: 'Are you sure you want to remove this income record? Your available balance will recalculate automatically.',
        confirmLabel: 'Delete Entry',
        danger: true,
        onConfirm: function () {
          const data = global.WalletStorage.loadData();
          data.incomes = data.incomes.filter((i) => i.id !== id);
          global.WalletStorage.saveData(data);
          if ($('#income-edit-id').val() === id) {
            resetIncomeForm();
          }
          renderIncomePage();
          global.WalletApp.showToast('Income deleted', 'Available balance updated.', 'info');
        },
      });
    });
  }

  if (global.WalletApp && typeof global.WalletApp.registerPageInit === 'function') {
    global.WalletApp.registerPageInit(initIncomePage);
  } else {
    $(initIncomePage);
  }
})(window, jQuery);
