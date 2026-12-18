# CODEC // pawel.maryszczuk.pl

Interaktywny terminal łączności w stylu Codeca z Metal Gear Solid — fanowski hołd dla **pawel.maryszczuk.pl**.

Wejście na stronę to sekwencja: bramka startowa → terminal bootowania (uplink, generowanie klucza, gest schowka) → terminal CODEC z pięcioma kanałami rozmów, wyborami w dialogach, syntezowanym dźwiękiem i easter eggami Psycho Mantisa.

## Co jest na stronie

- **Bramka startowa** — `Zainicjuj uplink. Wygeneruj klucz. Odbierz sygnał.` Enter, spacja lub kliknięcie rozpoczynają bootowanie (gest użytkownika odblokowuje Web Audio i schowek).
- **Boot terminala** — animowany skrypt `wlan0` / `openssl` / `nc -lu 14085`, generowanie 32-znakowego klucza (24 losowe bajty → Base64) i bramka `xclip -selection clipboard < ~/.codec.key`. Intro można pominąć klawiszem `Esc`.
- **CODEC** — górny panel z portretami (SVG), wskaźnikiem PTT i siedmiosegmentową częstotliwością; dolny panel z menu kanałów lub dialogiem.
- **Cztery podstawowe kanały**:
  - `140.85` — CAMPBELL, ROY (pułkownik / dowódca)
  - `140.96` — MEI LING (zapis / kody)
  - `141.12` — OTACON (technologia / kod)
  - `141.52` — NASTASHA ROMANENKO (analiza / bezpieczeństwo)
- **Kanał ukryty** — `140.48` DEEPTHROAT odblokowuje się po pierwszej wizycie Psycho Mantisa.
- **Dialogi** — polskie teksty, drzewka wyborów, zależność od stanu (pierwsza / kolejna rozmowa, pierwsze 6 znaków klucza w rozmowie z Mei Ling, zapis postępu).
- **Psycho Mantis** — cztery interakcje:
  1. `mantis-clipboard` — podmienia schowek na ASCII-art „Psycho Mantis was Here”.
  2. `mantis-key-rotate` — pokazuje stary klucz i wymusza wygenerowanie nowego (nowy trafia do schowka).
  3. `mantis-mind-read` — żartuje z rozmiaru ekranu, języka przeglądarki i godziny; w pełnej animacji lustrzanie odbija terminal.
  4. `mantis-redirect` — przekierowuje z powrotem na stronę główną (`/`).
- **Bez zewnętrznych zasobów** — zero frameworków, zero zależności runtime, zero trackerów, zewnętrznych fontów i analityki. Portrety to lokalne pliki SVG, dźwięk powstaje w Web Audio, stan w `localStorage`.

> Fanowski, nieoficjalny projekt. Metal Gear Solid © Konami. Brak powiązań z Konami.

## Sterowanie

| Kontekst | Klawiatura | Dotyk / mysz |
|---|---|---|
| Bramka | `Enter`, `Spacja` | przycisk „INICJUJ POŁĄCZENIE” |
| Boot | `Esc` pomija intro; `Enter` na bramce kopiowania | przycisk „POMIŃ INTRO”, przycisk „SKOPIUJ KLUCZ DO SCHOWKA” |
| Wybór kanału | `↑` / `↓`, `Home` / `End`, `Enter` / `Spacja` | kliknięcie kanału lub `DALEJ` |
| Rozmowa | `Enter` / `Spacja` pomija efekt pisania i przechodzi dalej, `Esc` rozłącza | kliknięcie panelu dialogu / `DALEJ`, wybór odpowiedzi |
| Wybór odpowiedzi | `↑` / `↓`, `Enter`, klawisze `1`–`9` | kliknięcie odpowiedzi |
| Psycho Mantis | `Enter` / `Spacja` zatwierdza, `Esc` zamyka | przyciski akcji |
| Audio | przycisk `AUDIO ON/OFF` w HUD (zapamiętywany) | ten sam przycisk |

Stan i czas:

- `localStorage` (`codec.state.v3`) zapisuje: `muted`, `visits`, `completedCalls`, `flags`, `mantisTotal`, `mantisLastAt`, `mantisCallMark`, `mantisSeen`, `unlocked`, `autoCallDone`, `lastChannel`, `deepthroatNoticePending`.
- Klucz **nigdy** nie jest zapisywany w `localStorage` — żyje tylko w pamięci sesji (po odświeżeniu generuje się od nowa).
- Reset postępu: `window.__CODEC__.reset()` w konsoli lub usunięcie `codec.state.v3` z `localStorage`.
- Pierwsza rozmowa z Campbellem startuje automatycznie ok. 650 ms po wejściu do terminala.
- Psycho Mantis po raz pierwszy włącza się po zakończeniu pierwszej rozmowy (i odblokowuje Deepthroata). Później może wrócić po 42 s bezczynności lub po zakończeniu rozmów (cooldown 45 s, losowanie 72% po co najmniej dwóch rozmowach od ostatniego najścia).

## Struktura

```
public/
  index.html
  css/
    tokens.css      # zmienne kolorów, typografii, spacingu, czasu
    base.css        # reset, HUD, CRT overlay, bramka, przyciski, [hidden]
    boot.css        # terminal startowy i bramka schowka
    codec.css       # layout CODEC, portrety, miernik, 7-segment, menu, dialog
    mantis.css      # overlay Psycho Mantisa
  js/
    main.js         # spina stan, audio, boot, codec, mantis, silnik interakcji
    core/
      audio.js      # proceduralne dźwięki Web Audio
      boot.js       # sekwencja bootowania i bramka gestu
      clipboard.js  # Clipboard API + fallback execCommand
      codec.js      # maszyna stanów CODEC, dialogi, wybory, klawiatura
      frequency.js  # render siedmiosegmentowy
      interactions.js # rejestr / kolejka / cooldowny Psycho Mantisa
      keygen.js     # 24 losowe bajty → Base64 (32 znaki)
      mantis-ui.js  # sesja overlaya Mantisa
      signal-meter.js # wskaźnik PTT
      state.js      # localStorage i wartości domyślne
      typewriter.js # efekt pisania
      util.js       # helpery DOM, clamp, sleep
    content/
      characters/
        index.js    # rejestr postaci
        campbell.js
        mei-ling.js
        otacon.js
        nastasha.js
        deepthroat.js
      interactions/
        index.js
        mantis-clipboard.js
        mantis-key-rotate.js
        mantis-mind-read.js
        mantis-redirect.js
  assets/
    portraits/
      snake.svg
      campbell.svg
      mei-ling.svg
      otacon.svg
      nastasha.svg
      deepthroat.svg
      mantis.svg
wrangler.jsonc
README.md
DESIGN.md
```

## Uruchomienie lokalne

Wymagany jest dowolny serwer statyczny wskazujący na `public/` (moduły ES nie działają z `file://`):

```bash
cd public && python -m http.server 8080
# albo
bunx serve public
```

Otwórz `http://localhost:8080`. Do działania schowka i Web Audio zalecany jest `localhost` / HTTPS oraz gest użytkownika. Projekt nie ma zależności npm ani kroku build.

Sprawdzenie składni modułów (opcjonalnie, Bun):

```bash
bun build public/js/main.js --target browser --outfile .qa/main.js
```

## Deployment (Cloudflare Workers + Static Assets)

- Repozytorium: `c0dew3ll/pawel-maryszczuk`, branch produkcyjny `main`.
- Konfiguracja: `wrangler.jsonc` — `name: pawel-maryszczuk`, `assets.directory: ./public`, brak buildu.
- Workers Builds: build command puste, deploy command `npx wrangler deploy`.
- Custom domain: `pawel.maryszczuk.pl`.
- Ręczny deploy: `npx wrangler deploy` (z katalogu repo).

## Poczta

Cloudflare Email Routing: `pawel@maryszczuk.pl` → `pawi133@gmail.com`.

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

- `who`: `contact` (postać), `snake` lub `system`.
- `next`: id węzła albo `null` (koniec rozmowy).
- `choices[].effect(ctx)` może zapisać flagę/stan.
- Aby kanał startował od razu odblokowany, dodaj `id` do `DEFAULT_UNLOCKED` w `core/state.js`; inaczej dodaj go do `state.unlocked` w kodzie interakcji.

### Nowa interakcja Psycho Mantisa

Dodaj plik w `content/interactions/` i wpisz do `INTERACTIONS` w `index.js`:

```js
export default {
  id: 'mantis-example',
  name: 'Nazwa interakcji',
  order: 5,
  navigates: false, // true, jeśli akcja opuszcza stronę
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

Interakcje są sortowane po `order`, wybierane cyklicznie według najrzadziej widzianej, a `navigates: true` kończy sesję przekierowaniem.

## Testowanie

Brak testów jednostkowych — projekt jest w całości statyczny. Po zmianach warto sprawdzić:

1. `bun build public/js/main.js --target browser --outfile .qa/main.js` (składnia i importy).
2. Pełną ścieżkę w przeglądarce (desktop + mobile): bramka → boot → kopiowanie klucza → auto-rozmowa Campbell → wybory → ekran standby z 5 kanałami → wszystkie rozmowy → `Esc` podczas dzwonienia → interakcje Mantisa (`__CODEC__.trigger('mantis-clipboard')`, `'mantis-key-rotate'`, `'mantis-mind-read'`, `'mantis-redirect'`).
3. Tryb `prefers-reduced-motion: reduce` oraz blokadę schowka (fallback przycisku gestu).
4. Brak przewijania w poziomie na 390 × 844 i brak uciętych elementów na 1424 × 805.
