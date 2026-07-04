import { Language } from '../types';

// ─── Lightweight regex syntax highlighter ────────────────────────────────────
// Tokenises with one alternation regex per language; every emitted piece is
// HTML-escaped, so the output is safe to inject via dangerouslySetInnerHTML.

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

type Rule = { type: string; re: string };

const span = (type: string, text: string): string =>
  `<span class="tok-${type}">${esc(text)}</span>`;

const JS_KEYWORDS =
  'const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|super|import|from|export|default|try|catch|finally|throw|typeof|instanceof|in|of|async|await|yield|delete|void|this|static|get|set';

const RULES: Record<string, Rule[]> = {
  javascript: [
    { type: 'comment', re: '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/' },
    { type: 'string', re: '`(?:\\\\.|[^`\\\\])*`|"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'' },
    { type: 'keyword', re: `\\b(?:${JS_KEYWORDS})\\b` },
    { type: 'literal', re: '\\b(?:true|false|null|undefined|NaN|Infinity)\\b' },
    { type: 'number', re: '\\b0[xX][0-9a-fA-F]+\\b|\\b\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b' },
    { type: 'func', re: '[A-Za-z_$][\\w$]*(?=\\s*\\()' },
    { type: 'punct', re: '=>|[{}()\\[\\];,.]|[+\\-*/%<>=!&|?:^~]+' },
  ],
  css: [
    { type: 'comment', re: '\\/\\*[\\s\\S]*?\\*\\/' },
    { type: 'string', re: '"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'' },
    { type: 'keyword', re: '@[\\w-]+' },
    { type: 'number', re: '#[0-9a-fA-F]{3,8}\\b|\\b\\d+(?:\\.\\d+)?(?:px|rem|em|vh|vw|s|ms|deg|fr|%)?' },
    { type: 'attr', re: '[\\w-]+(?=\\s*:)' },
    { type: 'func', re: '[\\w-]+(?=\\()' },
    { type: 'tag', re: '\\.[\\w-]+|#[\\w-]+|::?[\\w-]+' },
    { type: 'punct', re: '[{}();:,>~*+]' },
  ],
  json: [
    { type: 'attr', re: '"(?:\\\\.|[^"\\\\])*"(?=\\s*:)' },
    { type: 'string', re: '"(?:\\\\.|[^"\\\\])*"' },
    { type: 'literal', re: '\\b(?:true|false|null)\\b' },
    { type: 'number', re: '-?\\b\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b' },
    { type: 'punct', re: '[{}\\[\\]:,]' },
  ],
  markdown: [
    { type: 'keyword', re: '^#{1,6}[^\\n]*' },
    { type: 'string', re: '`[^`\\n]+`|```[\\s\\S]*?```' },
    { type: 'literal', re: '\\*\\*[^*\\n]+\\*\\*|_[^_\\n]+_' },
    { type: 'func', re: '\\[[^\\]\\n]*\\]\\([^)\\n]*\\)' },
    { type: 'punct', re: '^[-*+>]\\s' },
  ],
};

/** Generic tokeniser: walk the source, emitting highlighted spans. */
const highlightWith = (code: string, rules: Rule[]): string => {
  const master = new RegExp(rules.map((r) => `(${r.re})`).join('|'), 'gm');
  let out = '';
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = master.exec(code)) !== null) {
    if (m.index > last) out += esc(code.slice(last, m.index));
    const idx = m.slice(1).findIndex((g) => g !== undefined);
    out += span(rules[idx].type, m[0]);
    last = m.index + m[0].length;
    if (m[0].length === 0) master.lastIndex++; // safety against zero-width loops
  }
  return out + esc(code.slice(last));
};

/** HTML needs stateful handling: tags vs text vs embedded script/style. */
const highlightHtml = (code: string): string => {
  const re =
    /<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<(script|style)\b[^>]*>[\s\S]*?<\/\1>|<\/?[\w-]+(?:\s+[^<>]*?)?\/?>/gi;
  let out = '';
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code)) !== null) {
    if (m.index > last) out += esc(code.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('<!--')) {
      out += span('comment', tok);
    } else if (tok.startsWith('<!')) {
      out += span('keyword', tok);
    } else if (m[1]) {
      // <script>…</script> or <style>…</style> — highlight inner content
      const inner = /^(<[^>]*>)([\s\S]*)(<\/[\w-]+>)$/.exec(tok);
      if (inner) {
        const lang = m[1].toLowerCase() === 'script' ? RULES.javascript : RULES.css;
        out += highlightTag(inner[1]) + highlightWith(inner[2], lang) + highlightTag(inner[3]);
      } else {
        out += highlightTag(tok);
      }
    } else {
      out += highlightTag(tok);
    }
    last = m.index + tok.length;
  }
  return out + esc(code.slice(last));
};

/** Highlight a single `<tag attr="value">` chunk. */
const highlightTag = (tag: string): string =>
  highlightWith(tag, [
    { type: 'string', re: '"[^"]*"|\'[^\']*\'' },
    { type: 'tag', re: '(?<=<\\/?)[\\w-]+' },
    { type: 'attr', re: '[\\w-]+(?==)' },
    { type: 'punct', re: '[<>/=]' },
  ]);

export const highlight = (code: string, lang: Language): string => {
  try {
    if (lang === 'html') return highlightHtml(code);
    const rules = RULES[lang];
    return rules ? highlightWith(code, rules) : esc(code);
  } catch {
    return esc(code);
  }
};

/** Token colour palette (Tokyo-Night-ish, tuned for the app's slate surfaces). */
export const HIGHLIGHT_CSS = `
.tok-comment { color: #64748b; font-style: italic; }
.tok-string  { color: #9ece6a; }
.tok-keyword { color: #bb9af7; }
.tok-literal { color: #ff9e64; }
.tok-number  { color: #ff9e64; }
.tok-func    { color: #7aa2f7; }
.tok-attr    { color: #73daca; }
.tok-tag     { color: #f7768e; }
.tok-punct   { color: #89a2c8; }
`;
