/* ==========================================================================
   MY WALLET — Money Diary Controller (money-diary.html)
   ========================================================================== */

(function (global, $) {
  'use strict';

  function renderDiary() {
    if (!document.getElementById('diary-page')) return;

    const data = global.WalletStorage.loadData();
    const symbol = data.user.currencySymbol || '₹';
    const selectedDate = $('#diary-filter-date').val();
    const today = global.WalletStorage.getTodayISO();
    const summaryDate = selectedDate || today;
    const daySummary = global.WalletCalc.calculateDailySummary(data, summaryDate);

    $('#diary-summary-date').text(global.WalletApp.formatDisplayDate(summaryDate));
    global.WalletApp.animateCurrency('#diary-day-income', daySummary.incomeTotal, symbol);
    global.WalletApp.animateCurrency('#diary-day-expense', daySummary.expenseTotal, symbol);
    const $net = $('#diary-day-net');
    global.WalletApp.animateCurrency($net, daySummary.netActivity, symbol);
    $net.removeClass('text-income text-expense').addClass(daySummary.netActivity >= 0 ? 'text-income' : 'text-expense');

    let notes = [...(data.diaryNotes || [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    if (selectedDate) {
      notes = notes.filter((n) => n.date === selectedDate);
    }

    const $list = $('#diary-notes-list');
    if (!notes.length) {
      $list.html(`
        <div class="empty-state">
          <div class="empty-state-icon"><i data-lucide="book-open"></i></div>
          <div class="empty-state-title">No diary notes found</div>
          <div class="empty-state-desc">Write down financial reflections, purchase rationales, or daily money observations.</div>
        </div>
      `);
      global.WalletApp.refreshIcons();
      return;
    }

    $list.html(
      notes
        .map(
          (note) => `
      <article class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${global.WalletApp.escapeHtml(note.title)}</h3>
            <div class="card-subtitle num">${global.WalletApp.formatDisplayDate(note.date)}</div>
          </div>
          <div class="row-actions">
            <button type="button" class="action-icon-btn" data-edit-note="${note.id}" aria-label="Edit note ${global.WalletApp.escapeHtml(note.title)}">
              <i data-lucide="pencil"></i>
            </button>
            <button type="button" class="action-icon-btn action-icon-btn--danger" data-delete-note="${note.id}" aria-label="Delete note ${global.WalletApp.escapeHtml(note.title)}">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </div>
        <p class="text-secondary" style="font-size:0.9375rem;line-height:1.65">${global.WalletApp.escapeHtml(note.description)}</p>
      </article>
    `
        )
        .join('')
    );

    global.WalletApp.refreshIcons();
    global.WalletApp.updateSidebarBalance();
  }

  $(function () {
    if (!document.getElementById('diary-page')) return;

    $('#diary-date').val(global.WalletStorage.getTodayISO());
    renderDiary();

    $('#diary-filter-date').on('change', renderDiary);
    $('#diary-clear-date').on('click', function () {
      $('#diary-filter-date').val('');
      renderDiary();
    });

    $('#diary-form').on('submit', function (e) {
      e.preventDefault();
      const editId = $('#diary-edit-id').val();
      const date = $('#diary-date').val();
      const title = $('#diary-title').val().trim();
      const description = $('#diary-description').val().trim();

      const errors = {};
      if (!global.WalletValidation.isValidDate(date)) errors.diaryDate = 'Select a valid date.';
      if (!title) errors.diaryTitle = 'Enter a note title.';
      if (!description) errors.diaryDescription = 'Write your financial note.';
      global.WalletValidation.showFieldErrors(this, errors);
      if (Object.keys(errors).length) return;

      const data = global.WalletStorage.loadData();
      if (editId) {
        const target = data.diaryNotes.find((n) => n.id === editId);
        if (target) {
          target.date = date;
          target.title = title;
          target.description = description;
        }
      } else {
        data.diaryNotes.unshift({
          id: global.WalletStorage.generateId('dia'),
          date,
          title,
          description,
          createdAt: Date.now(),
        });
      }
      global.WalletStorage.saveData(data);

      this.reset();
      $('#diary-edit-id').val('');
      $('#diary-date').val(global.WalletStorage.getTodayISO());
      $('#diary-submit-btn').text('Save Note');
      $('#diary-cancel-edit').hide();
      renderDiary();
      global.WalletApp.showToast('Diary entry saved', title, 'success');
    });

    $(document).on('click', '[data-edit-note]', function () {
      const id = $(this).data('edit-note');
      const data = global.WalletStorage.loadData();
      const note = data.diaryNotes.find((n) => n.id === id);
      if (!note) return;

      $('#diary-edit-id').val(note.id);
      $('#diary-date').val(note.date);
      $('#diary-title').val(note.title);
      $('#diary-description').val(note.description);
      $('#diary-submit-btn').text('Update Note');
      $('#diary-cancel-edit').show();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    $('#diary-cancel-edit').on('click', function () {
      $('#diary-edit-id').val('');
      $('#diary-form')[0].reset();
      $('#diary-date').val(global.WalletStorage.getTodayISO());
      $('#diary-submit-btn').text('Save Note');
      $(this).hide();
    });

    $(document).on('click', '[data-delete-note]', function () {
      const id = $(this).data('delete-note');
      global.WalletApp.showConfirmModal({
        title: 'Delete Diary Note',
        message: 'Remove this Money Diary entry permanently?',
        confirmLabel: 'Delete',
        danger: true,
        onConfirm: function () {
          const data = global.WalletStorage.loadData();
          data.diaryNotes = data.diaryNotes.filter((n) => n.id !== id);
          global.WalletStorage.saveData(data);
          renderDiary();
          global.WalletApp.showToast('Note deleted', 'Money Diary updated.', 'info');
        },
      });
    });
  });
})(window, jQuery);
