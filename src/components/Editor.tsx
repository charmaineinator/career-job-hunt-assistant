'use client';

import { useEffect, useState } from "react";
import {
  useEditor,
  EditorContent,
  type Editor as TiptapEditor,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import styles from "./editor.module.css";

type Props = {
  onUpdateDoc?: (text: string) => void;
  onReady?: (editor: TiptapEditor) => void;
};

export function Editor({ onUpdateDoc, onReady }: Props) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({ placeholder: "Untitled Document" }),
    ],
    content: "<p></p>",
    onUpdate: ({ editor }) => onUpdateDoc?.(editor.getText()),
    immediatelyRender: false,
  });

  useEffect(() => {
    if (editor && onReady) {
      onReady(editor);
    }
  }, [editor, onReady]);

  if (!mounted || !editor) return null;

  const run = (cb: () => unknown) => () => {
    editor.chain().focus();
    cb();
  };

  return (
    <div className={styles.shell}>
      <div className={styles.toolbar}>
        <button onClick={run(() => editor.chain().toggleBold().run())}>B</button>
        <button onClick={run(() => editor.chain().toggleItalic().run())}>I</button>
        <button onClick={run(() => editor.chain().toggleUnderline().run())}>U</button>
        <button onClick={run(() => editor.chain().toggleStrike().run())}>S</button>
        <div className={styles.divider} />
        <button onClick={run(() => editor.chain().toggleBulletList().run())}>
          • List
        </button>
        <button onClick={run(() => editor.chain().toggleOrderedList().run())}>
          1. List
        </button>
        <div className={styles.divider} />
        <button onClick={run(() => editor.chain().toggleHeading({ level: 1 }).run())}>
          H1
        </button>
        <button onClick={run(() => editor.chain().toggleHeading({ level: 2 }).run())}>
          H2
        </button>
        <button onClick={run(() => editor.chain().toggleHeading({ level: 3 }).run())}>
          H3
        </button>
        <button onClick={run(() => editor.chain().toggleBlockquote().run())}>
          ❝
        </button>
        <button onClick={run(() => editor.chain().toggleCodeBlock().run())}>
          {"</>"}
        </button>
        <button onClick={run(() => editor.chain().setHorizontalRule().run())}>
          HR
        </button>
        <div className={styles.divider} />
        <button onClick={run(() => editor.chain().undo().run())}>↺ Undo</button>
        <button onClick={run(() => editor.chain().redo().run())}>↻ Redo</button>
        <div className={styles.divider} />
        <button
          onClick={run(() =>
            editor
              .chain()
              .unsetAllMarks()
              .clearNodes()
              .run()
          )}
          title="Clear formatting"
        >
          Clear
        </button>
      </div>
      <div className={styles.surface}>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
