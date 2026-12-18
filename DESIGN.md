# CODEC // pawel.maryszczuk.pl — DESIGN.md

## 1. Kierunek

Fosforyzowany terminal CRT zamiast klasycznego landing page’a: bramka startowa, bootowanie uplinku i terminal CODEC w klimacie Metal Gear Solid. Estetyka opiera się na zieleni fosforu, scanline’ach, siedmiosegmentowych odczytach i portretach SVG. Psycho Mantis nie otwiera osobnego okna — **przejmuje działający terminal CODEC**: zmienia paletę na magenta/fiolet, podmienia portret kontaktu, rozjeżdża sygnał i wstrzykuje swoją treść do dolnego panelu.

Strona jest również stroną domową z archiwum artykułów: te same pliki `public/` są publikowane na `pawel.maryszczuk.pl` (Cloudflare) i `c0dew3ll.github.io` (GitHub Pages). Archiwum jest dostępne z bramki oraz z menu CODEC.

## 2. Paleta

Wszystkie kolory w `public/css/tokens.css`:

| Token | Wartość | Zastosowanie |
|---|---|---|
| `--bg-0` | `#010302` | tło aplikacji |
| `--bg-1` | `#020805` | tło sekcji i paneli |
| `--bg-panel` | `#04110b` | ramki portretów, panele |
| `--bg-raised` | `#06190f` | podniesione powierzchnie |
| `--green` | `#4ff08a` | główny akcent, cyfry, obramowania aktywne |
| `--green-bright` | `#cbffdc` | najjaśniejszy tekst akcentowy |
| `--green-mid` | `#2aa75d` | meta, statusy |
| `--green-dim` | `#175a37` | linie, nieaktywne elementy |
| `--green-faint` | `#0c2a1c` | tła podświetleń |
| `--line` | `#1b4a30` | obramowania zaznaczeń i paneli |
| `--line-dim` | `#0f2a1c` | subtelne obramowania i separator HUD |
| `--text` | `#c8d3cc` | tekst podstawowy |
| `--text-bright` | `#eef7f0` | tekst dialogów i nagłówków |
| `--text-dim` | `#95a79c` | opisy pomocnicze |
| `--text-faint` | `#73887c` | podpowiedzi, metadane |
| `--glow` | `rgba(79,240,138,.35)` | poświata zieleni |
| `--glow-strong` | `rgba(79,240,138,.65)` | mocniejsza poświata |
| `--mantis` | `#ff3d8b` | akcent przejęcia |
| `--mantis-2` | `#a34dff` | drugi akcent |
| `--mantis-bg` | `#08020c` | tło przejętego panelu |
| `--font-mono` | Cascadia Mono, SFMono, Consolas… | interfejs, terminal |
| `--font-ui` | system-ui, Segoe UI, Helvetica… | dialogi i opisy |

`color-scheme: dark` jest ustawione globalnie. W stanie `.codec.is-hijacked` nadpisywane są zmienne `--green*`, `--line*`, `--text*`, `--glow*` na wartości magenta/fiolet, dzięki czemu cały terminal (cyfry, PTT, obramowania, tła paneli) zmienia motyw bez duplikowania reguł. Sukcesy (nowy klucz, „✓ SCHOWEK NADPISANY”) pozostają zielone dla kontrastu semantycznego.

## 3. Typografia

- Mono: `Cascadia Mono`, `SFMono-Regular`, `Consolas`, `Liberation Mono`, monospace.
- UI/dialogi: `system-ui`, `Segoe UI`, `Helvetica Neue`, `Arial`, sans-serif.
- Tytuł bramki: `clamp(4.2rem, 14vw, 9rem)`, waga 700, `letter-spacing: .14em`.
- Tekst dialogu: `clamp(16px, 1.6vw, 20px)`, `line-height: 1.58`, max 68ch.
- Tytuł przejęcia (`.hijack__title`): `clamp(15px, 1.6vw, 20px)`, `letter-spacing: .12em`, chromaticzny cień `2px 0 #ff3d8b` i `-2px 0 #a34dff`.
- Cytat przejęcia (`.hijack__quote`): `clamp(16px, 1.5vw, 19px)`, `line-height: 1.5`.
- ASCII (`.mantis__ascii`): `clamp(9px, .78vw, 11px)`, `line-height: 1.22`, `white-space: pre`; mobile `7px`, `padding: 8px`.
- Etykiety i metadane: 9–12px, uppercase, `letter-spacing` 0.08–0.3em.

## 4. Layout i breakpointy

- HUD 42px; aplikacja `.app`: `grid-template-rows: 42px minmax(0, 1fr)`, `height: 100dvh`, `overflow: hidden`.
- Bramka: `display: grid; place-items: center; overflow-y: auto`; panel `min(680px, 100%)`; przycisk startu i przycisk `[ A ] ARCHIWUM ARTYKUŁÓW` (`min-height: 44px`, na mobile pełna szerokość).
- Boot: kolumna `min(980px, 100%)`, nagłówek TTY + `POMIŃ INTRO [ESC]`, log `flex: 1` z własnym przewijaniem, status. Brak bramki kopiowania do schowka i brak `.boot__controls`.
- CODEC: `display: grid; grid-template-rows: minmax(0, 1fr) minmax(0, 1.08fr)`; padding `clamp(10px, 1.7vw, 22px) clamp(12px, 2.4vw, 30px) clamp(8px, 1.2vh, 14px)`.
  - Górne pasmo: portret kontaktu | PTT + miernik + 7-segment + status | portret Snake’a.
  - Dolne pasmo: `max-width: 980px`; `.dialogue-box` z paddingiem `clamp(10px, 1.4vw, 16px) clamp(14px, 2.6vw, 30px)` i `overflow-y: auto`. Mieści 5 kanałów + wiersz archiwum + notatkę na 1424 × 805 (348/348), na mobile 390 × 844 również bez przewijania (378/378).
  - Wiersze kanałów: 40px (mobile 44px), padding 7px 12px (mobile 8px 10px); wiersz `.archive-entry` taki sam jak kanał, z przerywaną ramką.
  - `.dialogue-box` zawiera kolejno: `.channel-menu`, `.call-panel`, `.hijack-panel`, `.archive-panel`; wszystkie poza aktywnym są ukrywane atrybutem `hidden` (globalne `[hidden] { display: none !important; }`).
- Breakpointy:
  - `≤ 820px`: ciaśniejszy CODEC, mniejszy środek, ukryte role kanałów, dotykowe wiersze 44px, kompaktowe archiwum (bez intro, mniejsze paddingi linków).
  - `≤ 720px`: HUD chowa środek; `.hijack__labels` węższe; przyciski Mantisa pełnej szerokości.
  - `≤ 420px`: zwężone menu (70px kolumna częstotliwości), ukryty podtytuł menu, mniejsza typografia podpowiedzi.
  - `(max-height: 620px) and (min-width: 821px)`: mniejsze portrety.
- `.hijack-panel` i `.archive-panel` żyją wewnątrz `.dialogue-box`; nie ma `.mantis-layer` ani `position: fixed`. Dzięki temu zrzut przejęcia jest naturalnie przewijalny i dostępny na mobile, a `scaleX(-1)` działa na całym terminalu.

## 5. Komponenty i stany

### Bramka
- Meta, tytuł `CODEC`, podtytuł, linia z kwadratem, przycisk `[ ENTER ] INICJUJ POŁĄCZENIE`, podpowiedź „Gest użytkownika odblokowuje audio.”, przycisk `[ A ] ARCHIWUM ARTYKUŁÓW`, disclaimer.
- Stany: hover, focus-visible (globalny outline 2px `--green-bright`, offset 3px), aktywny. `A` na bramce lub klik przycisku archiwum woła `codec.showStandby({ focus:false })` + `codec.openArchive()` bez uruchamiania auto-rozmowy.

### Boot
- Kroki: `uname -srm`; `ip link show wlan0`; `sudo ip link set wlan0 up` + hasło; `sudo iw dev wlan0 connect FOXHOUND-14085`; `sudo iw dev wlan0 link`; `sudo dhclient -1 wlan0`; `openssl rand -base64 24 | tee ~/.codec.key` + wygenerowany klucz; `chmod 600 ~/.codec.key`; `nc -lu 14085` + `listening` + `incoming carrier detected...`.
- Brak `xclip`, brak `boot-gate`, brak wymuszania gestu schowka. Gest z bramki wystarcza do odblokowania AudioContext.
- Typy linii: `.term-line--cmd` (jasne), `--out` (szare), `--key` (zielone, pogrubione, poświata), `--ok`. Kursor `.term-cursor` (`@keyframes blink`).
- `Esc` / przycisk pomijają intro; wyjście `crt-off` 360ms (reduced: natychmiast), z zabezpieczeniem przed dwukrotnym `onComplete`.

### CODEC — górne pasmo
- `.portrait-frame`: 4/5, `width: min(100%, clamp(170px, 28vh, 320px))`, scanline’y, `.scan-sweep`; podgląd w standby `opacity .34`, połączenie `opacity .78`, mówiący `opacity 1` + zielona ramka.
- `.level-meter` (11 słupków, tryby `idle/ring/connected/speaking/corrupted`), `.freq-display` (7-segment), `.freq-meta` (`STANDBY`, `CONNECTED`, `ARCHIVE`, `SIGNAL HIJACKED`, `CALL ENDED`…).
- W przebiegu `DALEJ`: `.btn-advance` ma `preventDefault` + `stopPropagation`; `.dialogue-box` ignoruje kliknięcia w przyciski/linki oraz `event.detail > 1`; `_advance()` ma blokadę 140 ms; przycisk traci fokus przy ukrywaniu; `event.repeat` dla Enter/Spacji jest ignorowany. Pojedynczy klik = jedna linia, podwójny klik = nadal jedna linia.

### CODEC — menu i archiwum
- `.channel[role=option]`: 3 kolumny (freq, nazwa + badge `NOWY` dla INFORMANTA, rola); `aria-selected`, `tabindex`, focus; strzałki / Home / End.
- `.archive-entry` (pod listą): `[ ART ] ARCHIWUM ARTYKUŁÓW`, meta `ARTYKUŁY // MEDIUM`; klik lub `A` otwiera archiwum; Enter na przycisku działa natywnie.
- Archiwum (`#archive-panel`): nagłówek `ARCHIWUM ARTYKUŁÓW` + `DOKUMENTY // MEDIUM`; motto (`HOME_QUOTE` z prefixem `>`), intro, sekcje (`ARTICLE_GROUPS`, obecnie `JAVA` z dwoma linkami Medium otwieranymi w nowej karcie), stopka z `pawel@maryszczuk.pl` i przyciskiem `WRÓĆ DO MENU [ESC]`.
- `openArchive()`: chowa menu/panel rozmowy/hijack, ustawia częstotliwość `---.--`, status `ARCHIVE`, podpowiedź „ESC — POWRÓT DO MENU · TAB / ENTER — OTWÓRZ ARTYKUŁ”, fokus na pierwszym linku; `isStandby()` zwraca `false`, więc Mantis nie przerwie czytania; `closeArchive()` przywraca podgląd, fokus i podpowiedzi, ramuje idle.
- Na mobile `.archive__intro` jest ukryte i zmniejszone są odstępy, żeby oba linki były widoczne po otwarciu; stopka z przyciskiem powrotu jest osiągalna przez przewinięcie `.dialogue-box`.

### Psycho Mantis — przejęcie CODEC
- `MantisUI.open()` woła `codec.beginHijack()`: dodaje `.is-hijacked` i `.is-hijack-enter` na `#codec-screen`, ukrywa menu/rozmowę/archiwum, pokazuje `#hijack-panel` w `.dialogue-box`, podmienia portret kontaktu na `assets/portraits/mantis.svg`, caption na `PSYCHO MANTIS`, ustawia `SIGNAL HIJACKED`, częstotliwość `140.85`, meter `corrupted`.
- `.codec.is-hijacked` nadpisuje zmienne kolorów, tło `.dialogue-box`, ramki i scanline’y portretów; `.portrait-col--snake .portrait-img` dostaje `hue-rotate(190deg)` (zielony → róż/magenta). HUD dostaje stan `.app.is-interrupted` (magenta brand/freq/button).
- Animacja wejścia: `@keyframes codec-hijack 640ms steps(6)` (RGB shift, brightness, skew, translate). Warstwy `::before` (przesuwane scanline’y) i `::after` (pasy zakłóceń) mają `pointer-events: none`, `z-index: 7`, `mix-blend-mode: screen`. `.hijack.is-entering` dodaje `hijack-content-in 280ms`.
- Zawartość `.hijack`: nagłówek `.hijack__head` (kicker `PSYCHIC INTERFERENCE // SIGNAL HIJACKED`, tytuł `PSYCHO MANTIS`, sensory), cytat `.hijack__quote`, `.hijack__body` (akapity, ASCII, klucze, terminal, statusy), `.hijack__actions` (przycisk + hint/esc).
- Klasy treści: `.mantis__line`, `.mantis__ascii` (overflow-x auto), `.mantis__key` / `.is-new` (zielona), `.mantis__terminal`, `.mantis__status` / `.is-pending`, `.mantis-btn`, `.mantis__hint`, `.mantis__esc`, `.mantis__prompt`.
- Interakcje:
  - Clipboard: ASCII trafia do schowka; status `✓ SCHOWEK NADPISANY...`; fallback `waitForActivate` + `is-pending`; auto-zamknięcie 4200 ms.
  - Key rotate: stary klucz + terminal; po Enter stare wiersze są ukrywane, nowy klucz jest losowany w pamięci sesji i animowany `scrambleText` (1150 ms, w reduced motion natychmiast), status `✓ KLUCZ ZMIENIONY — SCHOWEK NIETKNIĘTY`; flaga `keyRewrittenByMantis`; **brak `ctx.copy`**.
  - Mind read: tekst o ekranie/języku/godzinie; po 650 ms dodawany `.is-mirrored` (`scaleX(-1)`, przejście 420 ms), zdejmowany po 1600 ms; reduced motion bez lustra; auto 4300 ms.
  - Redirect: komunikat + `sleep(1150)` + `location.assign('/')`.
- Zamknięcie: `MantisUI.close()` / `closeImmediate()` czyści sesję i panel, `codec.endHijack()` zdejmuje klasy, przywraca meter; `setInterrupted(false)` woła `showStandby()` z notatką `POŁĄCZENIE ZAKŁÓCONE // PSYCHO MANTIS` i ewentualnym komunikatem o INFORMANCIE. Otwarcie kolejnej sesji podczas aktywnego przejęcia tylko podmienia treść panelu.

### HUD, CRT, audio
- HUD: brand `CODEC`, separator `//`, aktywna częstotliwość, środek `TACTICAL LINK TERMINAL` (ukrywany ≤ 720px), `AUDIO ON/OFF` (`aria-pressed`, zapis `muted`).
- `.crt-overlay`: stały `repeating-linear-gradient` 4px + winieta; `z-index: 60`, `pointer-events: none`.
- Audio: `core/audio.js` — oscylatory dla blipów, dzwonka, chirp, keygena, glitcha; szum dla statyki (`staticBurst`), master 0.55, mute w `localStorage`; brak AudioContext = no-op. `unlock()` przy geście na bramce. Mantis: `staticBurst` + `glitch` przy otwarciu, `keygen` po rotacji klucza.

### Portrety SVG
- 7 plików 240 × 300 w `public/assets/portraits/`: `snake`, `campbell`, `mei-ling`, `otacon`, `nastasha`, `informant`, `mantis`.
- Wspólne wzory scanline/kropki/winieta; cechy: Snake opaska, Campbell beret + gwiazda + wąs, Mei Ling długa grzywka, Otacon okulary, Nastasha headset, Informant kaptur + wizjer (dawniej Deepthroat), Mantis blada maska + magenta oczy + filtr.
- Portret Mantisa jest używany zarówno w jego kanale (nazwa pliku `mantis.svg`), jak i w przejęciu CODEC.

## 6. Ruch i czas

- Tokeny: `--dur-fast: 120ms`, `--dur-med: 220ms`, `--dur-slow: 420ms`, `--ease: cubic-bezier(.2,.7,.2,1)`.
- Boot: wpisywanie 2 znaki / 15 ms, przerwy 130/95/110 ms, 420 ms przed zakończeniem, `crt-off` 360 ms; reduced motion: natychmiastowe kroki, `onComplete` bez animacji.
- CODEC: auto-rozmowa 650 ms, dzwonienie 1350 ms (reduced 320 ms), typewriter 46 cps (reduced natychmiast), koniec rozmowy 820 ms (reduced 160 ms), `crt-in` 420 ms steps(6), jitter częstotliwości 2 × 180 ms.
- Przejęcie Mantisa: `codec-hijack` 640 ms steps(6), `hijack-content-in` 280 ms, pętle tła `hijack-scan` 2.2 s / `hijack-bars` 1.7 s (krokowo); `scrambleText` 1150 ms; mirror 650 ms → 1600 ms; auto-zamknięcia 4200/4300 ms.
- `prefers-reduced-motion: reduce`: globalne skrócenie animacji/transycji do 0.01 ms w `base.css`; w JS: typewriter natychmiast, krótsze dzwonienie/koniec, brak jittera, brak lustra, brak scramble (klucz od razu), brak scan-sweep; pętle `hijack-*` redukują się do jednej klatki.
- Brak przewijania dokumentu; wewnętrzny scroll mają tylko `.dialogue-box` (`.archive-panel`, długie przejęcia) oraz log boota.

## 7. Przepływ i stan

```
gate ──(Enter/klik)──▶ boot ──(auto / Esc)──▶ standby
  │                                              │
  └─(A / ARCHIWUM)──▶ archive ◀──(A / przycisk)──┤
                                                 ├─(Enter/klik kanał)──▶ ringing ──▶ dialogue ──▶ ended ──▶ standby
                                                 └─(Mantis)──▶ codec.is-hijacked + hijack-panel ──▶ standby
                                                                                    └─(redirect)──▶ gate
```

- `localStorage` klucz `codec.state.v3`; domyślnie odblokowane: `campbell`, `mei-ling`, `otacon`, `nastasha`. Pierwsza interwencja Mantisa dodaje `informant` i ustawia `informantNoticePending`, konsumowane w najbliższym `showStandby()` (notatka o nowej częstotliwości).
- Migracja: `unlocked`, `visits`, `lastChannel` mapują `deepthroat` → `informant`; `deepthroatNoticePending` → `informantNoticePending`; stary klucz pola jest usuwany przy zapisie.
- `mantisSeen` i `mantisCallMark` sterują wyborem interakcji (najmniej widziana, sortowanie po `order`); `mantisTotal`, `mantisLastAt` — cooldown.
- Klucz sesyjny: 24 losowe bajty → Base64 (32 znaki); nie jest zapisywany; `flags.keyRewrittenByMantis` zapisuje fakt rotacji bez przechowywania klucza.
- Schowek: zapisuje wyłącznie interakcja `mantis-clipboard` (ASCII) po geście/pozwoleniu; boot i rotacja klucza nie wywołują `clipboard.writeText`.

## 8. Dostępność

- `lang="pl"`, regiony `header`/`main`/`section`, nagłówki: bramka `h1`, archiwum `h2` + `h3` grup, które są prawdziwymi elementami DOM w panelu (nie tylko tekstem dekoracyjnym).
- `aria-live`: `#sr-status` (`role="status"`, polite) ogłasza linie, otwarcie archiwum, powrót i przejęcie; `#boot-status` polite; `#boot-log` `role="log"` z `aria-live="off"`.
- Lista kanałów: `role=listbox`, przyciski `role=option`, `aria-selected`, `tabindex` zarządzany; archiwum jest zwykłym przyciskiem poza listą, więc Tab i Enter działają naturalnie. Linki artykułów mają `target="_blank"` i `rel="noopener noreferrer"`.
- Dialog: przyciski wyborów z widocznym skrótem `[1]`, `[2]`, `aria-current`; fokus przenoszony na wybór; `DALEJ` i panel obsługują Enter/Spację; podwójne kliknięcia ignorowane.
- Przejęcie Mantisa nie jest modalem (`aria-modal` usunięte); użytkownik nadal widzi kontekst terminala, a `Esc`/Enter działają globalnie w sesji. Po powrocie fokus wraca na wybrany kanał.
- Fokus widoczny: `:focus-visible { outline: 2px solid var(--green-bright); outline-offset: 3px; }`; cele dotykowe min. 44px w widokach mobilnych (przyciski Mantisa 42px, przycisk audio 30–32px z wyraźnym obrysem).
- Reduced motion respektowane w CSS i JS (sekcja 6).
- Kontrast: jasne teksty `--text-bright`/`--text` na ciemnych tłach; stany zaznaczenia łączą obramowanie, tło i kolor; w przejęciu sukcesy kolorystycznie odcięte od magenta.

## 9. Decyzje i kompromisy

- **Jedno źródło treści, dwa hosty**: `public/` jest źródłem prawdy dla Cloudflare (`pawel.maryszczuk.pl`) i GitHub Pages (`c0dew3ll.github.io`). `scripts/sync-pages.mjs` kopiuje katalog do lokalnego klonu repo `c0dew3ll.github.io`; nie ma automatycznego workflow z powodu braku sekretu cross-repo. `canonical` wskazuje na główną domenę.
- **Mantis w CODEC zamiast popupu**: przejęcie dziedziczy layout terminala, więc jest spójne z resztą, nie tworzy drugiego „ekranu” i lepiej działa z lustrem oraz mobile. Kompromis: długie treści (klucz, archiwum) przewijają się wewnątrz `.dialogue-box`.
- **Klucz bez schowka**: boot tylko generuje i pokazuje klucz (`chmod 600`), a rotacja Mantisa to animowany scramble w pamięci. Schowek jest zarezerwowany dla żartu ASCII, co upraszcza wymagania gestów i nie nadpisuje użytkownikowi danych bez potrzeby.
- **INFORMANT zamiast Deepthroat**: neutralny kryptonim; migracja zachowuje postęp graczy z zapisanym starym id.
- **Ochrona przed podwójnym DALEJ**: `event.detail > 1`, `stopPropagation`, blokada czasowa i zdejmowanie fokusa pokrywają zarówno podwójny klik myszy, jak i syntetyczne/klawiaturowe aktywacje.
- **Brak buildu i zależności**: czyste moduły ES; `bun build` służy tylko do sprawdzenia składni.
- **Debug API**: `window.__CODEC__` udostępnia `state`, `ctx`, `codec`, `engine`, `boot`, `characters`, `interactions`, `startCall(id)`, `trigger(id)`, `openArchive()`, `skipBoot()`, `reset()`.

## 10. Weryfikacja (stan na 2026-12-18)

Lokalnie (Bun.WebView / Chromium, 1424 × 805 oraz 390 × 844 DPR 2, pełna animacja i `prefers-reduced-motion`):

- bramka z przyciskiem archiwum → archiwum z 2 linkami Medium → `Esc`; boot automatyczny bez bramki schowka (schowek z sentinelem pozostał nietknięty, brak `xclip`, klucz 32 znaki) → auto-rozmowa Campbell → wybory → standby z 5 kanałami i wierszem archiwum;
- migracja starego stanu `deepthroat` → `informant` (unlocked, visits, lastChannel, notice);
- wszystkie kanały i dialogi, `Esc` podczas dzwonienia, klawiatura Home/End/strzałki/cyfry, `A` i przycisk archiwum w CODEC;
- przejęcie CODEC przez Mantisa bez `#mantis-layer`: `.is-hijacked`, animacja `codec-hijack` 0.64 s, portret Mantisa, HUD magenta, panel w dolnym oknie; wszystkie 4 interakcje;
- rotacja klucza: zmiana klucza, status, brak zmiany schowka, animacja scramble w pełnym ruchu, układ bez przewijania na desktopie;
- odczyt myśli: `matrix(-1, 0, 0, 1, 0, 0)` po animacji wejścia, powrót do normalnego stanu; przekierowanie na `/`;
- odporność DALEJ: pojedynczy klik = jedna linia, podwójny klik = jedna linia;
- mobile: bramka i menu bez poziomego przewijania, menu 5 kanałów + archiwum mieści się (378/378), przejęcie i rotacja klucza z widocznym przyciskiem, archiwum z oboma linkami i przewijaną stopką;
- brak błędów JS, zasoby wyłącznie lokalne.
