import type { ChatTurn } from "./aiEngine";

const API_URL =
  import.meta.env.VITE_AI_API_URL ||
  `http://${window.location.hostname}:3001`;

export async function askDesunAI(
  message: string,
  history: ChatTurn[]
): Promise<string> {
  const response = await fetch(`${API_URL}/api/ai`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message,
      history: history.map(turn => ({
        role: turn.role,
        content: turn.text,
      })),
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.error || "DESUN AI request failed");
  }

  return data.answer;
}