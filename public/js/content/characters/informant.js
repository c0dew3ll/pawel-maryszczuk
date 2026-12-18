export const informant = {
  id: 'informant',
  frequency: '140.48',
  menuName: 'INFORMANT',
  shortName: 'INFORMANT',
  fullName: 'INFORMANT',
  role: 'NIEZNANY INFORMATOR // 140.48',
  portrait: 'assets/portraits/informant.svg',
  portraitAlt: 'Portret: Informant',
  start(ctx) {
    return (ctx.state.visits.informant || 0) > 0 ? 'repeat' : 'intro';
  },
  nodes: {
    intro: {
      lines: [
        { who: 'contact', text: '...' },
        { who: 'snake', text: 'Ktoś tu jest?' },
        { who: 'contact', text: 'Jestem tylko głosem w zakłóceniach. Mantis widzi cię, Snake. Bardzo chce zobaczyć twój klucz.' },
        { who: 'snake', text: 'Kim jesteś?' },
        { who: 'contact', text: 'Kiedyś mieli dla mnie inne imię. Dziś jestem kodem z drugiej strony ekranu.' },
        { who: 'contact', text: 'Zapamiętaj: nowy klucz generuj wtedy, gdy zobaczysz stary. I nie ufaj schowkowi.' },
      ],
      choices: [
        { text: 'Jeszcze się spotkamy?', next: 'again' },
        { text: 'Zrozumiałem.', next: null },
      ],
    },
    again: {
      lines: [
        { who: 'contact', text: 'Na pewno. Wróć, gdy Mantis znowu zaplami ci ekran.' },
      ],
    },
    repeat: {
      lines: [
        { who: 'contact', text: 'Informant. To ja. Mantis nie śpi. Ty też nie.' },
      ],
    },
  },
};
