# RichieStudio

A Replit-style IDE that runs entirely in your browser — create a project from a
template, edit HTML/CSS/JS with syntax highlighting, and watch it run in a live
preview with a real console. Build your own apps and websites with zero setup.

## Features

- **Project dashboard** — create apps from six starter templates (website,
  landing page, React app, JS playground, canvas art, blank); projects persist
  in your browser's local storage.
- **Code editor** — custom lightweight editor with syntax highlighting for
  HTML/CSS/JS/JSON/Markdown, line numbers, auto-indent, bracket auto-close and
  2-space tabs.
- **File explorer** — create, rename and delete files; nested folders via
  paths like `src/app.js`; tabbed editing.
- **Live preview** — your project is bundled into a sandboxed iframe and
  re-runs as you type (auto-run) or on demand (Run).
- **Console** — `console.log/info/warn/error`, runtime errors and unhandled
  promise rejections from the running app are captured and displayed.
- **AI pair programmer** — optional Gemini-powered assistant that proposes
  complete file edits you can apply with one click.
- **Export** — download any project as a single self-contained HTML file.

## Run locally

**Prerequisites:** Node.js

1. Install dependencies: `npm install`
2. *(Optional, for the AI assistant)* set `GEMINI_API_KEY` in `.env.local`
3. Start the dev server: `npm run dev`

## Stack

React 19 · TypeScript · Vite 6 · Tailwind CSS 4 · Framer Motion · Google GenAI
