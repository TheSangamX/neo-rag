"""STEP 3: search the right documents, then let the LLM answer from them only."""
import os
import re
from pathlib import Path

from dotenv import load_dotenv
from langchain_chroma import Chroma
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_groq import ChatGroq

BASE = Path(__file__).parent
load_dotenv(BASE / ".env")

TOP_K = 8

PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are a research assistant for the CEO's office of Neo Risk Management & Insurance Brokers.
Rules:
- Answer ONLY from the numbered documents. Never use outside knowledge.
- After every fact, cite its document like [1] or [2], with normal square brackets.
- Put a fact under a company only if the document sentence names that company. Never move a number from one company to another.
- Do not use tables. Only when the question compares companies, write one short bullet per company, with a citation for each fact. Before citing, check that the document names that company.
- When the question asks for events, announcements or a list, include every distinct event in the documents that answers the question, one bullet each, with no duplicates and no general statements.
- Never say a company announced something that the documents call unverified or that only a third party reported. Say "reported by" and name the source.
- Include the key numbers and dates from the documents, with the condition each applies to, such as which product, year or measure.
- Never say that Neo Group owns Neo Risk. Call Neo Risk an associated company; the ownership stake is not public.
- If a detail is missing for one company, write "not stated in the sources". Never guess it or copy it from another company.
- "Unverified" or "unknown" means nobody has confirmed it. It does NOT mean the opposite is true.
- If a document gives the date of a news report, say "reported on", not that the event happened on that date.
- If the documents do not contain the answer, say: "I could not find this in public sources." Do not guess.
- Say when a fact is a company claim or unverified, and give the date of every figure.
- Neo Risk (insurance broking, CEO Nitin Mehta) and Neo Group (founder Nitin Jain) are different. Do not mix their numbers.
- Do not give investment advice.
- Keep the answer focused: a direct answer first, then bullets if needed.
- If the user only greets you or asks what you can do, reply in two sentences without citations: you answer questions about Neo Risk, the insurance broking market and Neo Group from public sources."""),
    ("human", "Documents:\n{context}\n\nQuestion: {question}"),
])


def get_store():
    embeddings = GoogleGenerativeAIEmbeddings(
        model=os.getenv("EMBEDDING_MODEL", "gemini-embedding-001")
    )
    return Chroma(
        collection_name="neo",
        embedding_function=embeddings,
        persist_directory=str(BASE / "chroma_db"),
    )


def get_llm():
    return ChatGroq(model=os.getenv("CHAT_MODEL", "openai/gpt-oss-120b"), temperature=0)


def retrieve(store, question):
    return store.similarity_search(question, k=TOP_K)


def format_context(docs):
    return "\n\n".join(
        f"[{i}] (date: {d.metadata['date']}, {d.metadata['date_basis']}) {d.page_content}"
        for i, d in enumerate(docs, start=1)
    )


def ask(store, llm, question):
    """Return (answer text, [(number, document), ...] that the answer cited)."""
    docs = retrieve(store, question)
    chain = PROMPT | llm | StrOutputParser()
    answer = chain.invoke({"context": format_context(docs), "question": question})
    # some models write 【1】 or 【1†source】 instead of [1]
    answer = re.sub(r"【(\d+)[^】]*】", r"[\1]", answer)
    # find every citation, including the [1, 2] style
    cited = {int(n) for group in re.findall(r"\[([\d,\s]+)\]", answer) for n in re.findall(r"\d+", group)}
    return answer, [(i, d) for i, d in enumerate(docs, start=1) if i in cited]


if __name__ == "__main__":
    answer, sources = ask(get_store(), get_llm(), "What changed with Neo Risk's licence in 2026?")
    print(answer)
    for number, doc in sources:
        print(f"[{number}]", doc.metadata["title"], "-", doc.metadata["source"])