# Research desk (web)

The website for the Neo Risk research assistant. It is a Next.js app that sends questions to the Python API in the [neo-rag](https://github.com/TheSangamX/neo-rag) project and shows the answer with numbered sources.

> Unofficial demo. Not made or endorsed by Neo Risk or Neo Group.

## Run it on your computer

1. Start the Python API in the `neo-rag` folder:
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

## Files

| File | What it does |
|---|---|
| `app/page.tsx` | The home page; shows the research desk |
| `components/research-desk.tsx` | Question box, suggested questions, list of answers, wakes up the API on page load |
| `components/answer-view.tsx` | Turns `[1]` in an answer into a link to the numbered source below it |
| `lib/api.ts` | Calls the Python API |
| `app/globals.css` | All the styling: colours, fonts, layout |
| `app/opengraph-image.tsx` | The preview picture WhatsApp shows when the link is shared |

## Settings

| Variable | Example | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `https://neo-rag-api.onrender.com` | Address of the Python API |
| `NEXT_PUBLIC_SITE_URL` | `https://neo-rag-web.vercel.app` | Optional. Address of this site, for the link preview. Vercel fills it in automatically |
