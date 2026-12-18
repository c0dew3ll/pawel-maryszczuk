# pawel.maryszczuk.pl

Mały landing page cyberpunk / pager / MTG dla **pawel.maryszczuk.pl**.

## Stack

- Statyczny HTML/CSS/JS — bez frameworka, bez zależności, bez trackerów i zewnętrznych fontów.
- Hosting: Cloudflare Workers + Static Assets (projekt podpięty do repo przez Git / Workers Builds, plan Free).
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

## Deployment (Cloudflare Workers / Static Assets)

- Repozytorium: `c0dew3ll/pawel-maryszczuk`, branch produkcyjny `main`.
- Konfiguracja: `wrangler.jsonc` — `name: pawel-maryszczuk`, `assets.directory: ./public`.
- Workers Builds: build command puste, deploy command `npx wrangler deploy`.
- Custom domain: `pawel.maryszczuk.pl`.
- Ręczny deploy (opcjonalnie): `npx wrangler deploy`.

## Poczta

Cloudflare Email Routing: `pawel@maryszczuk.pl` → `pawi133@gmail.com`.
