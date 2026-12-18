# CODEC // pawel.maryszczuk.pl

Interaktywny terminal łączności w stylu Codeca z Metal Gear Solid — fanowski hołd dla **pawel.maryszczuk.pl**, dostępny również pod **https://c0dew3ll.github.io/**.

Wejście na stronę to sekwencja: bramka startowa → bootowanie uplinku (wlan0, klucz sesji) → terminal CODEC z kanałami rozmów, archiwum artykułów i przejmowaniem ekranu przez Psycho Mantisa.

## Co jest na stronie

- **Bramka startowa** — `Zainicjuj uplink. Wygeneruj klucz. Odbierz sygnał.` Enter, spacja lub kliknięcie rozpoczynają bootowanie (gest użytkownika odblokowuje Web Audio). Przycisk `[ A ] ARCHIWUM ARTYKUŁÓW` (lub klawisz `A`) otwiera od razu archiwum artykułów bez czekania na boot.
- **Boot terminala** — symulacja prawdziwych komend: `uname`, `ip link show wlan0`, `sudo ip link set wlan0 up`, `sudo iw dev wlan0 connect FOXHOUND-14085`, `sudo dhclient`, `openssl rand -base64 24 | tee ~/.codec.key`, `chmod 600 ~/.codec.key`, `nc -lu 14085`. Klucz (24 losowe bajty → 32 znaki Base64) żyje tylko w pamięci sesji — **nie jest kopiowany do schowka**. Intro można pominąć klawiszem `Esc`.
- **CODEC** — górny panel z portretami SVG, wskaźnikiem PTT i siedmiosegmentową częstotliwością; dolny panel z menu kanałów, dialogiem, archiwum albo przejęciem przez Mantisa.
- **Kanały**:
  - `140.85` — CAMPBELL, ROY (pułkownik / dowódca)
  - `140.96` — MEI LING (zapis / kody)
  - `141.12` — OTACON (technologia / kod)
  - `141.52` — NASTASHA ROMANENKO (analiza / bezpieczeństwo)
  - `140.48` — INFORMANT (nieznany informator; odblokowywany po pierwszym przejęciu przez Mantisa)
- **Archiwum artykułów** — zintegrowane z CODEC i bramką. Zawiera motto i wybrane teksty ze starej strony domowej (sekcja JAVA):

  - `Print() vs Println() - Go deep, you won't regret that.` (Medium)
  - `Archiving persistence in Java using 40 lines of code [Black-Hat Java #1]` (Medium)

  Artykuły są zdefiniowane w `public/js/content/articles.js`; linki otwierają się w nowej karcie. W CODEC archiwum jest dostępne z menu (`ARCHIWUM ARTYKUŁÓW`) albo klawiszem `A`, a `Esc` / przycisk wraca do menu kanałów.
- **Psycho Mantis przejmuje CODEC** — nie ma osobnego popupu ani nakładki: `.codec` dostaje stan `.is-hijacked` z animacją zakłócenia (RGB shift, magenta/fiolet, scanline, drgające pasy), portret kontaktu zmienia się w Mantisa, Snake zostaje przebarwiony, częstotliwość i wskaźnik PTT szaleją, a treść interakcji pojawia się w dolnym panelu terminala. Interakcje:
  1. `mantis-clipboard` — podmienia schowek na ASCII-art „Psycho Mantis was Here”; przy zablokowanym schowku pokazuje przycisk gestu i komunikat.
  2. `mantis-key-rotate` — pokazuje stary klucz, po zatwierdzeniu generuje nowy z animacją scramble (losowe znaki Base64 → nowy klucz); zmienia tylko pamięć sesji, **nie dotyka schowka**.
  3. `mantis-mind-read` — mówi o ekranie, języku i godzinie; po animacji przejęcia na chwilę lustrzanie odbija CODEC (`scaleX(-1)`).
  4. `mantis-redirect` — przekierowuje na stronę główną (`/`).
- **Bez zewnętrznych zasobów** — zero frameworków, zależności runtime, trackerów i zewnętrznych fontów. Portrety to lokalne pliki SVG, dźwięk powstaje w Web Audio, stan w `localStorage`.

> Fanowski, nieoficjalny projekt. Metal Gear Solid © Konami. Brak powiązań z Konami.

## Sterowanie

| Kontekst | Klawiatura | Dotyk / mysz |
|---|---|---|
| Bramka | `Enter` / `Spacja` start bootowania; `A` archiwum | przycisk „INICJUJ POŁĄCZENIE”, „ARCHIWUM ARTYKUŁÓW” |
| Boot | `Esc` pomija intro | przycisk „POMIŃ INTRO” |
| Menu kanałów | `↑` / `↓`, `Home` / `End`, `Enter` / `Spacja`; `A` archiwum | kliknięcie kanału lub „ARCHIWUM ARTYKUŁÓW” |
| Rozmowa | `Enter` / `Spacja` pomija pisanie i przechodzi dalej, `Esc` rozłącza | kliknięcie panelu / `DALEJ`, wybór odpowiedzi |
| Wybór odpowiedzi | `↑` / `↓`, `Enter`, `1`–`9` | kliknięcie odpowiedzi |
| Archiwum | `Tab` po linkach, `Enter` otwiera, `Esc` wraca | kliknięcie artykułu / „WRÓĆ DO MENU” |
| Psycho Mantis | `Enter` / `Spacja` zatwierdza, `Esc` zamyka | przyciski akcji |
| Audio | `AUDIO ON/OFF` w HUD (zapamiętywane w `localStorage`) | ten sam przycisk |

Stan i czas:

- `localStorage` (`codec.state.v3`) zapisuje: `muted`, `visits`, `completedCalls`, `flags` (w tym `keyRewrittenByMantis`), `mantisTotal`, `mantisLastAt`, `mantisCallMark`, `mantisSeen`, `unlocked`, `autoCallDone`, `lastChannel`, `informantNoticePending`.
- Starsze zapisy z `deepthroat` / `deepthroatNoticePending` są automatycznie migrowane w `core/state.js` do `informant` / `informantNoticePending`.
- Klucz nigdy nie jest zapisywany w `localStorage`; po odświeżeniu generuje się od nowa.
- Reset postępu: `window.__CODEC__.reset()` w konsoli lub usunięcie `codec.state.v3` z `localStorage`.
- Pierwsza rozmowa z Campbellem startuje automatycznie ok. 650 ms po wejściu do terminala (chyba że wejście nastąpiło przez archiwum z bramki).
- Pierwsza interwencja Mantisa następuje po pierwszej zakończonej rozmowie i odblokowuje INFORMANTA; kolejne wracają po 42 s bezczynności lub po rozmowach (cooldown 45 s, ≥ 2 rozmowy, losowanie 72%).
- `DALEJ` i panel dialogu mają zabezpieczenie przed podwójnym przewinięciem: drugi kliknięcie z `event.detail > 1` jest ignorowane, przycisk nie propaguje kliknięcia do panelu, fokus jest zdejmowany przy ukrywaniu przycisku, a `_advance()` ma krótką blokadę (140 ms). Przytrzymany `Enter`/`Spacja` nie powtarza akcji.

## Struktura

```
public/
  index.html
  .nojekyll
  css/
    tokens.css      # zmienne kolorów, typografii, odstępów, czasu
    base.css        # reset, HUD, CRT overlay, bramka, [hidden], fokus
    boot.css        # terminal startowy i przycisk archiwum na bramce
    codec.css       # layout CODEC, portrety, menu, dialog, archiwum, 7-segment
    mantis.css      # przejęcie CODEC przez Psycho Mantisa (.is-hijacked)
  js/
    main.js         # spina stan, audio, boot, codec, mantisa, silnik interakcji
    core/
      audio.js          # proceduralne dźwięki Web Audio
      boot.js           # sekwencja bootowania i pomijanie Esc
      clipboard.js      # Clipboard API + fallback execCommand
      codec.js          # maszyna stanów CODEC, dialogi, archiwum, hijack, klawiatura
      frequency.js      # render siedmiosegmentowy
      interactions.js   # rejestr / kolejka / cooldowny Psycho Mantisa
      keygen.js         # 24 losowe bajty → Base64 (32 znaki)
      mantis-ui.js      # sesja przejęcia i treść w panelu hijack
      signal-meter.js   # wskaźnik PTT
      state.js          # localStorage, wartości domyślne, migracja IDs
      typewriter.js     # efekt pisania
      util.js           # helpery DOM, clamp, sleep, scrambleText
    content/
      articles.js       # motto, intro, grupy artykułów i kontakt
      characters/
        index.js
        campbell.js
        mei-ling.js
        otacon.js
        nastasha.js
        informant.js
      interactions/
        index.js
        mantis-clipboard.js
        mantis-key-rotate.js
        mantis-mind-read.js
        mantis-redirect.js
  assets/
    portraits/
      snake.svg campbell.svg mei-ling.svg otacon.svg nastasha.svg informant.svg mantis.svg
scripts/
  sync-pages.mjs        # kopiuje public/ do lokalnego klonu c0dew3ll.github.io
wrangler.jsonc
README.md
DESIGN.md
```

## Uruchomienie lokalne

Wymagany jest serwer statyczny wskazujący na `public/` (moduły ES nie działają z `file://`):

```bash
cd public && python -m http.server 8080
# albo
bunx serve public
```

Otwórz `http://localhost:8080`. Do Web Audio potrzebny jest gest użytkownika (bramka). Sprawdzenie składni modułów (opcjonalnie, Bun):

```bash
bun build public/js/main.js --target browser --outfile .qa/main.js
```

## Deployment — dwa adresy, ta sama strona

### 1. Cloudflare Workers + Static Assets (`pawel.maryszczuk.pl`)

- Repozytorium: `c0dew3ll/pawel-maryszczuk`, branch `main`.
- Konfiguracja: `wrangler.jsonc` (`name: pawel-maryszczuk`, `assets.directory: ./public`).
- Workers Builds: build command puste, deploy command `npx wrangler deploy`; push na `main` uruchamia build i publikację.
- Custom domain: `pawel.maryszczuk.pl`; poczta: Cloudflare Email Routing `pawel@maryszczuk.pl` → `pawi133@gmail.com`.

### 2. GitHub Pages (`c0dew3ll.github.io`)

- Osobne repozytorium `c0dew3ll/c0dew3ll.github.io`, branch `master`, publikowane z katalogu głównego przez GitHub Pages.
- Zawartość musi być identyczna z `public/`. Po zmianach w `public/`:

```bash
git clone https://github.com/c0dew3ll/c0dew3ll.github.io.git ../c0dew3ll.github.io
node scripts/sync-pages.mjs ../c0dew3ll.github.io
git -C ../c0dew3ll.github.io add -A
git -C ../c0dew3ll.github.io commit -m "Sync CODEC site from pawel-maryszczuk"
git -C ../c0dew3ll.github.io push origin master
```

`scripts/sync-pages.mjs` czyści stary katalog (poza `.git` i `.gitignore`) i kopiuje `public/` łącznie z `.nojekyll`. Publiczne linki Medium i pozostałe zasoby są względne, więc strona działa pod oboma korzeniami. `canonical` pozostaje wskazaniem na `https://pawel.maryszczuk.pl/`.

## Dodawanie treści

### Nowa postać

Utwórz plik w `public/js/content/characters/` i zarejestruj go w `index.js`:

```js
export const myContact = {
  id: 'my-contact',
  frequency: '140.00',
  menuName: 'MOJA POSTAĆ',
  shortName: 'MOJA',
  fullName: 'PEŁNA NAZWA',
  role: 'ROLA // DZIAŁ',
  portrait: 'assets/portraits/moja-postac.svg',
  portraitAlt: 'Portret: Moja Postać',
  start(ctx) { return (ctx.state.visits['my-contact'] || 0) > 0 ? 'repeat' : 'intro'; },
  nodes: {
    intro: {
      lines: [{ who: 'contact', text: (ctx) => `Tekst zależny od stanu: ${ctx.state.key ?? ''}` }],
      choices: [{ text: 'Odpowiedź', next: null }],
    },
    repeat: { lines: [{ who: 'contact', text: 'Kolejna rozmowa.' }] },
  },
};
```

- `who`: `contact`, `snake` lub systemowy.
- `next`: id węzła albo `null` (koniec rozmowy).
- `choices[].effect(ctx)` może zapisać flagę/stan.
- Aby kanał był odblokowany od razu, dodaj `id` do `DEFAULT_UNLOCKED` w `core/state.js`; inaczej dodaj go do `state.unlocked` w interakcji.

### Nowa interakcja Psycho Mantisa

Dodaj plik w `content/interactions/` i wpisz do `INTERACTIONS` w `index.js`:

```js
export default {
  id: 'mantis-example',
  name: 'Nazwa interakcji',
  order: 5,
  navigates: false,
  requires(ctx) { return (ctx.state.completedCalls || 0) >= 1; },
  async run(ctx) {
    const m = ctx.mantis.open({ quote: '...' });
    m.add(/* węzeł DOM */);
    await m.waitForActivate({ label: 'WYKONAJ [ENTER]', hint: '...' });
    await m.waitForDismiss({ autoMs: 3200, label: 'WRACAM DO CODEC [ENTER]' });
    await m.close();
  },
};
```

Interakcje są sortowane po `order` i wybierane cyklicznie według najrzadziej widzianej; `navigates: true` kończy sesję przekierowaniem. `m.open()` samo włącza przejęcie CODEC (`codec.beginHijack()`); nie trzeba tworzyć osobnego overlaya. Treść interakcji trafia do `.hijack-panel` w dolnym panelu terminala, a `.codec.is-hijacked` odpowiada za wygląd i animację.

### Nowe artykuły

Edytuj `public/js/content/articles.js`: `HOME_QUOTE`, `ARCHIVE_INTRO`, `CONTACT_EMAIL`, `ARTICLE_GROUPS` (sekcje z listą `{ title, url, source }`). Po zmianie zsynchronizuj `c0dew3ll.github.io`.

## Testowanie

Brak testów jednostkowych — projekt jest statyczny. Po zmianach warto sprawdzić:

1. `bun build public/js/main.js --target browser --outfile .qa/main.js` (składnia i importy).
2. Pełną ścieżkę w przeglądarce (desktop + mobile): bramka → boot (bez schowka) → auto-rozmowa Campbell → wybory → standby z 5 kanałami → wszystkie rozmowy → `Esc` podczas dzwonienia.
3. Bramkę → `ARCHIWUM ARTYKUŁÓW` → linki Medium → powrót `Esc`; w CODEC: `A` / przycisk archiwum → powrót.
4. Wszystkie interakcje Mantisa: przejęcie CODEC (bez `mantis-layer`), ASCII do schowka + fallback, rotacja klucza bez zmiany schowka, odczyt myśli z lustrem, przekierowanie na `/`.
5. Odporność `DALEJ`: pojedyncze kliknięcie = jedna linia; drugi klik podwójny (`detail > 1`) ignorowany; przytrzymany Enter nie powiela.
6. `prefers-reduced-motion: reduce`, migrację starego stanu z `deepthroat`, brak przewijania w poziomie na 390 × 844 i brak uciętych elementów na 1424 × 805.
