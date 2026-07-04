import { GoogleGenAI } from '@google/genai';
import { ChatMessage } from '../types';

// ─── AI coding assistant (Gemini) ────────────────────────────────────────────

export const hasApiKey = (): boolean => Boolean(process.env.API_KEY);

export interface FileEdit {
  path: string;
  content: string;
}

export interface AssistantReply {
  text: string;
  edits: FileEdit[];
}

const SYSTEM_INSTRUCTION = `You are the built-in AI pair programmer of RichieStudio, a browser IDE for HTML/CSS/JS projects (no build step, no npm — external libraries only via CDN <script> tags).

When the user asks you to write or change code, reply with a short explanation followed by one fenced code block PER FILE you create or modify. Tag each block with the file path on the fence line like:

\`\`\`html file=index.html
...full file contents...
\`\`\`

Rules:
- Always output the COMPLETE file contents in each block, never fragments or diffs.
- Only include files you actually change or add.
- Keep explanations brief; the code is the deliverable.`;

/** Extract \`\`\`lang file=path ...\`\`\` blocks from the model's markdown reply. */
export const parseFileEdits = (markdown: string): FileEdit[] => {
  const edits: FileEdit[] = [];
  const re = /```[^\n`]*?file=([^\s`]+)[^\n`]*\n([\s\S]*?)```/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(markdown)) !== null) {
    edits.push({ path: m[1].trim(), content: m[2].replace(/\n$/, '') + '\n' });
  }
  return edits;
};

export const askAssistant = async (
  history: ChatMessage[],
  files: Record<string, string>
): Promise<AssistantReply> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const filesContext = Object.entries(files)
    .map(([path, content]) => `--- ${path} ---\n${content}`)
    .join('\n\n');

  const contents = history.map((m) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.text }],
  }));
  // Prepend the current project state to the latest user message
  const last = contents[contents.length - 1];
  last.parts[0].text = `Current project files:\n\n${filesContext}\n\n---\n\nUser request: ${last.parts[0].text}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents,
    config: { systemInstruction: SYSTEM_INSTRUCTION },
  });

  const text = response.text ?? 'No response generated.';
  return { text, edits: parseFileEdits(text) };
};
