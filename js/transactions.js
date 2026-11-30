/* ==========================================================================
   MY WALLET — Transactions History & Daily Activity Controllers
   ========================================================================== */

(function (global, $) {
  'use strict';

  function buildUnifiedTransactions(data) {
    const list = [];

    (data.incomes || []).forEach((i) => {
      list.push({
        id: i.id,
        store: 'incomes',
        type: 'Income',
        title: i.source || i.category,
        category: i.category,
        date: i.date,
        method: i.paymentMethod || 'Bank Transfer',
        notes: i.description || '',
        amount: Number(i.amount),
        isCredit: true,
        editable: true,
      });
    });

    (data.expenses || []).forEach((e) => {
      list.push({
        id: e.id,
        store: 'expenses',
        type: 'Expense',
        title: e.description || e.category,
        category: e.category,
        date: e.date,
        method: e.paymentMethod || 'Card',
        notes: e.description || '',
        amount: Number(e.amount),
        isCredit: false,
        editable: true,
      });
    });

    (data.udhaarGiven || []).forEach((u) => {
      list.push({
        id: u.id,
        store: 'udhaarGiven',
        type: 'Udhaar Given',
        title: `Lent to ${u.personName}`,
        category: 'Udhaar Given',
        date: u.date,
        method: 'Ledger',
        notes: u.notes || '',
        amount: Number(u.amount),
        isCredit: false,
        editable: false,
      });
    });

    (data.udhaarTaken || []).forEach((u) => {
      list.push({
        id: u.id,
        store: 'udhaarTaken',
        type: 'Udhaar Taken',
        title: `Borrowed from ${u.personName}`,
        category: 'Udhaar Taken',
        date: u.date,
        method: 'Ledger',
        notes: u.notes || '',
        amount: Number(u.amount),
        isCredit: true,
        editable: false,
      });
    });

    (data.repayments || []).forEach((r) => {
      const received = r.direction === 'received';
      list.push({
        id: r.id,
        store: 'repayments',
        type: received ? 'Repayment Received' : 'Repayment Made',
        title: `${received ? 'Received from' : 'Repaid to'} ${r.personName}`,
        category: 'Repayment',
        date: r.date,
        method: 'Ledger',
        notes: r.notes || '',
        amount: Number(r.amount),
        isCredit: received,
        editable: false,
      });
    });

    return list;
  }

  /* ------------------------------------------------------------------------
     Transactions Page (transactions.html)
     ------------------------------------------------------------------------ */
  function renderTransactionsPage() {
    if (!document.getElementById('transactions-page')) return;

    const data = global.WalletStorage.loadData();
    const symbol = data.user.currencySymbol || '₹';
    const all = buildUnifiedTransactions(data);

    const search = ($('#tx-search').val() || '').trim().toLowerCase();
    const dateFilter = $('#tx-date').val();
    const categoryFilter = $('#tx-category').val();
    const typeFilter = $('#tx-type').val();
    const sortBy = $('#tx-sort').val() || 'date-desc';

    let filtered = all.filter((item) => {
      if (search) {
        const hay = `${item.title} ${item.category} ${item.notes} ${item.type} ${item.method}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      if (dateFilter && item.date !== dateFilter) return false;
      if (categoryFilter && categoryFilter !== 'ALL' && item.category !== categoryFilter) return false;
      if (typeFilter && typeFilter !== 'ALL' && item.type !== typeFilter) return false;
      return true;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'date-asc') return (a.date || '').localeCompare(b.date || '');
      if (sortBy === 'amount-desc') return b.amount - a.amount;
      if (sortBy === 'amount-asc') return a.amount - b.amount;
      return (b.date || '').localeCompare(a.date || '');
    });

    $('#tx-total-count').text(`${filtered.length} ${filtered.length === 1 ? 'record' : 'records'}`);

    const $tbody = $('#transactions-tbody');
    const $empty = $('#transactions-empty');
    const $tableWrap = $('#transactions-table-wrap');

    if (!filtered.length) {
      $tableWrap.hide();
      $empty.show();
      return;
    }

    $empty.hide();
    $tableWrap.show();

    $tbody.html(
      filtered
        .map((t) => {
          const typeClass = t.isCredit ? 'status-label--income' : 'status-label--expense';
          return `
        <tr>
          <td>
            <div class="cell-title">${global.WalletApp.escapeHtml(t.title)}</div>
            <div class="cell-meta">${global.WalletApp.escapeHtml(t.notes || t.method)}</div>
          </td>
          <td>${global.WalletApp.escapeHtml(t.category)}</td>
          <td><span class="status-label ${typeClass}">${global.WalletApp.escapeHtml(t.type)}</span></td>
          <td class="num text-secondary">${global.WalletApp.formatDisplayDate(t.date)}</td>
          <td class="amount-col ${t.isCredit ? 'text-income' : 'text-expense'}">
            ${t.isCredit ? '+' : '-'}${global.WalletCalc.formatCurrency(t.amount, symbol)}
          </td>
          <td class="amount-col">
            <div class="row-actions">
              ${
                t.editable
                  ? `<button type="button" class="action-icon-btn" data-edit-tx="${t.store}:${t.id}" aria-label="Edit ${global.WalletApp.escapeHtml(t.title)}">
                      <i data-lucide="pencil"></i>
                    </button>`
                  : ''
              }
              <button type="button" class="action-icon-btn action-icon-btn--danger" data-delete-tx="${t.store}:${t.id}" aria-label="Delete ${global.WalletApp.escapeHtml(t.title)}">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
        })
        .join('')
    );

    global.WalletApp.refreshIcons();
    global.WalletApp.updateSidebarBalance();
  }

  function populateTransactionCategoryFilter() {
    const $select = $('#tx-category');
    if (!$select.length) return;
    const categories = [
      'Salary',
      'Business',
      'Freelancing',
      'Gift',
      'Food',
      'Shopping',
      'Travel',
      'Education',
      'Bills',
      'Health',
      'Entertainment',
      'Udhaar Given',
      'Udhaar Taken',
      'Repayment',
      'Other',
    ];
    categories.forEach((c) => {
      $select.append(`<option value="${c}">${c}</option>`);
    });
  }

  function openEditTransactionModal(store, id) {
    const data = global.WalletStorage.loadData();
    const record = (data[store] || []).find((r) => r.id === id);
    if (!record) return;

    const $modal = $('#edit-tx-modal');
    $('#edit-tx-id').val(id);
    $('#edit-tx-store').val(store);
    $('#edit-tx-amount').val(record.amount);
    $('#edit-tx-date').val(record.date);
    $('#edit-tx-method').val(record.paymentMethod || 'UPI');
    $('#edit-tx-notes').val(record.description || '');

    if (store === 'incomes') {
      $('#edit-tx-source-group').show();
      $('#edit-tx-source').val(record.source || '');
      $('#edit-tx-category').html(
        ['Salary', 'Business', 'Freelancing', 'Gift', 'Other']
          .map((c) => `<option value="${c}" ${c === record.category ? 'selected' : ''}>${c}</option>`)
          .join('')
      );
    } else {
      $('#edit-tx-source-group').hide();
      $('#edit-tx-category').html(
        ['Food', 'Shopping', 'Travel', 'Education', 'Bills', 'Health', 'Entertainment', 'Other']
          .map((c) => `<option value="${c}" ${c === record.category ? 'selected' : ''}>${c}</option>`)
          .join('')
      );
    }

    $modal.addClass('is-open');
    global.WalletApp.refreshIcons();
  }

  /* ------------------------------------------------------------------------
     Daily Activity Page (daily-activity.html)
     ------------------------------------------------------------------------ */
  function renderDailyActivityPage() {
    if (!document.getElementById('daily-activity-page')) return;

    const selectedDate = $('#daily-date-filter').val() || global.WalletStorage.getTodayISO();
    const data = global.WalletStorage.loadData();
    const symbol = data.user.currencySymbol || '₹';
    const daily = global.WalletCalc.calculateDailySummary(data, selectedDate);

    global.WalletApp.animateCurrency('#daily-income-value', daily.incomeTotal, symbol);
    global.WalletApp.animateCurrency('#daily-expense-value', daily.expenseTotal, symbol);
    const $net = $('#daily-net-value');
    global.WalletApp.animateCurrency($net, daily.netActivity, symbol);
    $net.removeClass('text-income text-expense').addClass(daily.netActivity >= 0 ? 'text-income' : 'text-expense');
    $('#daily-selected-label').text(global.WalletApp.formatDisplayDate(selectedDate));

    const combined = [
      ...daily.incomes.map((i) => ({
        title: i.source || i.category,
        type: 'Income',
        category: i.category,
        method: i.paymentMethod,
        amount: i.amount,
        isCredit: true,
      })),
      ...daily.expenses.map((e) => ({
        title: e.description || e.category,
        type: 'Expense',
        category: e.category,
        method: e.paymentMethod,
        amount: e.amount,
        isCredit: false,
      })),
      ...daily.udhaarGiven.map((u) => ({
        title: `Lent to ${u.personName}`,
        type: 'Udhaar Given',
        category: 'Receivable',
        method: 'Ledger',
        amount: u.amount,
        isCredit: false,
      })),
      ...daily.udhaarTaken.map((u) => ({
        title: `Borrowed from ${u.personName}`,
        type: 'Udhaar Taken',
        category: 'Payable',
        method: 'Ledger',
        amount: u.amount,
        isCredit: true,
      })),
      ...daily.repayments.map((r) => ({
        title: `${r.direction === 'received' ? 'Received from' : 'Repaid to'} ${r.personName}`,
        type: r.direction === 'received' ? 'Repayment Received' : 'Repayment Made',
        category: 'Repayment',
        method: 'Ledger',
        amount: r.amount,
        isCredit: r.direction === 'received',
      })),
    ];

    const $tbody = $('#daily-activity-tbody');
    if (!combined.length) {
      $tbody.html(`
        <tr>
          <td colspan="4" class="text-secondary" style="text-align:center;padding:32px">
            No financial activity recorded on ${global.WalletApp.formatDisplayDate(selectedDate)}.
          </td>
        </tr>
      `);
      return;
    }

    $tbody.html(
      combined
        .map(
          (row) => `
      <tr>
        <td>
          <div class="cell-title">${global.WalletApp.escapeHtml(row.title)}</div>
          <div class="cell-meta">${global.WalletApp.escapeHtml(row.method || '')}</div>
        </td>
        <td>${global.WalletApp.escapeHtml(row.category)}</td>
        <td>
          <span class="status-label ${row.isCredit ? 'status-label--income' : 'status-label--expense'}">
            ${global.WalletApp.escapeHtml(row.type)}
          </span>
        </td>
        <td class="amount-col ${row.isCredit ? 'text-income' : 'text-expense'}">
          ${row.isCredit ? '+' : '-'}${global.WalletCalc.formatCurrency(row.amount, symbol)}
        </td>
      </tr>
    `
        )
        .join('')
    );
    global.WalletApp.updateSidebarBalance();
  }

  function initTransactionsAndDailyPages() {
    if (document.getElementById('transactions-page')) {
      populateTransactionCategoryFilter();
      const params = new URLSearchParams(window.location.search);
      if (params.get('q')) {
        $('#tx-search').val(params.get('q'));
      }
      renderTransactionsPage();

      $('#tx-search').on('input', renderTransactionsPage);
      $('#tx-date, #tx-category, #tx-type, #tx-sort').on('change', renderTransactionsPage);
      $('#tx-clear-filters').on('click', function () {
        $('#tx-search').val('');
        $('#tx-date').val('');
        $('#tx-category').val('ALL');
        $('#tx-type').val('ALL');
        $('#tx-sort').val('date-desc');
        renderTransactionsPage();
      });

      $('#tx-export-csv').on('click', function () {
        const data = global.WalletStorage.loadData();
        global.WalletApp.exportTransactionsToCSV(data);
        global.WalletApp.showToast('CSV exported', 'Transactions downloaded as CSV.', 'success');
      });

      $(document)
        .off('click.walletTx')
        .on('click.walletTx', '[data-edit-tx]', function () {
        const [store, id] = String($(this).data('edit-tx')).split(':');
        openEditTransactionModal(store, id);
      });

      $('#edit-tx-close, #edit-tx-cancel').on('click', function () {
        $('#edit-tx-modal').removeClass('is-open');
      });

      $('#edit-tx-form').on('submit', function (e) {
        e.preventDefault();
        const store = $('#edit-tx-store').val();
        const id = $('#edit-tx-id').val();
        const payload = {
          amount: $('#edit-tx-amount').val(),
          category: $('#edit-tx-category').val(),
          date: $('#edit-tx-date').val(),
          paymentMethod: $('#edit-tx-method').val(),
          description: $('#edit-tx-notes').val().trim(),
          source: $('#edit-tx-source').val().trim(),
          requireSource: store === 'incomes',
        };
        const check = global.WalletValidation.validateTransactionInput(payload);
        global.WalletValidation.showFieldErrors(this, check.errors);
        if (!check.valid) return;

        const data = global.WalletStorage.loadData();
        const target = (data[store] || []).find((r) => r.id === id);
        if (target) {
          target.amount = Number(payload.amount);
          target.category = payload.category;
          target.date = payload.date;
          target.paymentMethod = payload.paymentMethod;
          target.description = payload.description;
          if (store === 'incomes') target.source = payload.source;
          global.WalletStorage.saveData(data);
        }
        $('#edit-tx-modal').removeClass('is-open');
        renderTransactionsPage();
        global.WalletApp.showToast('Transaction updated', 'Ledger recalculated successfully.', 'success');
      });

      $(document).on('click.walletTx', '[data-delete-tx]', function () {
        const [store, id] = String($(this).data('delete-tx')).split(':');
        global.WalletApp.showConfirmModal({
          title: 'Delete Transaction',
          message: 'Remove this transaction permanently? All balances will update automatically.',
          confirmLabel: 'Delete',
          danger: true,
          onConfirm: function () {
            const data = global.WalletStorage.loadData();
            data[store] = (data[store] || []).filter((item) => item.id !== id);
            if (store === 'udhaarGiven' || store === 'udhaarTaken') {
              data.repayments = (data.repayments || []).filter((r) => r.udhaarId !== id);
            }
            global.WalletStorage.saveData(data);
            renderTransactionsPage();
            global.WalletApp.showToast('Transaction deleted', 'Ledger updated.', 'info');
          },
        });
      });
    }

    if (document.getElementById('daily-activity-page')) {
      const $dateInput = $('#daily-date-filter');
      if (!$dateInput.val()) {
        $dateInput.val(global.WalletStorage.getTodayISO());
      }
      renderDailyActivityPage();
      $dateInput.on('change', renderDailyActivityPage);
      $('#daily-today-btn').on('click', function () {
        $dateInput.val(global.WalletStorage.getTodayISO());
        renderDailyActivityPage();
      });

      $('#daily-quick-add-btn').on('click', function () {
        $('#daily-activity-date').val($dateInput.val() || global.WalletStorage.getTodayISO());
        $('#daily-quick-modal').addClass('is-open');
        global.WalletApp.refreshIcons();
      });

      $('#daily-modal-close, #daily-modal-cancel').on('click', function () {
        $('#daily-quick-modal').removeClass('is-open');
      });

      $('#daily-quick-form').on('submit', function (e) {
        e.preventDefault();
        const type = $('#daily-activity-type').val();
        const amount = $('#daily-activity-amount').val();
        const category = $('#daily-activity-category').val();
        const date = $('#daily-activity-date').val();
        const desc = $('#daily-activity-desc').val().trim();

        const check = global.WalletValidation.validateTransactionInput({
          amount,
          category,
          date,
          source: desc || category,
          requireSource: type === 'income',
        });
        global.WalletValidation.showFieldErrors(this, check.errors);
        if (!check.valid) return;

        const data = global.WalletStorage.loadData();
        if (type === 'income') {
          data.incomes.unshift({
            id: global.WalletStorage.generateId('inc'),
            amount: Number(amount),
            source: desc || category,
            category: ['Salary', 'Business', 'Freelancing', 'Gift', 'Other'].includes(category) ? category : 'Other',
            date,
            paymentMethod: 'UPI',
            description: desc,
            createdAt: Date.now(),
          });
        } else {
          data.expenses.unshift({
            id: global.WalletStorage.generateId('exp'),
            amount: Number(amount),
            category,
            date,
            paymentMethod: 'UPI',
            description: desc,
            createdAt: Date.now(),
          });
        }
        global.WalletStorage.saveData(data);
        $('#daily-quick-modal').removeClass('is-open');
        this.reset();
        $dateInput.val(date);
        renderDailyActivityPage();
        global.WalletApp.showToast('Activity logged', 'Daily activity updated.', 'success');
      });
    }
  }

  if (global.WalletApp && typeof global.WalletApp.registerPageInit === 'function') {
    global.WalletApp.registerPageInit(initTransactionsAndDailyPages);
  } else {
    $(initTransactionsAndDailyPages);
  }
})(window, jQuery);
