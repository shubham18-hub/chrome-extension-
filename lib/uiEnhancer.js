export function showToast(message, type = 'info') {
  const el = document.createElement('div');
  el.className = `hg-toast hg-${type}`;
  el.textContent = message;
  document.body.appendChild(el);
  requestAnimationFrame(() => {
    el.style.opacity = '1';
  });
  setTimeout(() => {
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 500);
  }, 5000);
}

export function withSpinner(buttonEl, fn) {
  const original = buttonEl.innerHTML;
  buttonEl.disabled = true;
  buttonEl.innerHTML = '<span class="hg-spinner"></span>';
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      buttonEl.disabled = false;
      buttonEl.innerHTML = original;
    });
}

export function applyDarkMode() {
  const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.classList.toggle('hg-dark', isDark);
}
