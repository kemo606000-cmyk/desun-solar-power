import { useEffect, useRef, useState } from "react";
import { COMPANY } from "./data";
import type { ChatTurn } from "./aiEngine";
import { askDesunAI } from "./aiApi";
import "./ai.css";

type Message = ChatTurn;

function renderFormattedMessage(text: string) {
  const lines = text.split("\n");

  return (
    <>
      {lines.map((line, lineIndex) => {
        const parts = line.split(/(\*\*[^*]+\*\*)/g);

        return (
          <span key={lineIndex}>
            {lineIndex > 0 && <br />}
            {parts.map((part, partIndex) => {
              if (
                part.startsWith("**") &&
                part.endsWith("**") &&
                part.length > 4
              ) {
                return (
                  <strong key={partIndex}>
                    {part.slice(2, -2)}
                  </strong>
                );
              }

              return <span key={partIndex}>{part}</span>;
            })}
          </span>
        );
      })}
    </>
  );
}


const SUGGESTIONS = [
  { icon: "☀", text: "On-Grid vs Off-Grid: what’s the difference?" },
  { icon: "🏭", text: "What solar system is best for a factory?" },
  { icon: "🔋", text: "Do I need batteries with On-Grid?" },
  { icon: "💡", text: "Integrated or Split-Type street light?" },
];

export function AIFloatingButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="desun-ai-fab" onClick={onClick}>
      <span className="ai-spark">✦</span>
      <span>DESUN AI</span>
    </button>
  );
}

export default function AIAssistant({ onClose }: { onClose?: () => void }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [typing, setTyping] = useState(false);

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const close = () => {
    setOpen(false);
    onClose?.();
  };

  const reset = () => {
    setMessages([]);
    setInput("");
    setTyping(false);
  };

 const ask = async (value: string) => {
  const text = value.trim();

  if (!text || typing) return;

  const history = messages.slice();

  setInput("");
  setMessages(m => [...m, { role: "user", text }]);
  setTyping(true);

  try {
    const answer = await askDesunAI(text, history);

    setMessages(m => [
      ...m,
      {
        role: "assistant",
        text: answer,
      },
    ]);
  } catch (error) {
    console.error("DESUN AI error:", error);

    setMessages(m => [
      ...m,
      {
        role: "assistant",
        text:
          "معلش، حصلت مشكلة في الاتصال بـ DESUN AI. حاول تاني بعد لحظات.",
      },
    ]);
  } finally {
    setTyping(false);
  }
};

  if (!open) return <AIFloatingButton onClick={() => setOpen(true)} />;

  return (
    <div
      className="desun-ai-backdrop"
      onMouseDown={e => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section className="desun-ai-window">
        <header className="desun-ai-header">
          <div className="ai-brand-mark">✦</div>

          <div className="ai-header-copy">
            <strong>DESUN AI</strong>
            <span>Smart Solar Assistant</span>
          </div>

          <button className="ai-header-btn" onClick={reset} aria-label="Reset chat">
            ↻
          </button>

          <button className="ai-header-btn" onClick={close} aria-label="Close">
            ×
          </button>
        </header>

        <div className="desun-ai-body">
          {messages.length === 0 ? (
            <>
              <div className="ai-welcome">
                <div className="ai-welcome-icon">✦</div>

                <div className="ai-welcome-copy">
                  <h2>Hello! I’m DESUN AI</h2>
                  <p>
                    Ask me about DESUN solutions, solar systems, batteries,
                    projects, or engineering.
                  </p>
                </div>
              </div>

              <div className="ai-suggestions">
                {SUGGESTIONS.map(s => (
                  <button
                    key={s.text}
                    className="ai-suggestion"
                    onClick={() => ask(s.text)}
                  >
                    <span className="suggestion-icon">{s.icon}</span>
                    <span>{s.text}</span>
                    <span className="suggestion-arrow">›</span>
                  </button>
                ))}
              </div>

              <div className="ai-tip">
                <span className="tip-icon">i</span>
                <div className="ai-tip-copy">
                  <strong>Ask naturally</strong>
                  <span>
                    Arabic, English, and follow-up questions are supported.
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="ai-chat">
              <div className="ai-message ai-message-assistant">
                Hi! I’m DESUN AI. What would you like to know?
              </div>

              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`ai-message ${
                    m.role === "user"
                      ? "ai-message-user"
                      : "ai-message-assistant"
                  }`}
                >
                  {renderFormattedMessage(m.text)}
                </div>
              ))}

              {typing && (
                <div className="ai-typing">
                  <i />
                  <i />
                  <i />
                </div>
              )}

              <div ref={endRef} />
            </div>
          )}
        </div>

        <div className="desun-ai-composer">
          <div className="ai-input-row">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter") ask(input);
              }}
              placeholder="Ask about DESUN..."
            />

            <button
              className="ai-send"
              onClick={() => ask(input)}
              disabled={!input.trim() || typing}
              aria-label="Send"
            >
              ↑
            </button>
          </div>

          <div className="ai-footer-note">
            {COMPANY.name} · AI Knowledge Assistant
          </div>
        </div>
      </section>
    </div>
  );
}
