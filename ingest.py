"""STEP 2: create embeddings and save them in Chroma. Run again only when the .md file changes."""
from load_docs import load_documents
from rag import get_store

if __name__ == "__main__":
    docs = load_documents()
    store = get_store()
    store.reset_collection()  # start clean, so running twice does not create duplicates
    store.add_documents(docs, ids=[f"doc-{i}" for i in range(len(docs))])
    print(f"Saved {len(docs)} documents in chroma_db")
