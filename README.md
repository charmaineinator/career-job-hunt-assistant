# React Proto – Career and Job Hunt Assistant

A Next.js + Tiptap prototype that pairs a rich-text editor with a right-hand chat sidecar grounded in the document content. Chat streams responses from OpenAI (default: `gpt-4o-mini`). Assistant replies are inserted into the editor (left pane) rendered from markdown via `marked`.

## Stack
- Next.js (App Router, TypeScript)
- Tiptap (`@tiptap/react`, StarterKit, underline, placeholder)
- OpenAI SDK for server-side streaming
- `marked` for converting assistant markdown to HTML before inserting into the editor

## Key Files
- `src/app/page.tsx` – layout shell (top bar, two-column workspace)
- `src/app/page.module.css` – layout styling
- `src/components/Editor.tsx` + `components/editor.module.css` – Tiptap editor + toolbar
- `src/components/ChatPanel.tsx` + `components/chat.module.css` – chat UI with streaming + document grounding
- `src/app/api/chat/route.ts` – streaming proxy to OpenAI; injects doc context
- `src/app/layout.tsx` – sets global metadata (tab title set to “Career and Resume Assistant”)

## Setup
1) Install deps (already done): `npm install`
2) Create `React Proto/.env.local` with your key:
   ```bash
   OPENAI_API_KEY=sk-...
   ```

## Run
```bash
# If PowerShell blocks npm.ps1, use npm.cmd explicitly:
"C:\Program Files\nodejs\npm.cmd" run dev
# (or fix execution policy if preferred)
```
Then open http://localhost:3000.

## Using the Prototype
- Type in the left editor; doc text is passed to the chat endpoint as context.
- Ask questions or request edits in the chat; responses stream token-by-token.
- Assistant responses are inserted into the left editor (markdown rendered to HTML).
- Assistant responses are padded with blank paragraphs when inserted, to give spacing between replies.
- Press Enter to send (Shift+Enter for newline).

## Notes & Tweaks
- Clarify-then-answer: The system prompt asks for up to 3 clarifying questions when the request is underspecified. The assistant is biased to help with CV/LinkedIn/cover letters, interview prep, self-sell, organizing applications/interviews/follow-ups, refreshed job search ideas, affirmations/stress tips, note prompts, interview coaching, and managing multiple CV variants. Calendar-related requests get guidance only (no calendar actions).
- Resume formatting: The assistant is prompted to return markdown-only resumes with strong headings (WORK EXPERIENCE, VOLUNTEER EXPERIENCE, COMPUTER SKILLS, EDUCATION), bold roles/locations, optional italic titles, bulleted accomplishments, and blank-line/HR separation. No images.
- Editor toolbar: bold, italic, underline, strikethrough, bullet/numbered lists, headings (H1/H2/H3), blockquote, code block, horizontal rule, undo/redo, clear formatting.
- SSR/CSR: The editor waits for client mount and uses `immediatelyRender: false` to avoid Tiptap hydration issues in Next.js.
- Model is `gpt-4o-mini` by default; change in `src/app/api/chat/route.ts`.
- Context is sent as plain text (`editor.getText()`); switch to HTML/JSON if you need richer grounding.
- Styling is minimal; adjust `page.module.css`, `editor.module.css`, and `chat.module.css` to match your brand.
