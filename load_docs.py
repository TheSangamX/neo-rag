"""STEP 1: read the .md file and turn each '### ' block into one Document."""
import re
from pathlib import Path

from langchain_core.documents import Document

KB_FILE = Path(__file__).parent / "neo_risk_knowledge_base.md"

# Section number in the file -> which part of the business it is about
ENTITY = {1: "neo_risk", 2: "insurance_market", 3: "insurance_market"}  # 4-10: neo_group
QUESTIONS_SECTION = 11  # test questions, must NOT go into the vector database

HEADER = re.compile(r"^(.+?) \| Date: (\d{4}-\d{2}-\d{2}) \| Source: (\S+)$")


def load_documents():
    text = KB_FILE.read_text(encoding="utf-8")
    documents = []
    for section in re.split(r"^## Section ", text, flags=re.M)[1:]:
        number = int(section.split(":")[0])
        if number == QUESTIONS_SECTION:
            continue
        for block in re.split(r"^### ", section, flags=re.M)[1:]:
            header, body = block.split("\n", 1)
            title, date, source = HEADER.match(header).groups()
            basis_line, body = body.split("\n", 1)
            documents.append(
                Document(
                    page_content=f"{title}\n{body.strip()}",
                    metadata={
                        "title": title,
                        "date": date,
                        "date_basis": basis_line.replace("Date basis: ", "").strip(),
                        "source": source,
                        "entity": ENTITY.get(number, "neo_group"),
                    },
                )
            )
    return documents


def load_questions():
    """Return [(question, [expected document titles]), ...] from Section 11."""
    text = KB_FILE.read_text(encoding="utf-8").split(f"## Section {QUESTIONS_SECTION}")[1]
    questions = []
    for line in text.splitlines():
        if re.match(r"^\d+\. ", line):
            question, answer = line.split(" → ")
            question = re.sub(r"^\d+\. ", "", question)
            question = re.sub(r" \(The correct answer.*?\)", "", question)  # do not leak the answer
            questions.append((question, re.findall(r'"([^"]+)"', answer)))
    return questions


if __name__ == "__main__":
    docs = load_documents()
    print(len(docs), "documents,", len(load_questions()), "questions")
    print(docs[0].metadata)
    print(docs[0].page_content[:300])
