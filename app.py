"""STEP 4: the chat screen. Run: streamlit run app.py"""
import streamlit as st

from rag import ask, get_llm, get_store

st.set_page_config(page_title="CEO Office Research Assistant", page_icon="🔎")
st.title("CEO Office Research Assistant")
st.caption("Unofficial demo. Uses only public information, collected on 16 December 2026.")


@st.cache_resource
def load():
    return get_store(), get_llm()


def show(message):
    with st.chat_message(message["role"]):
        st.markdown(message["text"])
        for number, title, date, basis, url in message.get("sources", []):
            label = "accessed" if basis == "accessed" else "dated"
            st.markdown(f"**[{number}]** [{title}]({url}) · {label} {date}")


st.sidebar.markdown(
    "**Try asking**\n"
    "- How could IRDAI's commission cap proposal affect insurance brokers?\n"
    "- How does Neo Risk compare with other brokers?\n"
    "- What changed with Neo Risk's licence in 2026?\n"
    "- What did Neo Group announce in 2026?\n"
    "- What was Neo Risk's revenue last year?"
)

st.session_state.setdefault("messages", [])
for m in st.session_state.messages:
    show(m)

if question := st.chat_input("Ask about Neo Risk, its market or Neo Group"):
    user = {"role": "user", "text": question}
    st.session_state.messages.append(user)
    show(user)
    try:
        with st.spinner("Searching..."):
            store, llm = load()
            answer, sources = ask(store, llm, question)
    except Exception as error:
        st.error(f"Something went wrong: {error}")
        st.stop()
    reply = {
        "role": "assistant",
        "text": answer,
        "sources": [
            (n, d.metadata["title"], d.metadata["date"], d.metadata["date_basis"], d.metadata["source"])
            for n, d in sources
        ],
    }
    st.session_state.messages.append(reply)
    show(reply)
