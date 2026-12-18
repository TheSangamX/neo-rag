// Talks to the Python backend (api.py in the main folder).
// When deployed, the website and the API share one address, so the URL is empty.
// For local development, .env.local sets it to http://localhost:8000.

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

export type Source = {
  number: number;
  title: string;
  date: string;
  date_basis: "published" | "approximate" | "accessed";
  url: string;
};

export type Answer = {
  answer: string;
  sources: Source[];
};

export async function askQuestion(question: string): Promise<Answer> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
  } catch {
    throw new Error("Couldn't reach the research service. Check your connection and ask again.");
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.detail ?? "The research service couldn't answer. Ask again in a minute.");
  }
  return response.json();
}

// The free server sleeps when nobody uses it. Calling this on page load wakes it up.
export async function wakeUp(): Promise<boolean> {
  try {
    const response = await fetch(`${API_URL}/api/health`, { cache: "no-store" });
    return response.ok;
  } catch {
    return false;
  }
}
