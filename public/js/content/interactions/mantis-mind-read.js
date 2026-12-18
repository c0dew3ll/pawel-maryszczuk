import { h } from '../../core/util.js';

export default {
  id: 'mantis-mind-read',
  name: 'Odczyt myśli',
  order: 3,
  requires(ctx) {
    return (ctx.state.completedCalls || 0) >= 1;
  },
  async run(ctx) {
    const m = ctx.mantis.open({
      quote: 'Hmm... pozwól, że zajrzę ci do głowy.',
    });
    const now = new Date();
    const time = now.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
    const language = navigator.language || 'pl-PL';
    const width = Math.round(window.screen.width);
    const height = Math.round(window.screen.height);
    m.add(h('p', { class: 'mantis__line' }, `Widzę ekran ${width} × ${height}. Przeglądarka mówi: ${language}.`));
    m.add(h('p', { class: 'mantis__line' }, `Jest ${time}. Wiesz, co robiłeś o tej porze? Ja tak.`));
    m.add(h('p', { class: 'mantis__line' }, 'Czujesz, jak ekran się odwraca? To nie twoja wina. To moja.'));

    const codec = document.getElementById('codec-screen');
    let mirrorTimer = 0;
    if (codec && !ctx.reducedMotion) {
      codec.classList.add('is-mirrored');
      mirrorTimer = setTimeout(() => codec.classList.remove('is-mirrored'), 1600);
    }

    await m.waitForDismiss({ autoMs: 3800, label: 'ODEPRZYJ [ENTER]' });
    if (mirrorTimer) clearTimeout(mirrorTimer);
    if (codec) codec.classList.remove('is-mirrored');
    await m.close();
  },
};
