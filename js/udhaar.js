/* ==========================================================================
   MY WALLET — Udhaar Given, Udhaar Taken & Udhaar Manager Controllers
   ========================================================================== */

(function (global, $) {
  'use strict';

  function statusClass(status, isOverdue) {
    if (isOverdue) return 'status-label--overdue';
    if (status === 'Settled') return 'status-label--settled';
    if (status === 'Partial') return 'status-label--partial';
    return 'status-label--pending';
  }

  function isRecordOverdue(item, today) {
    return Boolean(item.stats && item.stats.remaining > 0 && item.dueDate && item.dueDate < today);
  }

  function renderStatusText(item, today) {
    return isRecordOverdue(item, today) ? `${item.stats.status} (Overdue)` : item.stats.status;
  }

  /* ------------------------------------------------------------------------
     Udhaar Given Page (udhaar-given.html)
     ------------------------------------------------------------------------ */
  function renderUdhaarGiven() {
    if (!document.getElementById('udhaar-given-page')) return;

    const data = global.WalletStorage.loadData();
    const symbol = data.user.currencySymbol || '₹';
    const records = data.udhaarGiven || [];

    let totalLent = 0;
    let totalRepaid = 0;
    let totalPending = 0;

    const enriched = records.map((r) => {
      const stats = global.WalletCalc.calculateUdhaarRecordStats(r, data.repayments);
      totalLent += stats.principal;
      totalRepaid += stats.repaid;
      totalPending += stats.remaining;
      return { ...r, stats };
    });

    global.WalletApp.animateCurrency('#ug-total-lent', totalLent, symbol);
    global.WalletApp.animateCurrency('#ug-total-pending', totalPending, symbol);
    global.WalletApp.animateCurrency('#ug-total-repaid', totalRepaid, symbol);

    const today = global.WalletStorage.getTodayISO();
    const $tbody = $('#udhaar-given-tbody');
    if (!enriched.length) {
      $tbody.html(`
        <tr>
          <td colspan="7" class="text-secondary" style="text-align:center;padding:32px">
            No Udhaar Given entries yet. Record money lent using the form.
          </td>
        </tr>
      `);
      return;
    }

    $tbody.html(
      enriched
        .map((item) => {
          const overdue = isRecordOverdue(item, today);
          return `
      <tr>
        <td>
          <div class="cell-title">${global.WalletApp.escapeHtml(item.personName)}</div>
          <div class="cell-meta">${global.WalletApp.escapeHtml(item.phone || 'No phone')} · ${global.WalletApp.escapeHtml(item.notes || 'Personal lending')}</div>
        </td>
        <td class="num text-secondary">${global.WalletApp.formatDisplayDate(item.date)}</td>
        <td class="num ${overdue ? 'text-expense' : 'text-secondary'}">${global.WalletApp.formatDisplayDate(item.dueDate)}</td>
        <td class="amount-col">${global.WalletCalc.formatCurrency(item.stats.principal, symbol)}</td>
        <td class="amount-col text-gold">${global.WalletCalc.formatCurrency(item.stats.remaining, symbol)}</td>
        <td><span class="status-label ${statusClass(item.stats.status, overdue)}">${renderStatusText(item, today)}</span></td>
        <td class="amount-col">
          <div class="row-actions">
            <a href="udhaar-manager.html" class="action-icon-btn" aria-label="Manage repayment for ${global.WalletApp.escapeHtml(item.personName)}">
              <i data-lucide="arrow-up-right"></i>
            </a>
            <button type="button" class="action-icon-btn action-icon-btn--danger" data-delete-ug="${item.id}" aria-label="Delete lending record for ${global.WalletApp.escapeHtml(item.personName)}">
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

  /* ------------------------------------------------------------------------
     Udhaar Taken Page (udhaar-taken.html)
     ------------------------------------------------------------------------ */
  function renderUdhaarTaken() {
    if (!document.getElementById('udhaar-taken-page')) return;

    const data = global.WalletStorage.loadData();
    const symbol = data.user.currencySymbol || '₹';
    const records = data.udhaarTaken || [];

    let totalBorrowed = 0;
    let totalRepaid = 0;
    let totalPayable = 0;

    const enriched = records.map((r) => {
      const stats = global.WalletCalc.calculateUdhaarRecordStats(r, data.repayments);
      totalBorrowed += stats.principal;
      totalRepaid += stats.repaid;
      totalPayable += stats.remaining;
      return { ...r, stats };
    });

    global.WalletApp.animateCurrency('#ut-total-borrowed', totalBorrowed, symbol);
    global.WalletApp.animateCurrency('#ut-total-pending', totalPayable, symbol);
    global.WalletApp.animateCurrency('#ut-total-repaid', totalRepaid, symbol);

    const today = global.WalletStorage.getTodayISO();
    const $tbody = $('#udhaar-taken-tbody');
    if (!enriched.length) {
      $tbody.html(`
        <tr>
          <td colspan="7" class="text-secondary" style="text-align:center;padding:32px">
            No Udhaar Taken entries yet. Record borrowed funds using the form.
          </td>
        </tr>
      `);
      return;
    }

    $tbody.html(
      enriched
        .map((item) => {
          const overdue = isRecordOverdue(item, today);
          return `
      <tr>
        <td>
          <div class="cell-title">${global.WalletApp.escapeHtml(item.personName)}</div>
          <div class="cell-meta">${global.WalletApp.escapeHtml(item.notes || 'Borrowed obligation')}</div>
        </td>
        <td class="num text-secondary">${global.WalletApp.formatDisplayDate(item.date)}</td>
        <td class="num ${overdue ? 'text-expense' : 'text-secondary'}">${global.WalletApp.formatDisplayDate(item.dueDate)}</td>
        <td class="amount-col">${global.WalletCalc.formatCurrency(item.stats.principal, symbol)}</td>
        <td class="amount-col text-expense">${global.WalletCalc.formatCurrency(item.stats.remaining, symbol)}</td>
        <td><span class="status-label ${statusClass(item.stats.status, overdue)}">${renderStatusText(item, today)}</span></td>
        <td class="amount-col">
          <div class="row-actions">
            <a href="udhaar-manager.html" class="action-icon-btn" aria-label="Manage repayment for ${global.WalletApp.escapeHtml(item.personName)}">
              <i data-lucide="arrow-up-right"></i>
            </a>
            <button type="button" class="action-icon-btn action-icon-btn--danger" data-delete-ut="${item.id}" aria-label="Delete borrowing record for ${global.WalletApp.escapeHtml(item.personName)}">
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

  /* ------------------------------------------------------------------------
     Udhaar Manager Page (udhaar-manager.html)
     ------------------------------------------------------------------------ */
  function renderUdhaarManager() {
    if (!document.getElementById('udhaar-manager-page')) return;

    const data = global.WalletStorage.loadData();
    const symbol = data.user.currencySymbol || '₹';
    const summary = global.WalletCalc.calculateFinancialSummary(data);

    const givenRecords = (data.udhaarGiven || []).map((r) => ({
      ...r,
      direction: 'received',
      kindLabel: 'Receivable (Given)',
      stats: global.WalletCalc.calculateUdhaarRecordStats(r, data.repayments),
    }));

    const takenRecords = (data.udhaarTaken || []).map((r) => ({
      ...r,
      direction: 'made',
      kindLabel: 'Payable (Taken)',
      stats: global.WalletCalc.calculateUdhaarRecordStats(r, data.repayments),
    }));

    const allRecords = [...givenRecords, ...takenRecords];
    const pendingCount = allRecords.filter((r) => r.stats.remaining > 0).length;

    global.WalletApp.animateCurrency('#um-total-receivable', summary.totalReceivable, symbol);
    global.WalletApp.animateCurrency('#um-total-payable', summary.totalPayable, symbol);
    global.WalletApp.animateValue('#um-pending-count', pendingCount, {
      formatter: (val) => `${Math.round(val)} active`,
    });

    const search = ($('#um-search').val() || '').trim().toLowerCase();
    const typeFilter = $('#um-type-filter').val() || 'ALL';
    const statusFilter = $('#um-status-filter').val() || 'ALL';

    const filtered = allRecords.filter((r) => {
      if (search && !`${r.personName} ${r.notes || ''}`.toLowerCase().includes(search)) return false;
      if (typeFilter !== 'ALL' && r.direction !== typeFilter) return false;
      if (statusFilter !== 'ALL' && r.stats.status !== statusFilter) return false;
      return true;
    });

    const today = global.WalletStorage.getTodayISO();
    const $tbody = $('#um-records-tbody');
    if (!filtered.length) {
      $tbody.html(`
        <tr>
          <td colspan="6" class="text-secondary" style="text-align:center;padding:32px">
            No Udhaar records match your current filters.
          </td>
        </tr>
      `);
    } else {
      $tbody.html(
        filtered
          .map((item) => {
            const isReceivable = item.direction === 'received';
            const overdue = isRecordOverdue(item, today);
            return `
          <tr>
            <td>
              <div class="cell-title">${global.WalletApp.escapeHtml(item.personName)}</div>
              <div class="cell-meta">${global.WalletApp.escapeHtml(item.kindLabel)} · Due ${global.WalletApp.formatDisplayDate(item.dueDate)}</div>
            </td>
            <td class="amount-col">${global.WalletCalc.formatCurrency(item.stats.principal, symbol)}</td>
            <td class="amount-col text-secondary">${global.WalletCalc.formatCurrency(item.stats.repaid, symbol)}</td>
            <td class="amount-col ${isReceivable ? 'text-income' : 'text-expense'}">
              ${global.WalletCalc.formatCurrency(item.stats.remaining, symbol)}
            </td>
            <td><span class="status-label ${statusClass(item.stats.status, overdue)}">${renderStatusText(item, today)}</span></td>
            <td class="amount-col">
              <div class="row-actions">
                ${
                  item.stats.remaining > 0
                    ? `<button type="button" class="btn btn-secondary btn-sm" data-partial-repay="${item.direction}:${item.id}">Partial</button>
                       <button type="button" class="btn btn-gold btn-sm" data-full-repay="${item.direction}:${item.id}">Full Settle</button>`
                    : `<span class="text-muted" style="font-size:0.8125rem">Completed</span>`
                }
              </div>
            </td>
          </tr>
        `;
          })
          .join('')
      );
    }

    // Repayment History Table
    const repayments = [...(data.repayments || [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const $historyBody = $('#um-history-tbody');
    if (!repayments.length) {
      $historyBody.html(`
        <tr>
          <td colspan="4" class="text-secondary" style="text-align:center;padding:28px">
            No repayments recorded yet.
          </td>
        </tr>
      `);
    } else {
      $historyBody.html(
        repayments
          .map(
            (rep) => `
        <tr>
          <td>
            <div class="cell-title">${global.WalletApp.escapeHtml(rep.personName)}</div>
            <div class="cell-meta">${global.WalletApp.escapeHtml(rep.notes || 'Repayment entry')}</div>
          </td>
          <td>
            <span class="status-label ${rep.direction === 'received' ? 'status-label--income' : 'status-label--expense'}">
              ${rep.direction === 'received' ? 'Repayment Received' : 'Repayment Made'}
            </span>
          </td>
          <td class="num text-secondary">${global.WalletApp.formatDisplayDate(rep.date)}</td>
          <td class="amount-col ${rep.direction === 'received' ? 'text-income' : 'text-expense'}">
            ${rep.direction === 'received' ? '+' : '-'}${global.WalletCalc.formatCurrency(rep.amount, symbol)}
          </td>
        </tr>
      `
          )
          .join('')
      );
    }

    global.WalletApp.refreshIcons();
    global.WalletApp.updateSidebarBalance();
  }

  function recordRepayment(direction, udhaarId, amount, date, notes) {
    const data = global.WalletStorage.loadData();
    const list = direction === 'received' ? data.udhaarGiven : data.udhaarTaken;
    const record = (list || []).find((r) => r.id === udhaarId);
    if (!record) return false;

    const stats = global.WalletCalc.calculateUdhaarRecordStats(record, data.repayments);
    const payAmt = Math.min(Number(amount), stats.remaining);
    if (payAmt <= 0) return false;

    data.repayments.unshift({
      id: global.WalletStorage.generateId('rep'),
      udhaarId: record.id,
      direction,
      personName: record.personName,
      amount: payAmt,
      date: date || global.WalletStorage.getTodayISO(),
      notes: notes || (payAmt >= stats.remaining ? 'Full settlement' : 'Partial repayment'),
      createdAt: Date.now(),
    });
    global.WalletStorage.saveData(data);
    return true;
  }

  function initUdhaarPages() {
    // Udhaar Given page
    if (document.getElementById('udhaar-given-page')) {
      $('#ug-date').val(global.WalletStorage.getTodayISO());
      renderUdhaarGiven();

      $('#udhaar-given-form').on('submit', function (e) {
        e.preventDefault();
        const payload = {
          personName: $('#ug-person').val().trim(),
          phone: $('#ug-phone').val().trim(),
          amount: $('#ug-amount').val(),
          date: $('#ug-date').val(),
          dueDate: $('#ug-due-date').val(),
          notes: $('#ug-notes').val().trim(),
        };
        const check = global.WalletValidation.validateUdhaarInput(payload);
        global.WalletValidation.showFieldErrors(this, check.errors);
        if (!check.valid) return;

        const data = global.WalletStorage.loadData();
        data.udhaarGiven.unshift({
          id: global.WalletStorage.generateId('ug'),
          personName: payload.personName,
          phone: payload.phone,
          amount: Number(payload.amount),
          date: payload.date,
          dueDate: payload.dueDate,
          notes: payload.notes,
          createdAt: Date.now(),
        });
        global.WalletStorage.saveData(data);
        this.reset();
        $('#ug-date').val(global.WalletStorage.getTodayISO());
        renderUdhaarGiven();
        global.WalletApp.showToast('Udhaar Given recorded', `Lent to ${payload.personName}. Receivable increased.`, 'success');
      });

      $(document)
        .off('click.walletUdhaarGiven')
        .on('click.walletUdhaarGiven', '[data-delete-ug]', function () {
        const id = $(this).data('delete-ug');
        global.WalletApp.showConfirmModal({
          title: 'Delete Udhaar Given',
          message: 'Delete this lending record and its associated repayments?',
          confirmLabel: 'Delete',
          danger: true,
          onConfirm: function () {
            const data = global.WalletStorage.loadData();
            data.udhaarGiven = data.udhaarGiven.filter((u) => u.id !== id);
            data.repayments = data.repayments.filter((r) => r.udhaarId !== id);
            global.WalletStorage.saveData(data);
            renderUdhaarGiven();
            global.WalletApp.showToast('Record removed', 'Receivable updated.', 'info');
          },
        });
      });
    }

    // Udhaar Taken page
    if (document.getElementById('udhaar-taken-page')) {
      $('#ut-date').val(global.WalletStorage.getTodayISO());
      renderUdhaarTaken();

      $('#udhaar-taken-form').on('submit', function (e) {
        e.preventDefault();
        const payload = {
          personName: $('#ut-person').val().trim(),
          phone: $('#ut-phone').val().trim(),
          amount: $('#ut-amount').val(),
          date: $('#ut-date').val(),
          dueDate: $('#ut-due-date').val(),
          notes: $('#ut-notes').val().trim(),
        };
        const check = global.WalletValidation.validateUdhaarInput(payload);
        global.WalletValidation.showFieldErrors(this, check.errors);
        if (!check.valid) return;

        const data = global.WalletStorage.loadData();
        data.udhaarTaken.unshift({
          id: global.WalletStorage.generateId('ut'),
          personName: payload.personName,
          phone: payload.phone,
          amount: Number(payload.amount),
          date: payload.date,
          dueDate: payload.dueDate,
          notes: payload.notes,
          createdAt: Date.now(),
        });
        global.WalletStorage.saveData(data);
        this.reset();
        $('#ut-date').val(global.WalletStorage.getTodayISO());
        renderUdhaarTaken();
        global.WalletApp.showToast('Udhaar Taken recorded', `Borrowed from ${payload.personName}. Payable updated.`, 'success');
      });

      $(document)
        .off('click.walletUdhaarTaken')
        .on('click.walletUdhaarTaken', '[data-delete-ut]', function () {
        const id = $(this).data('delete-ut');
        global.WalletApp.showConfirmModal({
          title: 'Delete Udhaar Taken',
          message: 'Delete this borrowing record and its associated repayments?',
          confirmLabel: 'Delete',
          danger: true,
          onConfirm: function () {
            const data = global.WalletStorage.loadData();
            data.udhaarTaken = data.udhaarTaken.filter((u) => u.id !== id);
            data.repayments = data.repayments.filter((r) => r.udhaarId !== id);
            global.WalletStorage.saveData(data);
            renderUdhaarTaken();
            global.WalletApp.showToast('Record removed', 'Payable updated.', 'info');
          },
        });
      });
    }

    // Udhaar Manager page
    if (document.getElementById('udhaar-manager-page')) {
      renderUdhaarManager();

      $('#um-search').on('input', renderUdhaarManager);
      $('#um-type-filter, #um-status-filter').on('change', renderUdhaarManager);

      $(document)
        .off('click.walletUdhaarManager')
        .on('click.walletUdhaarManager', '[data-partial-repay]', function () {
        const [direction, id] = String($(this).data('partial-repay')).split(':');
        const data = global.WalletStorage.loadData();
        const list = direction === 'received' ? data.udhaarGiven : data.udhaarTaken;
        const record = (list || []).find((r) => r.id === id);
        if (!record) return;
        const stats = global.WalletCalc.calculateUdhaarRecordStats(record, data.repayments);

        $('#repay-udhaar-id').val(id);
        $('#repay-direction').val(direction);
        $('#repay-person-label').text(`${record.personName} (Remaining: ${global.WalletCalc.formatCurrency(stats.remaining, data.user.currencySymbol)})`);
        $('#repay-amount').val('').attr('max', stats.remaining);
        $('#repay-date').val(global.WalletStorage.getTodayISO());
        $('#repay-notes').val('');
        $('#repay-modal').addClass('is-open');
      });

      $('#repay-modal-close, #repay-modal-cancel').on('click', function () {
        $('#repay-modal').removeClass('is-open');
      });

      $('#repay-form').on('submit', function (e) {
        e.preventDefault();
        const id = $('#repay-udhaar-id').val();
        const direction = $('#repay-direction').val();
        const amount = $('#repay-amount').val();
        const date = $('#repay-date').val();
        const notes = $('#repay-notes').val().trim();

        const errors = {};
        if (!global.WalletValidation.isPositiveAmount(amount)) {
          errors.repayAmount = 'Enter a valid repayment amount.';
        }
        if (!global.WalletValidation.isValidDate(date)) {
          errors.repayDate = 'Select a valid date.';
        }
        global.WalletValidation.showFieldErrors(this, errors);
        if (Object.keys(errors).length) return;

        recordRepayment(direction, id, amount, date, notes);
        $('#repay-modal').removeClass('is-open');
        renderUdhaarManager();
        global.WalletApp.showToast('Repayment recorded', 'Available balance and ledger updated.', 'success');
      });

      $(document).on('click.walletUdhaarManager', '[data-full-repay]', function () {
        const [direction, id] = String($(this).data('full-repay')).split(':');
        const data = global.WalletStorage.loadData();
        const list = direction === 'received' ? data.udhaarGiven : data.udhaarTaken;
        const record = (list || []).find((r) => r.id === id);
        if (!record) return;
        const stats = global.WalletCalc.calculateUdhaarRecordStats(record, data.repayments);
        const formatted = global.WalletCalc.formatCurrency(stats.remaining, data.user.currencySymbol);

        global.WalletApp.showConfirmModal({
          title: 'Confirm Full Settlement',
          message: `Record full ${direction === 'received' ? 'repayment received from' : 'repayment paid to'} ${record.personName} for ${formatted}?`,
          confirmLabel: 'Confirm Settlement',
          onConfirm: function () {
            recordRepayment(direction, id, stats.remaining, global.WalletStorage.getTodayISO(), 'Full settlement');
            renderUdhaarManager();
            global.WalletApp.showToast('Account settled', `${record.personName} marked as Settled.`, 'success');
          },
        });
      });
    }
  }

  if (global.WalletApp && typeof global.WalletApp.registerPageInit === 'function') {
    global.WalletApp.registerPageInit(initUdhaarPages);
  } else {
    $(initUdhaarPages);
  }
})(window, jQuery);
