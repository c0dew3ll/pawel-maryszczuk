export const meiLing = {
  id: 'mei-ling',
  frequency: '140.96',
  menuName: 'MEI LING',
  shortName: 'MEI LING',
  fullName: 'MEI LING',
  role: 'ZAPIS // KODY',
  portrait: 'assets/portraits/mei-ling.svg',
  portraitAlt: 'Portret: Mei Ling',
  start(ctx) {
    return (ctx.state.visits['mei-ling'] || 0) > 0 ? 'repeat' : 'intro';
  },
  nodes: {
    intro: {
      lines: [
        { who: 'contact', text: 'Tu Mei Ling. Och... to ty, Snake? Znowu wtykasz nos w cudzy terminal?' },
        { who: 'snake', text: 'Potrzebuję zapisu, Mei Ling.' },
        { who: 'contact', text: 'Twój postęp zapisuję lokalnie, w pamięci przeglądarki. Klucz szyfrowania żyje tylko w tej sesji — jak prawdziwy sekret.' },
        { who: 'contact', text: (ctx) => `Chińskie przysłowie mówi: zanim wejdziesz na szczyt, sprawdź, czy masz dobry but. Twój klucz zaczyna się od: ${ctx.state.key ? ctx.state.key.slice(0, 6) : '••••••'}…` },
      ],
      choices: [
        { text: 'Zapisz, gdzie trzeba.', next: 'save' },
        { text: 'Jakiś nowy kontakt w eterze?', next: 'freq' },
      ],
    },
    save: {
      onEnter(ctx) { ctx.state.flags.savedByMeiLing = true; },
      lines: [
        { who: 'contact', text: 'Zapisane. Postęp zostaje w tej przeglądarce, a klucz w pamięci sesji.' },
        { who: 'contact', text: 'Wracaj, kiedy będziesz potrzebował nowej wskazówki. I nie zgub klucza — choć pewnie i tak ktoś ci go podejrzy.' },
      ],
    },
    freq: {
      lines: [
        { who: 'contact', text: 'Na 141.12 czeka Otacon. A 140.48... pojawia się tylko wtedy, gdy eter zacznie płatać figle.' },
        { who: 'contact', text: 'Nie pytaj, skąd wiem. Ktoś musi pilnować starych częstotliwości.' },
      ],
    },
    repeat: {
      lines: [
        { who: 'contact', text: (ctx) => `Mei Ling na łączach. Klucz wciąż ${ctx.state.key ? 'trzymasz' : 'czeka na wygenerowanie'}?` },
        { who: 'contact', text: 'Jeśli Psycho Mantis pokaże ci stary klucz, wygeneruj nowy. I zapisz postęp, zanim znikniesz.' },
      ],
      choices: [
        { text: 'Dzięki, Mei Ling.', next: null },
        { text: 'Pamiętasz ten klucz?', next: 'key_talk' },
      ],
    },
    key_talk: {
      lines: [
        { who: 'contact', text: 'Nie muszę go pamiętać. Wystarczy, że ktoś inny będzie pamiętał.' },
        { who: 'contact', text: 'To była rada, nie groźba. Chyba.' },
      ],
    },
  },
};
