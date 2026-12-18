# CEO Office Research Assistant (Neo Risk)

A RAG chatbot that answers questions about **Neo Risk Management & Insurance Brokers**, the Indian insurance broking market and the associated **Neo Group**. It answers only from public sources, and every answer links to the documents it used.

**Live demo:** https://neo-research-desk.onrender.com (free server; the first visit after a quiet spell can take up to a minute while it wakes up)

> Unofficial demo built for a job interview. Not affiliated with or endorsed by Neo Risk or Neo Group. All information was collected from public web pages on 16 December 2026. Nothing here is investment advice.

## What it does

- Answers questions such as:
  - How could IRDAI's commission cap proposal affect insurance brokers?
  - What changed with Neo Risk's licence in 2026?
  - What did Neo Group announce in 2026?
- Cites a source for every fact, with the page's date.
- Says "I could not find this in public sources" instead of guessing (for example, Neo Risk's revenue is not public).
- Marks company claims and unverified figures.

## How it works

```
neo_risk_knowledge_base.md  (85 hand-checked documents, each with date + source URL)
        │  load_docs.py   split on "### ", read title / date / source from each header
        ▼
   ingest.py       Gemini embeddings (gemini-embedding-001) → Chroma (local)
        ▼
   rag.py          top-8 similarity search → prompt with numbered documents
                   → LLM on Groq (gpt-oss-120b) → answer with [1] [2] citations
        ▼
   api.py          FastAPI: POST /api/ask returns the answer and the sources it cited,
                   and serves the website from web/out
        ▼
   web/            Next.js site: chat, numbered sources, list of all 35 test questions
```

`app.py` is an earlier Streamlit version of the chat screen, kept for quick local testing.

Built with **LangChain**. The flow is a single retrieve-then-answer step, so a graph framework was not needed.

Design choices:
- **One document = one chunk.** Each document is 80–200 words and self-contained, so no further splitting.
- **Strict prompt.** The model may use only the retrieved documents, must cite each fact, must not move numbers between companies, and must keep "unverified" facts marked.
- **Citations are parsed in code**, so the source list shows only documents the answer actually used.

## Run it

Requires [uv](https://docs.astral.sh/uv/), a Gemini API key (embeddings) and a Groq API key (answers).

```bash
uv sync
cp .env.example .env        # Windows: copy .env.example .env  — then add your keys
uv run ingest.py            # build the vector store (run again if the .md file changes)
```

Website and API on one server, the same way it runs when deployed:

```bash
cd web && npm install && npm run build && cd ..
uv run uvicorn api:app --port 8000          # open http://localhost:8000
```

While changing the website, run `npm run dev` in `web` instead and open http://localhost:3000 (see `web/README.md`).

## Deploy

`render.yaml` sets up one free Render web service that builds the vector store, builds the website and starts FastAPI. On Render choose **New > Blueprint**, pick this repository and paste the `GOOGLE_API_KEY` and `GROQ_API_KEY`.

## Evaluation

`evaluate.py` runs 35 test questions (kept in Section 11 of the knowledge base and never embedded) and checks whether the expected documents appear in the top 8 search results.

```bash
uv run evaluate.py
```

Result: the expected document appeared in the top 8 results for 35 of 35 questions; on average 93% of the expected documents were found.

## Limitations

- Public information only; Neo Risk's revenue, clients and ownership are not public.
- Some figures come from third-party sites and are marked unverified.
- The knowledge base is a snapshot from December 2026 and is not updated automatically.
- Answers depend on the LLM following the prompt; important figures should be checked against the linked source.
- On the free Render plan the server sleeps after 15 minutes without visits, and the Groq free tier limits how many answers it gives per minute.

## Possible next steps

- Hybrid search (keyword + vector) to improve recall on name-heavy questions.
- A scheduled job that adds new press releases and regulatory updates.
- A daily news brief for the CEO's office.

