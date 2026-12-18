export const deepthroat = {
  id: 'deepthroat',
  frequency: '140.48',
  menuName: 'DEEPTHROAT',
  shortName: 'DEEPTHROAT',
  fullName: 'DEEPTHROAT',
  role: 'NIEZNANY KONTAKT // 140.48',
  portrait: 'assets/portraits/deepthroat.svg',
  portraitAlt: 'Portret: Deepthroat',
  start(ctx) {
    return (ctx.state.visits.deepthroat || 0) > 0 ? 'repeat' : 'intro';
  },
  nodes: {
    intro: {
      lines: [
        { who: 'contact', text: '...' },
        { who: 'snake', text: 'Ktoś tu jest?' },
        { who: 'contact', text: 'Jestem tylko głosem w zakłóceniach. Mantis widzi cię, Snake. Bardzo chce zobaczyć twój klucz.' },
        { who: 'snake', text: 'Kim jesteś?' },
        { who: 'contact', text: 'Kiedyś nazywali mnie Deepthroat. Dziś jestem kodem z drugiej strony ekranu.' },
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
        { who: 'contact', text: 'Deepthroat. To ja. Mantis nie śpi. Ty też nie.' },
      ],
    },
  },
};
