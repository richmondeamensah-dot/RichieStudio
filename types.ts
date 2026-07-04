// ─── RichieStudio — shared types ─────────────────────────────────────────────

/** A project is a flat map of file paths → contents, plus metadata. */
export interface Project {
  id: string;
  name: string;
  templateId: string;
  /** path (e.g. "index.html", "src/app.js") → file contents */
  files: Record<string, string>;
  createdAt: number;
  updatedAt: number;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  icon: string; // material symbol name
  accent: string; // hex used for the card accent
  files: Record<string, string>;
}

export type Language = 'html' | 'css' | 'javascript' | 'json' | 'markdown' | 'text';

export type ConsoleLevel = 'log' | 'info' | 'warn' | 'error';

export interface ConsoleMessage {
  id: number;
  level: ConsoleLevel;
  text: string;
  ts: number;
}

/** A node in the derived file tree (projects store flat paths). */
export interface TreeNode {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children: TreeNode[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}
