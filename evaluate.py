"""STEP 5: check if the search finds the right documents for the 35 test questions."""
import time

from load_docs import load_questions
from rag import TOP_K, get_store, retrieve


def retrieve_with_retry(store, question):
    """The free Gemini tier allows about 100 embedding calls a minute, so wait and retry."""
    for attempt in range(5):
        try:
            return retrieve(store, question)
        except Exception as error:
            if "RESOURCE_EXHAUSTED" not in str(error) or attempt == 4:
                raise
            print("  rate limit hit, waiting 30 seconds...")
            time.sleep(30)


if __name__ == "__main__":
    store = get_store()
    questions = load_questions()
    hits, recall_total = 0, 0
    for question, expected in questions:
        found = {d.metadata["title"] for d in retrieve_with_retry(store, question)}
        matched = len(found & set(expected))
        hits += matched > 0
        recall_total += matched / len(expected)
        print(f"{'OK  ' if matched else 'MISS'} {matched}/{len(expected)}  {question}")
    print(f"\nAt least one right document in top {TOP_K}: {hits}/{len(questions)}")
    print(f"Average share of right documents found: {recall_total / len(questions):.0%}")