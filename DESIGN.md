# paweł.maryszczuk.pl — DESIGN.md

## 1. Direction

Cyberpunk terminal spotyka się z pagerem/Codec Snake'a i ramką karty Magic: The Gathering.
Ciemny motyw to nocny terminal z neonowym sygnałem; jasny motyw to pergaminowa karta
("paper mode"), na której pager zostaje fizycznym, ciemnym urządzeniem.

Sygnatura: pager z zielonym LCD, częstotliwością 140.85 i adresem e-mail jako odebranym
sygnałem; pod nim trzy karty-wizyka (stwór, czar, ląd) w ramkach MTG.

## 2. Brief

- Primary action: `mailto:pawel@maryszczuk.pl` ("Napisz do mnie").
- Information priorities:
  1. Imię i nazwisko + jedno zdanie o tym, co to za miejsce.
  2. Pager z adresem e-mail i statusem "odbiór otwarty".
  3. Trzy karty-wizyki: kim jestem, sygnał (kontakt), domena.
- Left out on purpose: statystyki, testimonialy, paski umiejętności, blog, newsletter,
  social proof, ikony w kafelkach, animowane tła, zewnętrzne fonty i skrypty.
- Required content: Paweł Maryszczuk, pawel@maryszczuk.pl, pawel.maryszczuk.pl,
  maryszczuk.pl, pager/Codec 140.85, trzy karty MTG.
- Data shape -> component: statyczna wizytówka -> hero + pager + 3 karty.

## 3. Tokens

Dark (default):

| Token | Value |
|---|---|
| `--bg` | `#060a12` |
| `--bg-2` | `#0a121e` |
| `--panel` | `#0d1726` |
| `--panel-2` | `#111f33` |
| `--ink` | `#eef6ff` |
| `--ink-2` | `#c3d2e4` |
| `--muted` | `#93a8bf` |
| `--line` | `#22364c` |
| `--cyan` | `#35e6ff` |
| `--magenta` | `#ff5fb7` |
| `--green` | `#79ffa3` |
| `--amber` | `#ffd27a` |
| `--action-bg` | `#35e6ff` |
| `--action-ink` | `#041016` |

Light (parchment):

| Token | Value |
|---|---|
| `--bg` | `#f2ecdd` |
| `--bg-2` | `#fbf7ec` |
| `--panel` | `#fffdf5` |
| `--panel-2` | `#f6efdf` |
| `--ink` | `#15161b` |
| `--ink-2` | `#33343c` |
| `--muted` | `#55525c` |
| `--line` | `#cfc5ae` |
| `--cyan` | `#006d83` |
| `--magenta` | `#a1005c` |
| `--green` | `#0d6b32` |
| `--amber` | `#7a5200` |
| `--action-bg` | `#15161b` |
| `--action-ink` | `#fffdf5` |

Type: two families.
- Display/serif: Iowan Old Style, Palatino Linotype, Georgia, serif — h1 and card names.
- Mono/interface: Cascadia Mono, SFMono-Regular, Consolas, Liberation Mono, monospace — UI, body, pager.

Scale:
- h1: `clamp(2.75rem, 7vw, 4.5rem)`
- lead: `clamp(1.05rem, 1.9vw, 1.25rem)`
- body: `1rem` (16px; mobile 17px lead)
- small/meta: `0.8125rem`
- micro/label: `0.6875rem`

Spacing: 4px base — 4, 8, 12, 16, 20, 24, 32, 48, 64, 80.
Radii: 8 (controls/art), 14 (pager/buttons), 16 (cards).
Motion: 150ms ease on interactive states only; no looping animation.

## 4. Layout

Layout: single-column landing document (max 1120px, centered) with a two-column hero
(`hero-copy | pager`, stacking below 840px) and a 3-up intrinsic card grid below;
document owns vertical scroll, no nested scroll containers, no sticky bars.

## 5. Primitives and states

- `topbar`: callsign + status + theme cycle button (AUTO/NOC/DZIEŃ).
- `hero-copy`: terminal line, h1, lead, actions.
- `btn`: `.btn-primary`, `.btn-ghost`; hover, active, focus-visible, disabled not used.
- `pager`: hardware frame, LCD with frequency, waveform, email, status; decorative elements
  marked `aria-hidden`.
- `card`: MTG-style `card-legend`, `card-spell`, `card-land`; title bar with mana pips,
  type line, art (inline SVG, decorative), rules text, footer/stats.
- `theme`: follows `prefers-color-scheme`; cycle button offers AUTO -> NOC -> DZIEŃ and
  persists choice in `localStorage`.
- `copy`: copies `pawel@maryszczuk.pl`; status announced via `aria-live`; falls back to a
  manual-copy message.
