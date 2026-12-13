import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { askDesunAI, AssistantRequestError } from "./aiApi";
import { apiBase } from "./apiConfig";
import { SolarMark } from "./AIFloatingButton";
import { useAuth } from "./auth";
import type { ChatTurn } from "./aiEngine";
import {
  IconArrowUp, IconBattery, IconChevronRight, IconFactory,
  IconRefresh, IconStreetlight, IconSun, IconX,
} from "./icons";
import { useI18n } from "./i18n";

const SUGGESTIONS = [
  { Icon: IconSun, question: "How do on-grid and off-grid solar compare?" },
  { Icon: IconFactory, question: "What solar system suits a factory?" },
  { Icon: IconBattery, question: "Does an on-grid system need batteries?" },
  { Icon: IconStreetlight, question: "Should I choose integrated or split solar street lights?" },
];

function inlineMessage(text: string) {
  return text.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) return <code key={index}>{part.slice(1, -1)}</code>;
    return <Fragment key={index}>{part}</Fragment>;
  });
}

function renderFormattedMessage(text: string) {
  const lines = text.split(/\r?\n/);
  const cells = (line: string) => line.trim().replace(/^\||\|$/g, "").split("|").map(value => value.trim());
  const displayed = [];
  for (let index = 0; index < lines.length; index++) {
    const header = lines[index];
    const delimiter = lines[index + 1] ?? "";
    if (header.includes("|") && delimiter.includes("|") && cells(delimiter).every(cell => /^:?-{3,}:?$/.test(cell))) {
      const columns = cells(header);
      const tableKey = index;
      index += 2;
      const rows = [];
      while (index < lines.length && lines[index].includes("|") && cells(lines[index]).length === columns.length) {
        rows.push(cells(lines[index++]));
      }
      index--;
      displayed.push(<div className="ai-table-scroll" key={tableKey}><table>
        <thead><tr>{columns.map((name, column) => <th key={column} scope="col">{inlineMessage(name)}</th>)}</tr></thead>
        <tbody>{rows.map((row, number) => <tr key={number}>{row.map((cell, column) => <td key={column}>{inlineMessage(cell)}</td>)}</tr>)}</tbody>
      </table></div>);
    } else {
      const line = header.replace(/^#{1,6}\s+/, "");
      displayed.push(<div key={index}>{line ? inlineMessage(line) : <br/>}</div>);
    }
  }
  return displayed;
}

type Message = ChatTurn & { failed?: boolean; elapsedMs?: number; status?: number };

function requestCopy(lang: string) {
  return lang === "ar" ? {
    waiting: "في انتظار رد DESUN AI من الخادم.", done: "تم استلام الرد من الخادم.", failed: "لم يكتمل الطلب.", label: "تم الرد", error: "فشل الطلب"
  } : lang === "zh" ? {
    waiting: "正在等待 DESUN AI 服务器响应。", done: "已收到服务器响应。", failed: "请求未完成。", label: "已响应", error: "请求失败"
  } : {
    waiting: "Waiting for the DESUN AI server to respond.", done: "Response received from the server.", failed: "The request did not complete.", label: "Response received", error: "Request failed"
  };
}

export default function AIAssistant({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang, t } = useI18n();
  const copy = requestCopy(lang);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [typing, setTyping] = useState(false);
  const [draftAnswer, setDraftAnswer] = useState("");
  const { session, loading } = useAuth();
  const canAsk = !!session?.access_token && !!apiBase && !loading;
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const requestVersion = useRef(0);
  const busyRef = useRef(false);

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
  }, [open, messages, typing, draftAnswer]);

  function close() {
    cancel();
    onClose();
  }

  function cancel() {
    requestVersion.current++;
    request.current?.abort();
    busyRef.current = false;
    setDraftAnswer("");
    setTyping(false);
  }

  function reset() {
    // An answer already in flight belongs to the previous conversation.
    cancel();
    setMessages([]);
    setInput("");
    setTyping(false);
  }

  async function ask(value: string, retry = false) {
    const text = value.trim();
    if (!canAsk || !text || text.length > 1900 || busyRef.current) return;
    busyRef.current = true;
    const started = performance.now();
    const version = ++requestVersion.current;
    const previous = retry ? messages.slice(0, -2) : messages;
    const history = previous.filter(turn => !turn.failed);
    setInput("");
    setMessages([...previous, { role: "user", text }]);
    setTyping(true);
    const controller = new AbortController();
    request.current = controller;
    const timeout = setTimeout(() => controller.abort(), 50000);
    try {
      // The existing API accepts free text and history, with no locale field.
      const prompt = lang === "zh" ? `请用简体中文回答以下问题。\n\n${text}` : text;
      const answer = await askDesunAI(prompt, history, {
        token: session?.access_token, signal: controller.signal,
        onDelta: delta => { if (version === requestVersion.current) setDraftAnswer(delta); },
      });
      if (typeof answer !== "string" || !answer.trim()) throw new Error("Empty AI response");
      if (version === requestVersion.current) {
        setMessages(items => [...items, { role: "assistant", text: answer, elapsedMs: performance.now() - started }]);
      }
    } catch (error) {
      if (version === requestVersion.current) {
        setMessages(items => [...items, { role: "assistant", text: "", failed: true, elapsedMs: performance.now() - started, status: error instanceof AssistantRequestError ? error.status : undefined }]);
      }
    } finally {
      clearTimeout(timeout);
      if (version === requestVersion.current) {
        request.current = null;
        setDraftAnswer("");
        busyRef.current = false;
        setTyping(false);
      }
    }
  }

  return (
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
                      disabled={!canAsk} onClick={() => { headingRef.current?.focus(); void ask(t(question)); }}>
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
                  {message.role === "assistant" && message.elapsedMs !== undefined && (
                    <details className="desun-request-status">
                      <summary>{message.failed ? copy.error : copy.label} · {new Intl.NumberFormat(lang, {maximumFractionDigits:1}).format(message.elapsedMs / 1000)}s</summary>
                      {message.failed ? copy.failed : copy.done}
                    </details>
                  )}
                  <div dir="auto">{message.failed
                    ? t(message.status === 401 ? "Sign in to use DESUN AI" : message.status === 429 ? "DESUN AI is busy. Please try again in a moment." : "DESUN AI couldn’t connect. Please try your question again.")
                    : renderFormattedMessage(message.text)}</div>
                  {message.failed && message.status !== 401 && index === messages.length - 1 && !typing && (
                    <button type="button" className="btn btn-quiet" onClick={() => void ask(messages[index - 1].text, true)}>{t("Retry")}</button>
                  )}
                  {message.status === 401 && <a onClick={close} href="#/account">{t("Sign in")}</a>}
                </div>
              ))}
            </div>
            <div role="status" className="ai-visually-hidden">{typing ? t("Thinking…") : ""}</div>
            {typing && <div className="desun-request-pending">
              {draftAnswer ? <div className="ai-message ai-message-assistant" dir="auto">{renderFormattedMessage(draftAnswer)}</div>
                : <p role="status">{t("Waiting for DESUN AI…")}</p>}
              <button type="button" className="btn btn-quiet" onClick={cancel}>{t("Stop response")}</button>
            </div>}
          </div>

          {!canAsk && <p className="ai-privacy" role="status">{loading ? t("Checking your account…") : !apiBase ? t("Assistant service unavailable. Please try again later.") : <><span>{t("Sign in to use DESUN AI")}. </span><a href="#/account" onClick={close}>{t("Sign in")}</a></>}</p>}
          <p className="ai-privacy">{t("Messages are processed by a third-party AI provider. Avoid sharing account details or private information.")}</p>
          <form className="desun-ai-composer" onSubmit={event => { event.preventDefault(); void ask(input); }}>
            <textarea rows={1} dir="auto" disabled={!canAsk} value={input} maxLength={1900} aria-label={t("Message to DESUN AI")}
              onChange={event => setInput(event.target.value)} placeholder={t("Ask DESUN AI…")}
              onKeyDown={event => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  if (!typing) event.currentTarget.form?.requestSubmit();
                }
              }} />
            <button className="ai-send" type="submit" disabled={!canAsk || typing || !input.trim()} aria-label={t("Send message")}><IconArrowUp size={20}/></button>
          </form>
        </div>
    </dialog>
  );
}
