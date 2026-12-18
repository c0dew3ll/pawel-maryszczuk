import { h } from '../../core/util.js';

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
      quote: 'Widzisz ten klucz? Znam go na pamięć. Musisz wygenerować nowy.',
    });
    m.add(h('p', { class: 'mantis__line' }, 'TWÓJ STARY KLUCZ:'));
    const oldBox = h('code', { class: 'mantis__key mantis__key--old' }, oldKey);
    m.add(oldBox);
    const command = 'openssl rand -base64 24 | tee ~/.codec.key | xclip -selection clipboard';
    m.add(h('pre', { class: 'mantis__terminal' }, `mantis@140.85:~$ ${command}`));

    const result = await m.waitForActivate({
      label: 'WYKONAJ [ENTER]',
      hint: 'Mantis nie odpuści, dopóki nie wygenerujesz nowego klucza.',
    });

    if (result !== 'active') {
      m.add(h('p', { class: 'mantis__line' }, 'Mantis: ...jeszcze wrócę po ten klucz.'));
      await m.waitForDismiss({ autoMs: 2600, label: 'WRACAM DO CODEC [ENTER]' });
      await m.close();
      return;
    }

    const newKey = ctx.actions.generateKey();
    const copied = await ctx.copy(newKey);
    m.add(h('p', { class: 'mantis__line' }, 'NOWY KLUCZ:'));
    m.add(h('code', { class: 'mantis__key is-new' }, newKey));
    m.add(h('p', { class: 'mantis__status' + (copied ? '' : ' is-pending') },
      copied ? '✓ NOWY KLUCZ W SCHOWKU' : 'Schowek zablokowany — skopiuj nowy klucz ręcznie.'));
    m.setQuote('Hmph... lepszy. Do zobaczenia w twoich snach.');
    ctx.audio.keygen?.();

    await m.waitForDismiss({ autoMs: 3400, label: 'WRACAM DO CODEC [ENTER]' });
    await m.close();
  },
};
