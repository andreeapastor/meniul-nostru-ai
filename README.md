# Meniul Nostru AI — planner de mese pentru 2 persoane

Aplicație web în limba română, cu interfață responsive și generare reală de rețete prin OpenAI Responses API.

## Funcționalități
- Inventar de ingrediente salvat local în browser.
- Preferințe: stil alimentar, timp maxim, buget, ingrediente excluse și note.
- Generator AI de rețete cu cantități pentru 2 persoane și pași de preparare.
- Mod strict (doar ingredientele disponibile) sau flexibil (permite ingrediente lipsă).
- Planificator săptămânal: mic dejun, prânz și cină pentru 7 zile.
- Listă de cumpărături generată de AI.
- Rețete favorite salvate local.

## Pornire locală

Ai nevoie de Node.js 20+ și de o cheie API OpenAI.

1. Dezarhivează proiectul și deschide terminalul în folder.
2. Instalează dependențele:
   ```bash
   npm install
   ```
3. Creează fișierul `.env` copiind `.env.example`.
4. Adaugă cheia ta în `.env`:
   ```env
   OPENAI_API_KEY=cheia_ta
   OPENAI_MODEL=gpt-5.5
   PORT=3000
   ```
5. Pornește aplicația:
   ```bash
   npm start
   ```
6. Deschide http://localhost:3000

## Securitate
- Cheia API este citită exclusiv de server din variabila de mediu `OPENAI_API_KEY`.
- Nu introduce cheia în `public/`, HTML, JavaScript-ul din browser sau într-un repository public.
- Nu publica fișierul `.env`. Acesta nu este inclus în arhivă.
- Pentru publicare pe internet, configurează cheia în setările de Environment Variables ale furnizorului de hosting și activează HTTPS, limitare de trafic și autentificare dacă aplicația va fi folosită privat.

## Note
Aplicația folosește OpenAI Responses API prin pachetul oficial `openai`. Modelul poate fi schimbat din `OPENAI_MODEL` dacă ai acces la alt model disponibil în contul API. Utilizarea API poate genera costuri separate de abonamentul ChatGPT.
