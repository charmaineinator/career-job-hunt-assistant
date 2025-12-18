'use client';

import { useCallback, useState } from "react";
import styles from "./chat.module.css";

type Msg = { role: "user" | "assistant"; text: string };

type Props = {
  docText?: string;
  onAssistantMarkdown?: (markdown: string) => void;
};

export function ChatPanel({ docText, onAssistantMarkdown }: Props) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(async () => {
    if (!input.trim()) return;

    const nextHistory = [...messages, { role: "user", text: input }];
    setMessages(nextHistory);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory,
          context: docText ?? "",
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error("No response body");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages([...nextHistory, { role: "assistant", text: acc }]);
      }

      if (acc && onAssistantMarkdown) {
        onAssistantMarkdown(acc.trim());
      }
    } catch (err) {
      console.error(err);
      setError("Could not reach the model. Check your API key and try again.");
      setMessages([
        ...nextHistory,
        { role: "assistant", text: "Sorry, something went wrong." },
      ]);
    } finally {
      setLoading(false);
    }
  }, [docText, input, messages, onAssistantMarkdown]);

  return (
    <div className={styles.shell}>
      <div className={styles.header}>
        <div>
          <div className={styles.label}>Chat</div>
          <div className={styles.sub}>Grounded in your document</div>
        </div>
        <div className={styles.modelBadge}>LLM</div>
      </div>

      <div className={styles.list}>
        {messages.length === 0 && (
          <div className={styles.placeholder}>
            Ask questions, request edits, or summarize your doc.
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`${styles.bubble} ${styles[m.role]}`}>
            {m.text}
          </div>
        ))}
        {loading && <div className={styles.typing}>Thinking…</div>}
        {error && <div className={styles.error}>{error}</div>}
      </div>

      <div className={styles.inputArea}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
          placeholder="Type a question here or @ reference doc content…"
        />
        <div className={styles.actions}>
          <button onClick={sendMessage} disabled={loading}>
            {loading ? "Sending…" : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
