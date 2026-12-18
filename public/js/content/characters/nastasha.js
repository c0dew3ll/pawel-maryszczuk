export const nastasha = {
  id: 'nastasha',
  frequency: '141.52',
  menuName: 'NASTASHA ROMANENKO',
  shortName: 'NASTASHA',
  fullName: 'NASTASHA ROMANENKO',
  role: 'ANALIZA // BEZPIECZEŃSTWO',
  portrait: 'assets/portraits/nastasha.svg',
  portraitAlt: 'Portret: Nastasha Romanenko',
  start(ctx) {
    return (ctx.state.visits.nastasha || 0) > 0 ? 'repeat' : 'intro';
  },
  nodes: {
    intro: {
      lines: [
        { who: 'contact', text: 'Nastasha Romanenko, 141.52. Jeśli dzwonisz, to znaczy, że tej strony nie da się już nazwać tylko landing page.' },
        { who: 'snake', text: 'Analizujesz kod?' },
        { who: 'contact', text: 'Analizuję ryzyko. Ta strona nie wysyła nic na zewnątrz: żadnych trackerów, zewnętrznych fontów ani analityki. Domena, DNS i poczta — wszystko po twojej stronie.' },
        { who: 'contact', text: 'Pamiętaj: jeden klucz to za mało, gdy ktoś potrafi czytać w myślach.' },
      ],
      choices: [
        { text: 'Co radzisz na Mantisa?', next: 'advice' },
        { text: 'Skąd znasz Pawła?', next: 'about' },
      ],
    },
    advice: {
      lines: [
        { who: 'contact', text: 'Gdy zakłóci łącze: nie ufaj staremu kluczowi. Wygeneruj nowy, a potem sprawdź schowek.' },
        { who: 'contact', text: 'I nigdy nie zostawiaj hasła w miejscu widocznym dla innych. Nawet jeśli to tylko symulacja.' },
      ],
    },
    about: {
      lines: [
        { who: 'contact', text: 'Znam jego kod z widzenia. Trochę terminal, trochę szpieg, trochę człowiek, który czyta README.' },
        { who: 'contact', text: 'To wystarczy, żeby wiedzieć, że warto sprawdzić każdy szczegół.' },
      ],
    },
    repeat: {
      lines: [
        { who: 'contact', text: 'Nastasha. Jeśli po raz kolejny widzisz na ekranie Psycho Mantis was Here, wiedz, że to nie awaria.' },
        { who: 'contact', text: 'To program artystyczny. Złośliwy, ale artystyczny.' },
      ],
      choices: [
        { text: 'Przyjąłem.', next: null },
      ],
    },
  },
};
