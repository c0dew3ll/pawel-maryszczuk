# pawel.maryszczuk.pl

Mały landing page cyberpunk / pager / MTG dla **pawel.maryszczuk.pl**.

## Stack

- Statyczny HTML/CSS/JS — bez frameworka, bez zależności, bez trackerów i zewnętrznych fontów.
- Hosting: Cloudflare Pages (integracja Git z repo GitHub, plan Free).
- DNS: Cloudflare.
- Poczta: Cloudflare Email Routing — `pawel@maryszczuk.pl` → Gmail.

## Struktura

```
public/
  index.html   # markup + meta + JSON-LD
  styles.css   # tokeny motywów (noc / pergamin), layout, komponenty
  app.js       # przełącznik motywu (auto/noc/dzień) + kopiowanie adresu e-mail
DESIGN.md      # brief, tokeny, layout, stany komponentów
```

## Lokalne podglądanie

```bash
cd public && python -m http.server 8080
# albo dowolny serwer statyczny wskazujący na katalog public/
```

## Deployment (Cloudflare Pages)

- Repozytorium: `c0dew3ll/pawel-maryszczuk`, branch produkcyjny `main`.
- Framework preset: `None`.
- Build command: puste (lub `exit 0`).
- Build output directory: `public`.
- Custom domain: `pawel.maryszczuk.pl`.

## Poczta

Cloudflare Email Routing: `pawel@maryszczuk.pl` → `pawi133@gmail.com`.
