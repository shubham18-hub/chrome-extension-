let level = 'info';

export function setLevel(l) {
  level = l;
}

export function debug(...args) {
  if (level === 'debug') console.debug(...args);
}

export function info(...args) {
  console.info(...args);
}

export function error(...args) {
  console.error(...args);
}
