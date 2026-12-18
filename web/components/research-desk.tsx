"use client";

import { useEffect, useRef, useState } from "react";

import { AnswerView } from "@/components/answer-view";
import { QuestionList } from "@/components/question-list";
import { askQuestion, wakeUp, type Source } from "@/lib/api";
import { QUESTION_COUNT } from "@/lib/questions";

const SUGGESTIONS = [
  "How could IRDAI's commission cap proposal affect insurance brokers?",
  "Who is Neo Risk's CEO and what is his background?",
  "What changed with Neo Risk's licence in 2026?",
  "What did Neo Group announce in 2026?",
  "What was Neo Risk's revenue last year?",
];

const GITHUB_URL = "https://github.com/TheSangamX/neo-rag";

type Exchange = {
  id: string;
  question: string;
  status: "loading" | "done" | "error";
  answer?: string;
  sources?: Source[];
  error?: string;
};

type ServerState = "checking" | "waking" | "ready" | "offline";

export function ResearchDesk() {
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [draft, setDraft] = useState("");
  const [server, setServer] = useState<ServerState>("checking");
  const lastRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDialogElement>(null);
  const busy = exchanges.some((e) => e.status === "loading");

  // Wake the free backend as soon as the page opens, so the first answer is faster.
  useEffect(() => {
    let cancelled = false;
    const slow = setTimeout(() => !cancelled && setServer((s) => (s === "checking" ? "waking" : s)), 2500);
    (async () => {
      for (let attempt = 0; attempt < 8 && !cancelled; attempt++) {
        if (await wakeUp()) {
          if (!cancelled) setServer("ready");
          return;
        }
        await new Promise((r) => setTimeout(r, 8000));
      }
      if (!cancelled) setServer("offline");
    })();
    return () => {
      cancelled = true;
      clearTimeout(slow);
    };
  }, []);

  // When a new question is asked, bring it to the top of the screen so the answer reads from the start.
  useEffect(() => {
    lastRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [exchanges.length]);

  // Used by the question list: on a phone, close the sheet first.
  function pick(question: string) {
    sheetRef.current?.close();
    ask(question);
  }

  async function ask(question: string) {
    const text = question.trim();
    if (!text || busy) return;
    const id = String(Date.now());
    setDraft("");
    setExchanges((list) => [...list, { id, question: text, status: "loading" }]);
    try {
      const result = await askQuestion(text);
      setServer("ready");
      setExchanges((list) =>
        list.map((e) => (e.id === id ? { ...e, status: "done", answer: result.answer, sources: result.sources } : e)),
      );
    } catch (error) {
      setExchanges((list) =>
        list.map((e) => (e.id === id ? { ...e, status: "error", error: (error as Error).message } : e)),
      );
    }
  }

  return (
    <div className="desk">
      <header className="masthead">
        <div className="masthead-inner">
          <p className="wordmark">Research desk</p>
          <details className="about">
            <summary>How this works</summary>
            <div className="about-body">
              <ul>
                <li>
                  Answers come only from 85 public documents about Neo Risk, the Indian insurance broking market and Neo
                  Group, collected on 16 December 2026.
                </li>
                <li>
                  Every fact is numbered and links to its source. If something isn&apos;t public, the assistant says so.
                </li>
                <li>Search was tested on 35 questions: the right document was in the top 8 results for all 35.</li>
                <li>Unofficial demo, not made or endorsed by Neo Risk or Neo Group. Not investment advice.</li>
              </ul>
              <p>
                Built by Sangam Gupta with LangChain, Chroma and FastAPI.{" "}
                <a href={GITHUB_URL} target="_blank" rel="noreferrer">
                  See the code on GitHub
                </a>
              </p>
            </div>
          </details>
        </div>
      </header>

      <div className="page">
        <main className="column">
          {exchanges.length === 0 ? (
            <section className="intro" aria-labelledby="intro-title">
              <h1 id="intro-title">Ask about Neo Risk and its market</h1>
              <p className="lede">
                A research assistant for the CEO&apos;s office. It answers from public sources only and shows where
                every fact comes from.
              </p>
              <h2 className="suggest-title">Try one of these</h2>
              <ul className="suggestions">
                {SUGGESTIONS.map((s) => (
                  <li key={s}>
                    <button type="button" onClick={() => ask(s)}>
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <div className="thread" aria-live="polite">
              {exchanges.map((e, index) => (
                <article key={e.id} className="exchange" ref={index === exchanges.length - 1 ? lastRef : undefined}>
                  <h2 className="question">{e.question}</h2>
                  {e.status === "loading" && <p className="pending">Searching 85 public documents…</p>}
                  {e.status === "error" && (
                    <div className="error-note">
                      <p>{e.error}</p>
                      <button type="button" onClick={() => ask(e.question)} disabled={busy}>
                        Ask again
                      </button>
                    </div>
                  )}
                  {e.status === "done" && <AnswerView id={e.id} answer={e.answer ?? ""} sources={e.sources ?? []} />}
                </article>
              ))}
            </div>
          )}
        </main>

        <aside className="sidebar" aria-labelledby="sidebar-title">
          <h2 id="sidebar-title">Questions you can ask</h2>
          <p className="sidebar-note">The {QUESTION_COUNT} questions used to test the assistant. Tap one to ask it.</p>
          <QuestionList onPick={pick} disabled={busy} />
        </aside>
      </div>

      <dialog ref={sheetRef} className="sheet" aria-labelledby="sheet-title">
        <div className="sheet-head">
          <h2 id="sheet-title">Questions you can ask</h2>
          <button type="button" onClick={() => sheetRef.current?.close()}>
            Close
          </button>
        </div>
        <div className="sheet-body">
          <p className="sidebar-note">The {QUESTION_COUNT} questions used to test the assistant. Tap one to ask it.</p>
          <QuestionList onPick={pick} disabled={busy} />
        </div>
      </dialog>

      <footer className="composer">
        <div className="composer-inner">
          <button type="button" className="browse" onClick={() => sheetRef.current?.showModal()}>
            See all {QUESTION_COUNT} questions
          </button>
          {server === "waking" && (
            <p className="status">Starting the research service. The first answer can take up to a minute.</p>
          )}
          {server === "offline" && (
            <p className="status">
              The research service isn&apos;t responding right now. You can still ask; it may wake up.
            </p>
          )}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              ask(draft);
            }}
          >
            <label htmlFor="question" className="visually-hidden">
              Your question
            </label>
            <input
              id="question"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Type your question"
              autoComplete="off"
              maxLength={500}
            />
            <button type="submit" disabled={busy || draft.trim().length < 2}>
              {busy ? "Asking…" : "Ask"}
            </button>
          </form>
        </div>
      </footer>
    </div>
  );
}