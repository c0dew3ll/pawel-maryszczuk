export const otacon = {
  id: 'otacon',
  frequency: '141.12',
  menuName: 'OTACON',
  shortName: 'OTACON',
  fullName: 'HAL EMMERICH // OTACON',
  role: 'TECHNOLOGIA // KOD',
  portrait: 'assets/portraits/otacon.svg',
  portraitAlt: 'Portret: Otacon',
  start(ctx) {
    return (ctx.state.visits.otacon || 0) > 0 ? 'repeat' : 'intro';
  },
  nodes: {
    intro: {
      lines: [
        { who: 'contact', text: 'Snake! To ja, Otacon! Widziałeś ten interfejs? Prawdziwy Codec, jak w MGS1! Zero zewnętrznych bibliotek — czysty HTML, CSS i moduły ES.' },
        { who: 'snake', text: 'Mów po ludzku, Hal.' },
        { who: 'contact', text: 'Dobra, dobra. Silnik scen czyta postacie i dialogi z rejestru. Chcesz nową postać? Dodajesz plik z opisem i drzewkiem rozmów — menu samo ją pokaże.' },
      ],
      choices: [
        { text: 'A Psycho Mantis?', next: 'mantis' },
        { text: 'Co z dźwiękiem i grafiką?', next: 'tech' },
      ],
    },
    mantis: {
      lines: [
        { who: 'contact', text: 'Mantis? Ha! To mój ulubiony easter egg. Ma własny rejestr intruzji: przekierowania, rotację klucza, graffiti w schowku...' },
        { who: 'contact', text: 'Jeśli chcesz dodać kolejną, dopisujesz interakcję do rejestru. Silnik sam wybierze, kiedy ją odpalić.' },
      ],
      next: 'tech',
    },
    tech: {
      lines: [
        { who: 'contact', text: 'Dźwięk generuję w Web Audio — zero plików. Portrety rysuję w SVG, a scanline to CSS.' },
        { who: 'contact', text: 'Wszystko działa offline poza jednym małym fetch... żartuję. Nawet fonty są systemowe!' },
      ],
    },
    repeat: {
      lines: [
        { who: 'contact', text: 'Otacon tu. Kod nadal działa? Jeśli chcesz dodać nowego bohatera, otwórz README — sekcja o postaciach.' },
        { who: 'contact', text: 'To proste jak zbudowanie Metal Gear... no, prawie.' },
      ],
      choices: [
        { text: 'Jasne, dzięki.', next: null },
        { text: 'Mantis znowu się kręci.', next: 'mantis_warn' },
      ],
    },
    mantis_warn: {
      lines: [
        { who: 'contact', text: 'Trzymaj nowy klucz pod ręką. I nie wpisuj mu nic do schowka... to znaczy, on wpisze tobie.' },
      ],
    },
  },
};
