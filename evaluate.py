"""STEP 5: check if the search finds the right documents for the 35 test questions."""
from load_docs import load_questions
from rag import TOP_K, get_store, retrieve

if __name__ == "__main__":
    store = get_store()
    questions = load_questions()
    hits, recall_total = 0, 0
    for question, expected in questions:
        found = {d.metadata["title"] for d in retrieve(store, question)}
        matched = len(found & set(expected))
        hits += matched > 0
        recall_total += matched / len(expected)
        print(f"{'OK  ' if matched else 'MISS'} {matched}/{len(expected)}  {question}")
    print(f"\nAt least one right document in top {TOP_K}: {hits}/{len(questions)}")
    print(f"Average share of right documents found: {recall_total / len(questions):.0%}")
