// ============================================================
// CMC Smart Learning Hub — Validation Utilities
// ============================================================

const Validator = {
  email(value) {
    if (!value || !value.trim()) return 'Vui lòng nhập email.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Email không đúng định dạng.';
    return null;
  },

  required(value, fieldName = 'Trường này') {
    if (!value || !String(value).trim()) return `${fieldName} không được để trống.`;
    return null;
  },

  minLength(value, min, fieldName = 'Trường này') {
    if (value && String(value).trim().length < min) return `${fieldName} phải có ít nhất ${min} ký tự.`;
    return null;
  },

  password(value) {
    if (!value) return 'Vui lòng nhập mật khẩu.';
    if (value.length < 6) return 'Mật khẩu phải có ít nhất 6 ký tự.';
    return null;
  },

  date(value, fieldName = 'Ngày') {
    if (!value) return `${fieldName} không được để trống.`;
    const d = new Date(value);
    if (isNaN(d.getTime())) return `${fieldName} không hợp lệ.`;
    if (d < new Date()) return `${fieldName} phải trong tương lai.`;
    return null;
  },

  // Validate a form object: { fieldName: [value, ...validators] }
  validateForm(rules) {
    const errors = {};
    let hasError = false;
    for (const [field, config] of Object.entries(rules)) {
      for (const validator of config) {
        const err = validator();
        if (err) {
          errors[field] = err;
          hasError = true;
          break;
        }
      }
    }
    return { valid: !hasError, errors };
  },

  showErrors(errors, formEl) {
    // Clear previous
    formEl.querySelectorAll('.field-error').forEach(el => el.textContent = '');
    formEl.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));

    for (const [field, msg] of Object.entries(errors)) {
      const errorEl = formEl.querySelector(`[data-error="${field}"]`);
      const inputEl = formEl.querySelector(`[name="${field}"]`);
      if (errorEl) errorEl.textContent = msg;
      if (inputEl) inputEl.classList.add('input-error');
    }
  },

  clearErrors(formEl) {
    formEl.querySelectorAll('.field-error').forEach(el => el.textContent = '');
    formEl.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
  },
};
