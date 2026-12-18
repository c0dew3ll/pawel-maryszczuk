import { h } from '../../core/util.js';

export const ASCII_GRAFFITI = [
  '  ____  ____  __  __  ____ _   _  ___    __  __    _    _   _ _____ ___ ____',
  ' |  _ \\|  _ \\|  \\/  |/ ___| | | |/ _ \\  |  \\/  |  / \\  | \\ | |_   _|_ _/ ___|',
  ' | |_) | |_) | |\\/| | |   | |_| | | | | | |\\/| | / _ \\ |  \\| | | |  | |\\___ \\',
  ' |  __/|  ____| |  | | |___|  _  | |_| | | |  | |/ ___ \\| |\\  | | |  | | ___) |',
  ' |_|   |_|   |_|  |_|\\____|_| |_|\\___/  |_|  |_/_/   \\_\\_| \\_| |_| |___/____/',
  '                       W A S   H E R E   //   140.85',
].join('\n');

export default {
  id: 'mantis-clipboard',
  name: 'Graffiti w schowku',
  order: 1,
  requires(ctx) {
    return (ctx.state.completedCalls || 0) >= 1;
  },
  async run(ctx) {
    const m = ctx.mantis.open({
      quote: 'Hmm... zostawię ci coś na pamiątkę w schowku.',
    });
    m.add(h('p', { class: 'mantis__line' }, 'Twoje notatki? Twoje hasła? Teraz to mój płot.'));
    m.add(h('pre', {
      class: 'mantis__ascii',
      attrs: { 'aria-label': 'ASCII graffiti: Psycho Mantis was Here' },
    }, ASCII_GRAFFITI));

    let copied = await ctx.copy(ASCII_GRAFFITI);
    if (copied) {
      m.add(h('p', { class: 'mantis__status' }, '✓ SCHOWEK NADPISANY: Psycho Mantis was Here'));
    } else {
      const result = await m.waitForActivate({
        label: 'SKOPIUJ GRAFFITI [ENTER]',
        hint: 'Przeglądarka czeka na gest — pozwól Mantisowi nadpisać schowek.',
      });
      if (result === 'active') {
        copied = await ctx.copy(ASCII_GRAFFITI);
        m.add(h('p', { class: 'mantis__status' + (copied ? '' : ' is-pending') },
          copied ? '✓ SCHOWEK NADPISANY: Psycho Mantis was Here' : 'Schowek zablokowany. Skopiuj graffiti ręcznie.'));
      }
    }

    await m.waitForDismiss({
      autoMs: copied ? 4200 : 0,
      label: copied ? 'ZAMKNIJ [ENTER]' : 'WRACAM DO CODEC [ENTER]',
    });
    await m.close();
  },
};
