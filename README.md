# NIBIRU — redesign

Aplicație React + Node.js care preia funcționalitățile site-ului nibiru.net, cu un design nou: cer de noapte, gradiente de apus pe mare, carduri „glass” și artă generativă (planete) pentru fiecare eveniment.

## Pornire

```bash
npm install        # instalează dependențele pentru server + client (npm workspaces)
npm run dev        # API pe http://localhost:4000 + frontend pe http://localhost:5173
```

Producție (un singur proces, serverul servește și frontend-ul):

```bash
npm run build
JWT_SECRET=ceva-secret npm start   # http://localhost:4000
```

## Structură

```
server/                 Express API
  index.js              rute: events, venues, articles, faq, jobs, cart/quote, orders, auth, formulare
  lib/pricing.js        prețuri Promenadă pe faze, rate, recalcularea coșului (sursa de adevăr pentru prețuri)
  lib/store.js          stocare pe fișier JSON (server/storage/db.json)
  data/                 conținut: evenimente 2027, locații, articole, FAQ, joburi
client/                 React (Vite) + React Router
  src/pages/            o pagină per rută
  src/components/       Header, Footer, Poster (artă generativă), Promenada (widget rezervare), CartDrawer…
  src/context/          coș (localStorage) și autentificare (JWT)
  src/styles/global.css design system complet (tokens, componente, responsive)
```

## Funcționalități

| Pagina | Ce face |
|---|---|
| `/` | Hero cu countdown, prețuri Promenadă + linie de timp „Tu ești aici”, 6 festivaluri cu tab 2027 / recap 2026 și rate, Berăria, locații, cum ajungi, aplicație, FAQ, noutăți, parteneri |
| `/events` | Toate evenimentele: filtre pe categorie, lună, căutare (fără diacritice), sortare după preț |
| `/event/:slug` | Detaliu eveniment, categorii de bilete cu cantități, bilet pe zi, rate, recap 2026, program, informații, distribuire |
| `/calendar` | Cele 11 săptămâni ale sezonului, evenimente pe zile, „Rezervă masă” |
| `/promenada` | Widget „Rezervă accesul” (persoane, Alegi ziua / Any-Day, calendar multi-zi), nopți tematice, Center Stage, experiențe |
| `/harta` | Hartă interactivă: filtre pe legendă, zoom, drag, detalii puncte |
| `/locations`, `/location/:slug` | Cele 6 locații + program per locație |
| `/checkout` | Timer 5:00, cu/fără cont, date de contact, județ, acorduri, plată integrală sau în rate, plată **simulată** |
| `/comanda/:id`, `/profil` | Bilete cu cod, istoricul comenzilor, upgrade |
| `/intrebari-frecvente`, `/cum-ajungi`, `/noutati`, `/despre`, `/cariere`, `/contact`, `/contact/business`, `/legal/*` | Conținut + formulare validate pe server |

## De știut înainte de lansare

- **Plata este simulată.** Endpoint-ul `POST /api/orders/:id/pay` trebuie înlocuit cu integrarea procesatorului de plăți (ex. BT iPay), cu confirmare prin callback. Site-ul nu colectează date de card.
- **Conținutul este demo:** răspunsurile FAQ, textele articolelor, documentele legale și o parte din descrieri sunt scrise ca placeholder și trebuie înlocuite cu textele oficiale. Imaginile sunt generate (SVG), se pot înlocui cu fotografii.
- Setează `JWT_SECRET` în producție. Stocarea pe fișier JSON e potrivită pentru demo; pentru producție, o bază de date (PostgreSQL etc.).
