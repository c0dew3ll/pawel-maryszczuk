export function append(node, children) {
  for (const child of children) {
    if (child == null || child === false) continue;
    if (Array.isArray(child)) append(node, child);
    else if (child instanceof Node) node.appendChild(child);
    else node.appendChild(document.createTextNode(String(child)));
  }
}

export function h(tag, props = null, ...children) {
  const node = document.createElement(tag);
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value == null || value === false) continue;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = String(value);
      else if (key === 'dataset') Object.assign(node.dataset, value);
      else if (key === 'attrs') {
        for (const [attr, attrValue] of Object.entries(value)) {
          if (attrValue == null || attrValue === false) continue;
          node.setAttribute(attr, attrValue === true ? '' : String(attrValue));
        }
      } else if (key.startsWith('on') && typeof value === 'function') {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else if (key in node && typeof value !== 'string') {
        try { node[key] = value; } catch { node.setAttribute(key, String(value)); }
      } else {
        node.setAttribute(key, value === true ? '' : String(value));
      }
    }
  }
  append(node, children);
  return node;
}

export function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function prefersReducedMotion() {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function scrambleText(node, finalText, { duration = 1000, reducedMotion = false } = {}) {
  const target = String(finalText);
  if (reducedMotion || duration <= 0) {
    node.textContent = target;
    return Promise.resolve();
  }
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  return new Promise(resolve => {
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      if (t >= 1) {
        node.textContent = target;
        resolve();
        return;
      }
      const locked = Math.floor(t * target.length);
      let out = '';
      for (let i = 0; i < target.length; i += 1) {
        out += i < locked ? target[i] : alphabet[Math.floor(Math.random() * alphabet.length)];
      }
      node.textContent = out;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
