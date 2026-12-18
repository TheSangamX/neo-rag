# Research desk (web)

The website for the Neo Risk research assistant. It is a Next.js app built as static files, which `api.py` in the main folder serves together with the API, so the deployed site and API share one address.

> Unofficial demo. Not made or endorsed by Neo Risk or Neo Group.

## Run it on your computer

1. Start the Python API in the main folder:
   ```bash
   uv run uvicorn api:app --reload --port 8000
   ```
2. In this folder:
   ```bash
   npm install
   cp .env.example .env.local      # Windows: copy .env.example .env.local
   npm run dev
   ```
3. Open http://localhost:3000

`npm run build` writes the finished site to `out/`, which `api.py` serves at http://localhost:8000.

## Files

| File | What it does |
|---|---|
| `app/page.tsx` | The home page; shows the research desk |
| `components/research-desk.tsx` | Question box, suggested questions, list of answers, question panel, wakes up the API on page load |
| `components/answer-view.tsx` | Turns `[1]` in an answer into a link to the numbered source below it |
| `components/question-list.tsx` | The 35 test questions, grouped by topic, as buttons |
| `lib/questions.ts` | The 35 test questions themselves |
| `lib/api.ts` | Calls the Python API |
| `app/globals.css` | All the styling: colours, fonts, layout |
| `app/opengraph-image.tsx` | The preview picture WhatsApp shows when the link is shared |

## Settings

| Variable | Example | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Only for `npm run dev`. Leave it unset when building for deployment, so the site calls the API on its own address |
| `NEXT_PUBLIC_SITE_URL` | `https://neo-research-desk.onrender.com` | Optional. Address of the site, for the link preview. Render fills it in automatically |
