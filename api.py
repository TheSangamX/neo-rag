"""STEP 6: the web server. It answers questions at /api/ask and also serves the website.
Run locally: uv run uvicorn api:app --reload --port 8000
"""
import os
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from rag import ask, get_llm, get_store

WEBSITE = Path(__file__).parent / "web" / "out"  # created by "npm run build" in the web folder

app = FastAPI(title="Neo Risk research assistant")

# Lets the website call the API while you develop it on localhost:3000.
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


# Serve the website, if it has been built. This must come after the /api routes.
if WEBSITE.exists():

    @app.get("/opengraph-image")
    def preview_image():
        # The WhatsApp preview picture; the file has no extension, so say it is a PNG.
        return FileResponse(WEBSITE / "opengraph-image", media_type="image/png")

    app.mount("/", StaticFiles(directory=WEBSITE, html=True), name="website")