"""STEP 6: a small web API so the website can ask questions.
Run locally: uv run uvicorn api:app --reload --port 8000
"""
import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from rag import ask, get_llm, get_store

app = FastAPI(title="Neo Risk research assistant")

# Which websites may call this API. Set ALLOWED_ORIGINS to your Vercel address when deployed.
origins = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "*").split(",")]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["GET", "POST"], allow_headers=["*"])

# Load the vector store and the LLM once, when the server starts.
store = get_store()
llm = get_llm()


class Question(BaseModel):
    question: str = Field(min_length=2, max_length=500)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/ask")
def ask_question(body: Question):
    try:
        answer, sources = ask(store, llm, body.question.strip())
    except Exception as error:
        print("ERROR:", error)  # shows up in the server logs
        if "RESOURCE_EXHAUSTED" in str(error) or "429" in str(error):
            raise HTTPException(503, "The research service is busy. Ask again in a minute.")
        raise HTTPException(500, "The research service couldn't answer. Ask again in a minute.")
    return {
        "answer": answer,
        "sources": [
            {
                "number": number,
                "title": doc.metadata["title"],
                "date": doc.metadata["date"],
                "date_basis": doc.metadata["date_basis"],
                "url": doc.metadata["source"],
            }
            for number, doc in sources
        ],
    }