export const campbell = {
  id: 'campbell',
  frequency: '140.85',
  menuName: 'CAMPBELL, ROY',
  shortName: 'CAMPBELL',
  fullName: 'COLONEL ROY CAMPBELL',
  role: 'PUŁKOWNIK // DOWÓDCA',
  portrait: 'assets/portraits/campbell.svg',
  portraitAlt: 'Portret: pułkownik Roy Campbell',
  start(ctx) {
    return (ctx.state.visits.campbell || 0) > 0 ? 'repeat' : 'intro';
  },
  nodes: {
    intro: {
      lines: [
        { who: 'contact', text: 'Snake... tu pułkownik Campbell. Łącze 140.85 jest czyste.' },
        { who: 'snake', text: 'Pułkowniku. Miałem tylko sprawdzić, kto zostawił tę stronę.' },
        { who: 'contact', text: 'Nie ma czasu na wymówki. To terminal CODEC Pawła Maryszczuka — i właśnie stał się twoim punktem kontaktowym.' },
        { who: 'snake', text: 'Więc to nie zwykły landing page.' },
        { who: 'contact', text: 'Poniżej masz listę częstotliwości. Wybierz kanał i nawiąż łączność. Uważaj tylko... w tej sieci ktoś jeszcze potrafi podsłuchiwać.' },
      ],
      choices: [
        { text: 'Zrozumiałem. Przechodzę do kanałów.', next: 'orders' },
        { text: 'Kto jeszcze? Psycho Mantis?', next: 'mantis_hint' },
      ],
    },
    mantis_hint: {
      lines: [
        { who: 'snake', text: 'Jest ktoś jeszcze w tym eterze?' },
        { who: 'contact', text: 'Ktoś, kto czyta umysły i nie prosi o pozwolenie. Jeśli poczujesz zakłócenia, nie panikuj. Wygeneruj nowy klucz.' },
      ],
      next: 'orders',
    },
    orders: {
      lines: [
        { who: 'contact', text: 'Dobra robota, Snake. Pamiętaj: każda rozmowa zostawia ślad. Gdy skończysz, wróć do menu.' },
        { who: 'contact', text: 'I nie ufaj ciszy w eterze.' },
      ],
    },
    repeat: {
      lines: [
        { who: 'contact', text: 'Melduj się, Snake. Łącze wciąż trzyma.' },
        { who: 'contact', text: 'Sprawdź pozostałe kanały: 140.96, 141.12 i 141.52. Każdy z nich widzi w tobie coś innego.' },
      ],
      choices: [
        { text: 'Tak, pułkowniku.', next: null },
        { text: 'Coś mnie tu niepokoi...', next: 'warning' },
      ],
    },
    warning: {
      lines: [
        { who: 'contact', text: 'Mantis? Jeśli wróci, zrobi z twojego schowka plac zabaw.' },
        { who: 'contact', text: 'Bądź gotów. I nie pokazuj mu klucza.' },
      ],
    },
  },
};
