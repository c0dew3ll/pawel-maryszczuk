import { h, scrambleText } from '../../core/util.js';

export default {
  id: 'mantis-key-rotate',
  name: 'Rotacja klucza',
  order: 2,
  requires(ctx) {
    return (ctx.state.completedCalls || 0) >= 1;
  },
  async run(ctx) {
    const oldKey = ctx.actions.ensureKey();
    const m = ctx.mantis.open({
      quote: 'Widzisz ten klucz? Znam go na pamięć. Właśnie przestał należeć do ciebie.',
    });
    const oldLabel = m.add(h('p', { class: 'mantis__line' }, 'STARY KLUCZ // SKOMPROMITOWANY:'));
    const oldBox = m.add(h('code', { class: 'mantis__key mantis__key--old' }, oldKey));
    const oldTerminal = m.add(h('pre', { class: 'mantis__terminal' },
      'mantis@140.85:~$ psikey --overwrite ~/.codec.key\n// klucz przepisany z pamięci operatora; schowek nietknięty'));

    const result = await m.waitForActivate({
      label: 'WYGENERUJ NOWY KLUCZ [ENTER]',
      hint: 'Mantis nadpisze klucz tylko w pamięci sesji. Schowek zostaje nietknięty.',
    });

    if (result !== 'active') {
      m.add(h('p', { class: 'mantis__line' }, 'Mantis: ...jeszcze wrócę po ten klucz.'));
      await m.waitForDismiss({ autoMs: 2600, label: 'WRACAM DO CODEC [ENTER]' });
      await m.close();
      return;
    }

    oldLabel.hidden = true;
    oldBox.hidden = true;
    oldTerminal.hidden = true;
    const newKey = ctx.actions.generateKey();
    ctx.actions.setFlag?.('keyRewrittenByMantis', true);
    m.add(h('p', { class: 'mantis__line' }, 'NOWY KLUCZ // TYLKO W PAMIĘCI SESJI:'));
    const keyBox = h('code', { class: 'mantis__key is-new' });
    m.add(keyBox);
    await scrambleText(keyBox, newKey, { duration: 1150, reducedMotion: ctx.reducedMotion });
    m.add(h('p', { class: 'mantis__status' }, '✓ KLUCZ ZMIENIONY — SCHOWEK NIETKNIĘTY'));
    m.setQuote('Hmph... lepszy. Schowek zostawiam twój. Na razie.');
    ctx.audio.keygen?.();

    await m.waitForDismiss({ autoMs: 4200, label: 'WRACAM DO CODEC [ENTER]' });
    await m.close();
  },
};
