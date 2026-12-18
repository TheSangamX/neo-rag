import { QUESTION_GROUPS } from "@/lib/questions";

// The full list of test questions, grouped by topic. Used in the side panel and the phone sheet.
export function QuestionList({ onPick, disabled }: { onPick: (question: string) => void; disabled: boolean }) {
  return (
    <div className="question-list">
      {QUESTION_GROUPS.map((group) => (
        <section key={group.title}>
          <h3>{group.title}</h3>
          <ul>
            {group.questions.map((q) => (
              <li key={q}>
                <button type="button" onClick={() => onPick(q)} disabled={disabled}>
                  {q}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}