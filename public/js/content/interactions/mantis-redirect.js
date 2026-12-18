import { h, sleep } from '../../core/util.js';

export default {
  id: 'mantis-redirect',
  name: 'Powrót na stronę domową',
  order: 4,
  navigates: true,
  requires(ctx) {
    return (ctx.state.completedCalls || 0) >= 1;
  },
  async run(ctx) {
    const m = ctx.mantis.open({
      quote: 'Twoje połączenie... nie należy już do ciebie.',
    });
    m.add(h('p', { class: 'mantis__line' }, 'Wracasz na stronę domową. Nie pytaj, po co.'));
    m.add(h('pre', { class: 'mantis__terminal' },
      'location.assign("/")\n// przekierowanie wymuszone przez Psycho Mantisa'));
    m.add(h('p', { class: 'mantis__status is-pending' }, 'PRZEKIEROWANIE NA STRONĘ DOMOWĄ...'));
    ctx.audio.glitch();
    await sleep(1150);
    ctx.actions.goHome();
  },
};
