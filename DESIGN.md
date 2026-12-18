# CODEC // pawel.maryszczuk.pl — DESIGN.md

## 1. Kierunek

Fosforyzowany terminal CRT zamiast klasycznego landing page’a: bramka startowa, bootowanie uplinku i terminal CODEC w klimacie Metal Gear Solid. Estetyka opiera się na zieleni fosforu, siatce scanline’ów, siedmiosegmentowych odczytach i portretach rysowanych w SVG. Jedynym pęknięciem tej harmonii jest Psycho Mantis — overlay w magenta/fiolecie, który na chwilę przejmuje cały ekran.

Bohaterem jest **terminal**: najpierw bramka z sygnaturą `CODEC`, potem boot z prawdziwie wyglądającymi komendami, a na końcu ekran rozmowy zamiast tradycyjnej sekcji „hero”. Nie ma przewijanej strony, kart ani stopki — cała interakcja dzieje się w jednym oknie `100dvh`.

## 2. Paleta

Wszystkie kolory w `public/css/tokens.css`:

| Token | Wartość | Zastosowanie |
|---|---|---|
| `--bg-0` | `#010302` | tło aplikacji, najciemniejszy czarny z zielenią |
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
| `--text-faint` | `#73887c` | najsłabsze podpowiedzi, metadane |
| `--glow` | `rgba(79,240,138,.35)` | poświata zieleni |
| `--glow-strong` | `rgba(79,240,138,.65)` | mocniejsza poświata |
| `--mantis` | `#ff3d8b` | akcent Psycho Mantisa |
| `--mantis-2` | `#a34dff` | drugi akcent overlaya |
| `--mantis-bg` | `#08020c` | tło overlaya |

Tryb jasny nie jest częścią tego wydania — `color-scheme: dark` jest ustawione globalnie.

## 3. Typografia

- **Mono / interfejs**: `Cascadia Mono`, `SFMono-Regular`, `Consolas`, `Liberation Mono`, monospace — HUD, boot, etykiety, przyciski, menu kanałów, cyfry, dialogi systemowe.
- **UI / dialogi**: `system-ui`, `Segoe UI`, `Helvetica Neue`, `Arial`, sans-serif — treść wypowiedzi w dymku rozmowy i w overlayu Mantisa.
- Tytuł bramki: `clamp(4.2rem, 14vw, 9rem)`, waga 700, `letter-spacing: .14em`.
- Tytuł Mantisa: `clamp(2.2rem, 6.2vw, 4.6rem)` (mobile `clamp(2rem, 10vw, 3rem)`), z chromaticznym cieniem `3px 0 #ff3d8b` i `-3px 0 #a34dff`.
- Tekst dialogu: `clamp(16px, 1.6vw, 20px)`, `line-height: 1.58`, max 68ch.
- Etykiety i metadane: 9–12px, uppercase, `letter-spacing` 0.08–0.3em.

## 4. Przestrzeń, layout, breakpointy

- HUD: stała wysokość `42px`; lewa strona `CODEC // częstotliwość`, środek `TACTICAL LINK TERMINAL` (ukryty ≤ 720px), prawa `AUDIO ON/OFF`.
- Kafle `.screen-frame { display: contents }`, aplikacja `.app`: `grid-template-rows: 42px minmax(0, 1fr)`, `height: 100dvh`, `overflow: hidden`. Użytkownik nie przewija dokumentu; tylko wewnętrzne panele mogą się przewijać, gdy treść tego wymaga.
- Bramka: `display: grid; place-items: center`; panel `min(680px, 100%)`; padding `clamp(20px, 5vw, 56px)`.
- Boot: kolumna `min(980px, 100%)`; nagłówek TTY + przycisk pomijania, log `flex: 1` z własnym przewijaniem, kontrolki (bramka kopiowania), status.
- CODEC: `display: grid; grid-template-rows: minmax(0, 1fr) minmax(0, 1.08fr)` (wcześniej 1.08/1 — zmienione, by 5 kanałów mieściło się na 805px wysokości), padding `clamp(10px, 1.7vw, 22px) clamp(12px, 2.4vw, 30px) clamp(8px, 1.2vh, 14px)`.
  - Górne pasmo: 3 kolumny `minmax(0,1fr) minmax(150px,.68fr) minmax(0,1fr)` — portret kontaktu, centrum (PTT + miernik + 7-segment + status), portret Snake’a.
  - Dolne pasmo: `max-width: 980px`, `.dialogue-box` z padding `clamp(12px, 1.7vw, 20px) clamp(14px, 2.6vw, 30px)`; lista kanałów 42px wiersze; menu ma 5 pozycji + notatkę.
- Breakpointy:
  - `≤ 820px`: ciaśniejszy CODEC (3 kolumny z mniejszym środkiem, mniejsze cyfry, ukryte role kanałów, mniejsze portrety).
  - `≤ 720px`: HUD chowa środek; overlay Mantisa zmienia się na jedną kolumnę: head → copy → figure → actions, z `overflow-y: auto`.
  - `≤ 420px`: zwężone menu (70px kolumna częstotliwości), ukryty podtytuł menu kanałów, mniejsza typografia podpowiedzi.
  - `(max-height: 620px) and (min-width: 821px)`: niższy HUD treści, mniejsze ramki portretów.
- `.mantis-layer` jest `position: fixed; inset: 0; z-index: 70` — leży **nad** globalnym CRT overlayem (`z-index: 60`), żeby własne scanline’y overlaya nie nakładały się podwójnie na drobny ASCII-art.
- Globalna reguła `[hidden] { display: none !important; }` w `base.css` jest krytyczna: komponenty z `hidden` mają własne `display`, więc bez niej panel rozmowy, przycisk `DALEJ`, overlay „NO SIGNAL” i inne elementy zostawały widoczne.

## 5. Komponenty i stany

### Bramka (`gate-screen`)
- Meta `TACTICAL LINK TERMINAL // NODE 140.85`, tytuł `CODEC`, podtytuł, linia z kwadratowym znacznikiem, przycisk `[ ENTER ] INICJUJ POŁĄCZENIE`, podpowiedź o geście użytkownika, disclaimer.
- Stany: domyślny, hover (poświata), focus-visible (obrys `--green-bright` 2px, offset 3px), aktywny.
- Wejście: Enter / spacja / klik. Bramka znika (`.hidden`), startuje boot i `audio.unlock()`.

### Boot (`boot-screen`)
- Górny pasek: `TTY1 // 80x25 // 9600 8N1` + przycisk `POMIŃ INTRO [ESC]`.
- `.boot__log`: linie `.term-line`, `.term-line--cmd` (zielone), `.term-line--out` (szare), `.term-line--key` (jasne, pogrubione), `.term-line--ok`, `.term-line--warn`.
- `.term-cursor`: migający kursor blokowy (`@keyframes blink`).
- Bramka kopiowania `.boot-gate`: etykieta `xclip -selection clipboard < ~/.codec.key`, meta o wymaganym geście, przycisk `▶ SKOPIUJ KLUCZ DO SCHOWKA [ENTER]`; cały panel ma jeden aktywny przycisk (44px min-height). Po skopiowaniu: linia `[ok] schowek: zapisano klucz (32 znaki)` i komunikat w statusie; przy błędzie wariant `[!]` i komunikat o ręcznym skopiowaniu.
- Wejście: automatyczna sekwencja; `Esc` lub przycisk pomijają; `Enter`/klik na bramce kopiowania wywołuje `ctx.copy(key)` (Clipboard API lub fallback `execCommand('copy')`). Wyjście: animacja `crt-off` 360ms (przy `prefers-reduced-motion` natychmiast).

### CODEC — górne pasmo
- `.portrait-frame`: proporcja 4/5, `width: min(100%, clamp(170px, 28vh, 320px))`, tło `--bg-panel`, obramowanie `--line-dim`, scanline’y w środku (`.scanlines`), przesuwany połysk (`.scan-sweep`).
- Portret `.portrait-img`: domyślnie przygaszony (`opacity .34`, `saturate(.55) brightness(.68)`), w trakcie połączenia `opacity .78`, mówiący `opacity 1` + zielone obramowanie i poświata. Pojawienie się postaci w trybie standby pokazuje przygaszony podgląd wybranego kanału.
- Brak postaci: `.portrait-empty` `[ NO SIGNAL ]` (chowany atrybutem `hidden`).
- `.ptt-label`, `.level-meter` (11 słupków, `clip-path` skośny, animacja wg trybu `idle/ring/connected/speaking/corrupted`), `.freq-display` (siedmiosegmentowy render, `--seg-w: clamp(18px, 2.35vw, 30px)`), `.freq-meta` (`STANDBY`, `RINGING...`, `CONNECTED`, `CALL ENDED`, `CALL ABORTED`).
- Cyfry mają klasy `.seg.on`; po zmianie częstotliwości następuje krótki jitter `.is-corrupt` (2 × 180ms, wyłączany w reduced motion).

### CODEC — dolne pasmo
- `.channel-menu`: nagłówek `CHANNEL SELECT` + `WYBIERZ CZĘSTOTLIWOŚĆ`, `ul[role=listbox]`, przyciski `.channel[role=option]` (3 kolumny: częstotliwość, nazwa + opcjonalny badge `NOWY`, rola). Stany: hover, `aria-selected="true"` (obramowanie `--line`, tło zielone 9%), focus przenoszony na wybrany kanał. Długi opis kanału (`channel-note`) pokazuje notatkę po rozmowie/odblokowaniu.
- `.call-panel`: `.speaker-tag`, `.line-text` (efekt pisania 46 znaków/s), `.advance-row` z `.btn-advance` (`DALEJ ▸`), `.choices` z przyciskami `.choice` (`[1]`, `[2]`…), `.codec-hints` z podpowiedziami klawiszy.
- Stany `.choice`: hover, `.is-selected` (obramowanie `--line`, tło zielone 9%, tekst `--green-bright`, `aria-current="true"`), focus na zaznaczonym.
- `.dialogue-box` ma `overflow-y: auto`, żeby na niskich ekranach treść pozostała dostępna; celem jest brak paska przewijania przy 5 kanałach na 1424 × 805 i 390 × 844.

### Psycho Mantis (`mantis-layer`)
- Tło: `--mantis-bg` + dwa radiałe (fiolet 74%/46%, magenta 20%/80%), własne scanline’y `::before` i winieta `::after`.
- Grid: `head / copy figure / actions`, max-width 1080px, padding `clamp(16px, 2.6vw, 34px)`.
- `.mantis__head`: kicker `PSYCHIC INTERFERENCE // SIGNAL HIJACKED`, 9-segmentowy wskaźnik sensorów, dolna linia magenta.
- `.mantis__title`: `PSYCHO MANTIS` z chromaticznym offsetem; `.mantis__quote` (pytanie/komentarz), `.mantis__body` (akapit, ASCII, klucz, terminal), `.mantis__figure` (portret `mantis.svg` w ramce z poświatą).
- Warianty treści:
  - `.mantis__ascii` — 6 linii ASCII-art „PSYCHO MANTIS / WAS HERE // 140.85”, `white-space: pre`, `overflow-x: auto`; font `clamp(9px, .75vw, 10.5px)` (desktop) / `7px` (mobile), tak by 76 znaków mieściło się w kolumnie bez poziomego paska.
  - `.mantis__key` — klucz w ramce dashed; `.mantis__key.is-new` — zielona ramka i tekst po rotacji.
  - `.mantis__terminal` — blok komendy `mantis@140.85:~$ ...` z `white-space: pre-wrap`.
  - `.mantis__status` — zielony komunikat sukcesu; `.is-pending` — jasnoróżowy komunikat oczekiwania/awaryjny.
- Akcje: `.mantis-btn` (min-height 46px, magenta obramowanie/tło), `.mantis__hint`, `.mantis__esc`; na mobile przycisk rozciąga się na całą szerokość.
- Wejście: `@keyframes mantis-enter` 300ms steps(4) — przesunięcie, skew, rozbłysk; wyjście natychmiastowe po zamknięciu sesji.
- `.app.is-interrupted .codec` — lekkie rozmycie i odbarwienie podłoża; `.codec.is-mirrored` — `scaleX(-1)` z przejściem 420ms (odczyt myśli, tylko bez reduced motion).

### HUD i CRT
- Pasek `.hud`: brand, separator `//`, aktywna częstotliwość (aktualizowana także w menu/rozmowie), środkowy napis dekoracyjny, przycisk audio z `aria-pressed` (stan `AUDIO ON/OFF`).
- `.crt-overlay`: stały `repeating-linear-gradient` co 4px + radialna winieta 55%→100%; `pointer-events: none`, `z-index: 60`.
- `.scanlines` w portretach i `.scan-sweep` (przesuwany pas światła, `3.6s linear infinite`) tylko dla mówiącego/podłączonego portretu.
- `.noscript` — komunikat o wymaganym JavaScripcie.

## 6. Ruch i czas

- Tokeny czasu: `--dur-fast: 120ms`, `--dur-med: 220ms`, `--dur-slow: 420ms`, `--ease: cubic-bezier(.2,.7,.2,1)`.
- Boot: wpisywanie komend 2 znaki / 15ms, przerwy 130ms (komenda), 95ms (wyjście), 110ms (klucz), 420ms przed zakończeniem; `crt-off` 360ms.
- CODEC: dzwonienie 1350ms (reduced: 320ms), auto-rozmowa po 650ms od wejścia, zakończenie rozmowy 820ms (reduced: 160ms), typewriter 46 cps (reduced: natychmiast), przejście CRT `crt-in` 420ms steps(6).
- Mantis: enter 300ms, mind-read lustro 1600ms, auto-dismiss w clipboard 4200ms, key-rotate 3400ms, redirect `sleep(1150ms)`.
- `prefers-reduced-motion: reduce`:
  - CSS: wszystkie animacje i przejścia skrócone do `0.01ms`, jednokrotne.
  - JS: brak typewritera (tekst od razu), krótsze czasy dzwonienia/zakończenia, brak jittera częstotliwości, brak lustra w mind-read, brak animacji scan-sweep.
- Brak pętli animacyjnych poza scan-sweepem portretu (i wyłączanym w reduced motion) oraz blink kursora w boot.

## 7. Stan, dane i przepływ

```
gate ──(Enter/klik)──▶ boot ──(copy gate / skip)──▶ standby
                                                  │
                                     (Enter/klik kanał)
                                                  ▼
                                               ringing ──(Esc)──▶ ended ──▶ standby
                                                  │
                                                  ▼
                                              dialogue ──(ostatnia linia)──▶ ended ──▶ standby
                                                  │
                         (Mantis: przerwanie) ────┴──▶ overlay Mantisa ──▶ standby (lub redirect → gate)
```

- `localStorage` klucz `codec.state.v3`; domyślnie odblokowane: `campbell`, `mei-ling`, `otacon`, `nastasha`. `deepthroat` dodawany przy pierwszej interakcji Mantisa (`unlockContact` w silniku), z flagą `deepthroatNoticePending` konsumowaną przy najbliższym standby.
- `mantisSeen` zlicza wystąpienia poszczególnych interakcji; silnik wybiera spośród spełniających `requires` tę z najmniejszą liczbą wystąpień (sortowanie po `order`).
- Pierwsza interakcja: tylko po `call-end` pierwszej zakończonej rozmowy. Kolejne: `idle` po 42 s (jeśli `completedCalls ≥ 1`) lub `call-end` po cooldownie 45 s (≥ 2 rozmowy od ostatniego najścia, losowanie 72%). `navigates: true` przerywa sesję i przenosi na `/`.
- Klucz sesyjny: 32 znaki Base64 z 24 losowych bajtów (`crypto.getRandomValues`); nie jest zapisywany w `localStorage`.
- `flags.savedByMeiLing` ustawiana po wyborze „Zapisz, gdzie trzeba.”; `flags.keyCopiedAtBoot` zapisywana po bramce schowka (nie jest warunkiem wejścia).

## 8. Dostępność

- Język dokumentu `lang="pl"`; logiczne nagłówki (`h1` na bramce, `h2` w overlayu Mantisa), regiony przez `<main>`, `<section aria-label>`, `<header>`.
- Atrybuty `aria-live`: `#sr-status` (`role="status"`, polite) ogłasza linie dialogu/etykiety postępu, `#boot-status` (`aria-live="polite"`) — stan bootowania; log boot jest `role="log"` z `aria-live="off"` (żeby nie czytać całej sekwencji).
- `#channel-list` jako `role=listbox`, kanały jako `role=option` z `aria-selected`; aktywny kanał ma `tabindex=0`, pozostałe `-1`; fokus przechodzi z klawiatury i strzałek.
- Dialog wyborów: przyciski z widocznym skrótem `[1]`, `[2]`; zaznaczony ma `aria-current="true"` i focus; digit shortcuts `1–9`; `aria-hidden` na dekoracjach (CRT, scanline, PTT, wskaźniki, podpowiedzi).
- Obrazy portretów: `alt` z opisem postaci (np. „Portret: pułkownik Roy Campbell”); `#portrait-contact` startuje z `hidden` i pustym `alt`, ustawiany dynamicznie.
- Fokus widoczny: globalne `:focus-visible { outline: 2px solid var(--green-bright); outline-offset: 3px; }`; przyciski min. 44px (wyjątek: przełącznik audio w HUD 30px, na mobile 32px — ma wyraźny obrys i sąsiada).
- Klawiatura: wszystkie akcje mają odpowiednik klawiszowy (Enter/Spacja, Esc, strzałki, cyfry); `body`/document przechwytuje klawisze tylko w aktywnym trybie, a inputy (`INPUT`/`TEXTAREA`) są wyłączone z przechwytywania.
- Reduced motion respektowane w CSS i JS (opis w sekcji 6).
- Kolory: teksty na ciemnym tle oparte na `--text-bright`/`--text`; akcenty zielone na czerni; stany `is-selected` łączą obramowanie i tło, nie tylko kolor tekstu.

## 9. Portrety SVG

- 7 plików w `public/assets/portraits/`, viewBox `240 × 300`, `role="img"` + `<title>`.
- Wspólna struktura: tło `#020805` + radialna poświata, sylwetka/ubranie w ciemnych zieleniach, twarz w `#2c8c57`–`#7fae98` (Mantis), akcenty `#cbffdc`/`#4ff08a`, wzory `<pattern>`: scanline (4px), kropki (5px, zielone lub magenta dla Mantisa), winieta radialna, wersja z portretem `snake.svg` po prawej.
- Cechy rozpoznawcze: Snake — opaska i multiplicacja; Campbell — beret z gwiazdą, wąs; Mei Ling — długie włosy, grzywka; Otacon — okulary i rozczochrane włosy; Nastasha — proste włosy, headset z mikrofonem; Deepthroat — kaptur, świecąca szczelina wizjera, maska; Mantis — blada głowa, magenta oczy, maska z okrągłym filtrem i bocznymi pojemnikami.
- Wszystkie SVG są lokalne, bez zewnętrznych odwołań; `snake.svg` ładowany jest tylko w głównym HTML, pozostałe podmieniane przez `portraitContact.src`.

## 10. Audio

- `core/audio.js` — brak plików dźwiękowych; synteza przez Web Audio API: oscylatory (`square`/`sawtooth`) dla blipów, dzwonka, chirp połączenia, keygena i glitcha; szum (bufor 1.2 s, bandpass 1400 Hz, Q 0.7) dla statyki.
- Master gain 0.55; mute przez przycisk HUD; stan `muted` w `localStorage`; jeśli AudioContext niedostępny, wszystkie metody są bezpiecznymi no-opami.
- `unlock()` wywoływane przy pierwszym geście na bramce; bez gestu przeglądarka może trzymać kontekst w stanie `suspended`.
- Overlay Mantisa wywołuje `staticBurst` + `glitch`, a rotacja klucza dodatkowo `keygen`.
- `prefers-reduced-motion` nie wyłącza dźwięku — dźwięk jest oddzielony od animacji; użytkownik może go wyciszyć przyciskiem.

## 11. Decyzje i kompromisy

- **Polski interfejs, angielskie nazwy własne**: dialogi i podpowiedzi po polsku; identyfikatory kanałów, callsign, terminy techniczne i ASCII-art pozostały angielskie dla klimatu oryginalnego Codeca.
- **Jeden ekran, bez przewijania dokumentu**: na niskich ekranach treść mieści się dzięki kompaktowemu menu i podziałowi 1fr / 1.08fr; `.dialogue-box` i overlay Mantisa mają kontrolowany wewnętrzny scroll jako bezpiecznik.
- **Schowek jako część narracji**: bramka bootowania wymaga gestu i próbuje skopiować klucz; Mantis celowo nadpisuje schowek ASCII-artem. W razie blokady interfejs pokazuje przycisk „SKOPIUJ…” i komunikat o ręcznym skopiowaniu, a nie udaje sukcesu.
- **Brak buildu i zależności**: czyste moduły ES; jedyne narzędzie opcjonalne to Bun do sprawdzenia składni. Dzięki temu strona działa na Cloudflare Workers Static Assets bez pipeline’u.
- **Debug API**: `window.__CODEC__` wystawia `state`, `codec`, `engine`, `trigger(id)`, `startCall(id)`, `skipBoot()`, `reset()` — ułatwia QA i dodawanie nowych interakcji bez zmiany UI.

## 12. Weryfikacja (stan na 2026-12-18)

Sprawdzone w Bun.WebView (Chromium) przy `1424 × 805` i `390 × 844` (`deviceScaleFactor: 2`), z `prefers-reduced-motion` oraz w trybie domyślnym:

- bramka → boot (przycisk kopiowania i `Esc`) → auto-rozmowa Campbell → wybory (strzałki, cyfry, Enter) → standby z 5 kanałami;
- brak przewijania w poziomie, brak uciętych elementów; 5 kanałów mieści się w `.dialogue-box` (1424 × 805: `scrollHeight === clientHeight`);
- wszystkie 4 podstawowe kanały + Deepthroat (rozmowy, wybory, flagi, liczniki wizyt, `Esc` podczas dzwonienia);
- wszystkie 4 interakcje Mantisa, w tym: podmiana schowka, rotacja klucza z nowym kluczem w schowku, fallback przy zablokowanym schowku, lustrzany efekt „odczytu myśli” w pełnej animacji, przekierowanie na `/` i powrót do bramki;
- klawiatura: Enter/Spacja, strzałki, cyfry 1–9, `Esc`, `Home`/`End`; przycisk audio i zapis stanu;
- brak błędów JS w konsoli i zerowa liczba zewnętrznych żądań.
