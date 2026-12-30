// Remembers things on this device. Works without storage too (private windows).
const PREFIX = 'bakaitpur.';

export function load(key, fallback) {
  try {
    const value = localStorage.getItem(PREFIX + key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch { /* nothing to do */ }
}

export function drop(key) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch { /* nothing to do */ }
}

// Makes an element. Text is always added as text, so names can't inject HTML.
export function h(tag, props, ...children) {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children.filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}
