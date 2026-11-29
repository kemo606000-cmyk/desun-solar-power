import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { askDesunAI } from "./aiApi";
import type { ChatTurn } from "./aiEngine";
import {
  IconArrowUp, IconBattery, IconChevronRight, IconFactory,
  IconRefresh, IconStreetlight, IconSun, IconX,
} from "./icons";
import { useI18n } from "./i18n";
import "./ai.css";

const SUGGESTIONS = [
  { Icon: IconSun, question: "How do on-grid and off-grid solar compare?" },
  { Icon: IconFactory, question: "What solar system suits a factory?" },
  { Icon: IconBattery, question: "Does an on-grid system need batteries?" },
  { Icon: IconStreetlight, question: "Should I choose integrated or split solar street lights?" },
];

function SolarMark() {
  return (
    <svg viewBox="0 0 32 32" width="26" height="26" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 23.5h24M7 19h18M10 14.5a6 6 0 0 1 12 0M16 3v3M5.8 7.4l2.1 2.1M26.2 7.4l-2.1 2.1" />
      </g>
    </svg>
  );
}

function renderFormattedMessage(text: string) {
  return text.split(/(\*\*[^*\n]+\*\*)/g).map((part, index) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4
      ? <strong key={index}>{part.slice(2, -2)}</strong>
      : <Fragment key={index}>{part}</Fragment>
  );
}

export function AIFloatingButton({ onClick, expanded = false }: { onClick: () => void; expanded?: boolean }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="desun-ai-fab"
      aria-haspopup="dialog"
      aria-controls="desun-assistant"
      aria-expanded={expanded}
      aria-label={t("Open DESUN AI")}
      onClick={onClick}
    >
      <span className="ai-spark"><SolarMark /></span>
      <bdi className="ai-long-label">DESUN AI</bdi><bdi className="ai-short-label">AI</bdi>
    </button>
  );
}

type Message = ChatTurn & { failed?: boolean };

export default function AIAssistant({ onClose }: { onClose?: () => void }) {
  const { lang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [typing, setTyping] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const requestVersion = useRef(0);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;

    dialog.showModal();
    headingRef.current?.focus({ preventScroll: true });
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Some mobile keyboards resize only the visual viewport.
    const viewport = window.visualViewport;
    function updateBounds() {
      if (!viewport || !dialog) return;
      dialog.style.setProperty("--ai-view-height", viewport.height + "px");
      dialog.style.setProperty("--ai-view-top", viewport.offsetTop + "px");
    }
    updateBounds();
    viewport?.addEventListener("resize", updateBounds);
    viewport?.addEventListener("scroll", updateBounds);
    return () => {
      viewport?.removeEventListener("resize", updateBounds);
      viewport?.removeEventListener("scroll", updateBounds);
      document.body.style.overflow = previousOverflow;
      dialog.close();
    };
  }, [open]);

  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (open && body) body.scrollTop = body.scrollHeight;
  }, [open, messages, typing]);

  function close() {
    setOpen(false);
    onClose?.();
  }

  function reset() {
    // An answer already in flight belongs to the previous conversation.
    requestVersion.current++;
    setMessages([]);
    setInput("");
    setTyping(false);
  }

  async function ask(value: string) {
    const text = value.trim();
    if (!text || typing) return;
    const version = ++requestVersion.current;
    const history = messages.filter(turn => !turn.failed);
    setInput("");
    setMessages(items => [...items, { role: "user", text }]);
    setTyping(true);
    try {
      // The existing API accepts free text and history, with no locale field.
      const prompt = lang === "zh" ? `请用简体中文回答以下问题。\n\n${text}` : text;
      const answer = await askDesunAI(prompt, history);
      if (typeof answer !== "string" || !answer.trim()) throw new Error("Empty AI response");
      if (version === requestVersion.current) {
        setMessages(items => [...items, { role: "assistant", text: answer }]);
      }
    } catch {
      if (version === requestVersion.current) {
        setMessages(items => [...items, { role: "assistant", text: "", failed: true }]);
      }
    } finally {
      if (version === requestVersion.current) setTyping(false);
    }
  }

  return (
    <>
      <AIFloatingButton onClick={() => setOpen(true)} expanded={open} />
      <dialog
        id="desun-assistant"
        className="desun-ai-backdrop"
        ref={dialogRef}
        aria-labelledby="desun-ai-title"
        aria-describedby="desun-ai-description"
        onCancel={event => { event.preventDefault(); close(); }}
        onClick={event => { if (event.target === event.currentTarget) close(); }}
      >
        <div className="desun-ai-window">
          <header className="desun-ai-header">
            <span className="ai-brand-mark"><SolarMark /></span>
            <div className="ai-header-copy">
              <h2 id="desun-ai-title" ref={headingRef} tabIndex={-1}><bdi>DESUN AI</bdi></h2>
              <p id="desun-ai-description">{t("Solar assistant")}</p>
            </div>
            <button type="button" className="ai-header-btn" onClick={reset}
              aria-label={t("New chat")} title={t("New chat")}>
              <IconRefresh size={18} aria-hidden="true" />
            </button>
            <button type="button" className="ai-header-btn" onClick={close}
              aria-label={t("Close assistant")} title={t("Close assistant")}>
              <IconX size={18} aria-hidden="true" />
            </button>
          </header>

          <div className="desun-ai-body" ref={bodyRef}>
            {messages.length === 0 && (
              <>
                <div className="ai-welcome">
                  <h3>{t("What would you like to know?")}</h3>
                  <p>{t("Ask about DESUN projects, solar systems, batteries or engineering.")}</p>
                </div>
                <div className="ai-suggestions">
                  {SUGGESTIONS.map(({ Icon, question }) => (
                    <button type="button" className="ai-suggestion" key={question}
                      onClick={() => { headingRef.current?.focus(); void ask(t(question)); }}>
                      <span className="suggestion-icon"><Icon size={19} aria-hidden="true" /></span>
                      <span>{t(question)}</span>
                      <IconChevronRight className="suggestion-arrow" size={16} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </>
            )}
            <div className="ai-chat" role="log" aria-label={t("Conversation")} aria-live="polite" aria-relevant="additions">
              {messages.map((message, index) => (
                <div key={index} className={`ai-message ai-message-${message.role}`}>
                  <span className="ai-visually-hidden">{message.role === "user" ? t("You said") : t("DESUN AI replied")} </span>
                  <div dir="auto">{message.failed
                    ? t("DESUN AI couldn’t connect. Please try your question again.")
                    : renderFormattedMessage(message.text)}</div>
                </div>
              ))}
            </div>
            <div role="status" className="ai-status">
              {typing && <span className="ai-typing"><i aria-hidden="true" />{t("Thinking…")}</span>}
            </div>
          </div>

          <form className="desun-ai-composer" onSubmit={event => { event.preventDefault(); void ask(input); }}>
            <input dir="auto" type="text" enterKeyHint="send" value={input}
              aria-label={t("Message to DESUN AI")} placeholder={t("Ask DESUN AI…")}
              onChange={event => setInput(event.target.value)}
              onKeyDown={event => {
                if (event.key === "Enter" && (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229)) {
                  event.preventDefault();
                }
              }}
            />
            <button type="submit" className="ai-send" disabled={!input.trim() || typing} aria-label={t("Send message")}>
              <IconArrowUp size={20} aria-hidden="true" />
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
