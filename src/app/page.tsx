'use client';

import { useCallback, useRef, useState } from "react";
import { marked } from "marked";
import type { Editor as TiptapEditor } from "@tiptap/react";
import styles from "./page.module.css";
import { Editor } from "../components/Editor";
import { ChatPanel } from "../components/ChatPanel";

export default function Home() {
  const [docText, setDocText] = useState("");
  const editorRef = useRef<TiptapEditor | null>(null);

  const appendMarkdownToEditor = useCallback(
    (markdown: string) => {
      if (!editorRef.current) return;
      const html = marked.parse(markdown, { async: false }) as string;
      editorRef.current
        .chain()
        .focus()
        .insertContent(`<p></p>${html}<p></p>`)
        .run();
    },
    []
  );

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <div className={styles.titleGroup}>
          <div className={styles.brand}>Career and Job Hunt Assistant</div>
          <div className={styles.subtitle}>Editor + chat sidecar</div>
        </div>
        <div className={styles.actions}>
          <button className={styles.pill}>Upgrade</button>
          <button className={styles.iconBtn} title="Share">
            Share
          </button>
        </div>
      </header>

      <main className={styles.workspace}>
        <section className={styles.editorPane}>
          <Editor
            onUpdateDoc={setDocText}
            onReady={(editor) => {
              editorRef.current = editor;
            }}
          />
        </section>
        <section className={styles.chatPane}>
          <ChatPanel
            docText={docText}
            onAssistantMarkdown={appendMarkdownToEditor}
          />
        </section>
      </main>
    </div>
  );
}
