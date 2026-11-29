/* ==========================================================================
   MY WALLET — Input Validation Helpers (ES6, UMD-compatible)
   ========================================================================== */

(function (global) {
  'use strict';

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
  }

  function isPositiveAmount(val) {
    const num = Number(val);
    return Number.isFinite(num) && num > 0;
  }

  function isNonNegativeAmount(val) {
    if (val === '' || val === null || val === undefined) return false;
    const num = Number(val);
    return Number.isFinite(num) && num >= 0;
  }

  function isValidDate(dateStr) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || '').trim())) return false;
    const d = new Date(dateStr + 'T00:00:00');
    return !Number.isNaN(d.getTime());
  }

  function isValidPhone(phone) {
    const cleaned = String(phone || '').trim();
    if (!cleaned) return true; // optional unless required
    return /^[+\d\s()-]{7,18}$/.test(cleaned);
  }

  function validateTransactionInput(payload) {
    const errors = {};
    if (!isPositiveAmount(payload.amount)) {
      errors.amount = 'Enter a valid amount greater than 0.';
    }
    if (!String(payload.category || '').trim()) {
      errors.category = 'Please choose a category.';
    }
    if (!isValidDate(payload.date)) {
      errors.date = 'Select a valid date.';
    }
    if (payload.requireSource && !String(payload.source || '').trim()) {
      errors.source = 'Enter the income source.';
    }
    return {
      valid: Object.keys(errors).length === 0,
      errors,
    };
  }

  function validateUdhaarInput(payload) {
    const errors = {};
    if (!String(payload.personName || '').trim()) {
      errors.personName = 'Enter the person name.';
    }
    if (!isPositiveAmount(payload.amount)) {
      errors.amount = 'Enter a valid amount greater than 0.';
    }
    if (!isValidDate(payload.date)) {
      errors.date = 'Select a valid date.';
    }
    if (payload.dueDate && !isValidDate(payload.dueDate)) {
      errors.dueDate = 'Select a valid due date.';
    }
    if (payload.phone && !isValidPhone(payload.phone)) {
      errors.phone = 'Enter a valid phone number.';
    }
    return {
      valid: Object.keys(errors).length === 0,
      errors,
    };
  }

  function showFieldErrors(formEl, errors) {
    if (!formEl) return;
    formEl.querySelectorAll('.form-control').forEach((el) => el.classList.remove('is-invalid'));
    formEl.querySelectorAll('.form-error').forEach((el) => {
      el.textContent = '';
    });

    Object.entries(errors || {}).forEach(([field, msg]) => {
      const input = formEl.querySelector(`[name="${field}"]`);
      const errEl = formEl.querySelector(`[data-error-for="${field}"]`);
      if (input) input.classList.add('is-invalid');
      if (errEl) errEl.textContent = msg;
    });
  }

  const WalletValidation = {
    isValidEmail,
    isPositiveAmount,
    isNonNegativeAmount,
    isValidDate,
    isValidPhone,
    validateTransactionInput,
    validateUdhaarInput,
    showFieldErrors,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = WalletValidation;
  } else {
    global.WalletValidation = WalletValidation;
  }
})(typeof window !== 'undefined' ? window : globalThis);
