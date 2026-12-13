import type { ChatTurn } from "./aiEngine";
import { apiUrl } from "./apiConfig";

export async function readAnswerStream(stream: ReadableStream<Uint8Array>, onDelta?: (text: string) => void) {
  const reader = stream.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let buffered = "";
  let answer = "";
  try {
    for (;;) {
      const packet = await reader.read();
      buffered += decoder.decode(packet.value, { stream: !packet.done });
      for (;;) {
        const boundary = /\r?\n\r?\n/.exec(buffered);
        if (!boundary) break;
        const block = buffered.slice(0, boundary.index);
        buffered = buffered.slice(boundary.index + boundary[0].length);
        const data = block.split(/\r?\n/).filter(line => line.startsWith("data:")).map(line => line.slice(5).trimStart()).join("\n");
        if (!data) continue;
        const event = JSON.parse(data);
        if (event.error) throw new Error("DESUN AI response interrupted");
        if (typeof event.delta === "string") {
          answer += event.delta;
          onDelta?.(answer);
        }
        if (event.done === true && answer.trim()) return answer;
      }
      if (packet.done) throw new Error("DESUN AI response interrupted");
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export class AssistantRequestError extends Error {
  constructor(readonly status: number) { super("DESUN AI request failed"); }
}

export async function askDesunAI(message: string, history: ChatTurn[], options: {
  token?: string;
  signal: AbortSignal;
  onDelta?: (text: string) => void;
}) {
  if (!options.token) throw new AssistantRequestError(401);
  const response = await fetch(apiUrl("/api/ai"), {
    method: "POST",
    signal: options.signal,
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream, application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: JSON.stringify({
      message,
      history: history.slice(-5).map(turn => ({ role: turn.role, content: turn.text.slice(0, 1000) })),
    }),
  });
  if (!response.ok) throw new AssistantRequestError(response.status);
  if (response.headers.get("content-type")?.includes("text/event-stream") && response.body) {
    return readAnswerStream(response.body, options.onDelta);
  }
  const data = await response.json();
  if (typeof data.answer !== "string" || !data.answer.trim()) throw new Error("DESUN AI returned no answer");
  return data.answer;
}
