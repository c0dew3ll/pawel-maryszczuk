export function createTypewriter(node, text, { cps = 46, reducedMotion = false, onProgress = null } = {}) {
  if (reducedMotion || !text) {
    node.textContent = text || '';
    return { promise: Promise.resolve(), finish() {}, get done() { return true; } };
  }
  let done = false;
  let raf = 0;
  let resolvePromise;
  const promise = new Promise(resolve => { resolvePromise = resolve; });
  const start = performance.now();
  node.textContent = '';

  const finish = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    node.textContent = text;
    if (onProgress) onProgress(text.length, text.length);
    resolvePromise();
  };

  const step = (now) => {
    if (done) return;
    const count = Math.min(text.length, Math.floor(((now - start) / 1000) * cps));
    node.textContent = text.slice(0, count);
    if (onProgress) onProgress(count, text.length);
    if (count >= text.length) finish();
    else raf = requestAnimationFrame(step);
  };

  raf = requestAnimationFrame(step);

  return {
    promise,
    finish,
    get done() { return done; },
  };
}
