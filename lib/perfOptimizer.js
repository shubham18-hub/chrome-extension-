const cache = new Map();

export function debounce(fn, delay = 300, options = {}) {
  let t;
  return (...args) => {
    clearTimeout(t);
    if (options.leading && !t) {
      fn(...args);
    }
    t = setTimeout(() => {
      if (options.trailing !== false) {
        fn(...args);
      }
      t = null;
    }, delay);
  };
}

export function idle(fn) {
  if ('requestIdleCallback' in window) {
    requestIdleCallback(fn, { timeout: 500 });
  } else {
    setTimeout(fn, 0);
  }
}

export function getCached(key, ttlMs = 5 * 60 * 1000) {
  const v = cache.get(key);
  if (!v) return null;
  if (Date.now() - v.time > ttlMs) {
    cache.delete(key);
    return null;
  }
  return v.value;
}

export function setCached(key, value) {
  cache.set(key, { value, time: Date.now() });
}
