// The 35 questions used to test the assistant (Section 11 of the knowledge base), grouped by topic.

export const QUESTION_GROUPS: { title: string; questions: string[] }[] = [
  {
    title: "Neo Risk",
    questions: [
      "What does Neo Risk do?",
      "Is Neo Risk part of Neo Group?",
      "Which licence does Neo Risk hold, and what changed in 2026?",
      "Who is the CEO of Neo Risk and what is his background?",
      "Who else is on Neo Risk's leadership team?",
      "What technology does Neo Risk offer to clients?",
      "Who are Neo Risk's main competitors, and how does it compare?",
      "What was Neo Risk's revenue last year?",
      "What is the difference between Nitin Jain and Nitin Mehta?",
    ],
  },
  {
    title: "Insurance market",
    questions: [
      "How could IRDAI's commission cap proposal affect insurance brokers?",
      "What is driving demand for group health and cyber insurance in India?",
    ],
  },
  {
    title: "Neo Group",
    questions: [
      "What did Neo Group announce in 2026?",
      "What is Neo Group, and who founded it?",
      "How have Neo Group's total client assets changed over time?",
      "How much does Neo Group's asset management arm manage?",
      "What funding has Neo Group raised and from whom?",
      "What is Neo Group's latest disclosed valuation?",
      "Who leads Neo Wealth?",
      "What will Neo Group do with the 2026 Peak XV money?",
      "What is Neo's infrastructure fund and what has it bought?",
      "What is the Neo Secondaries Fund?",
      "Who leads Neo Group's investment banking business?",
      "What is Neo Equities?",
      "How many people work at Neo Group and where are its offices?",
      "Which legal entities make up Neo Group?",
      "Has Neo Group made any acquisitions?",
      "What has Neo Group said about AI or technology?",
      "Does Neo Group offer insurance or estate planning?",
      "What awards has Neo Group won?",
    ],
  },
  {
    title: "Wealth and funds market",
    questions: [
      "How does Neo's private credit business compare with competitors?",
      "How does Neo Group compare in size with 360 ONE and Nuvama?",
      "What does Neo's multi-family office do, and who competes with it?",
      "What are the key trends in India's AIF market?",
      "How fast is India's ultra-wealthy population growing?",
      "Which regulatory changes could affect Neo Group's fund business?",
    ],
  },
];

export const QUESTION_COUNT = QUESTION_GROUPS.reduce((n, g) => n + g.questions.length, 0);