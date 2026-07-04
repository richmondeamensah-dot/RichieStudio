import { normalizePath } from './ide';

// ─── Preview bundling ────────────────────────────────────────────────────────
// Turns a project's virtual file system into a single self-contained HTML
// document for the sandboxed <iframe srcDoc>. Local <link> / <script src>
// references are inlined; a console bridge forwards logs to the parent.

export const PREVIEW_MESSAGE_SOURCE = 'richiestudio-preview';

const CONSOLE_BRIDGE = `<script>
(function () {
  var fmt = function (v) {
    try {
      if (typeof v === 'string') return v;
      if (v instanceof Error) return v.stack || (v.name + ': ' + v.message);
      if (typeof v === 'function') return v.toString();
      if (v === undefined) return 'undefined';
      var seen = [];
      return JSON.stringify(v, function (k, val) {
        if (typeof val === 'object' && val !== null) {
          if (seen.indexOf(val) !== -1) return '[Circular]';
          seen.push(val);
        }
        return typeof val === 'function' ? val.toString() : val;
      }, 2);
    } catch (e) { return String(v); }
  };
  var send = function (level, args) {
    try {
      parent.postMessage({
        source: '${PREVIEW_MESSAGE_SOURCE}',
        level: level,
        text: args.map(fmt).join(' ')
      }, '*');
    } catch (e) { /* ignore */ }
  };
  ['log', 'info', 'warn', 'error', 'debug'].forEach(function (m) {
    var orig = console[m] ? console[m].bind(console) : function () {};
    console[m] = function () {
      var args = Array.prototype.slice.call(arguments);
      send(m === 'debug' ? 'log' : m, args);
      orig.apply(null, args);
    };
  });
  window.addEventListener('error', function (e) {
    send('error', [e.message + (e.lineno ? ' (line ' + e.lineno + ')' : '')]);
  });
  window.addEventListener('unhandledrejection', function (e) {
    send('error', ['Uncaught (in promise): ' + fmt(e.reason)]);
  });
})();
</script>`;

/** Escape inline JS so it can't prematurely close its wrapping script tag. */
const safeInlineJs = (js: string): string => js.replace(/<\/script/gi, '<\\/script');

const findFile = (files: Record<string, string>, ref: string): string | undefined => {
  const clean = normalizePath(ref.split(/[?#]/)[0]);
  if (clean in files) return files[clean];
  // fall back to a basename match so "src/app.js" resolves from "./app.js" refs
  const base = clean.split('/').pop();
  const hit = Object.keys(files).find((p) => p.split('/').pop() === base);
  return hit !== undefined ? files[hit] : undefined;
};

const isLocalRef = (ref: string): boolean =>
  !!ref && !/^(https?:)?\/\//i.test(ref) && !ref.startsWith('data:');

/** Build the final srcDoc for the preview iframe. */
export const buildPreviewDoc = (files: Record<string, string>): string => {
  const htmlEntry =
    'index.html' in files
      ? files['index.html']
      : files[Object.keys(files).find((p) => p.endsWith('.html')) ?? ''];

  let doc: string;
  if (htmlEntry !== undefined) {
    doc = htmlEntry;

    // Inline local stylesheets
    doc = doc.replace(/<link\b[^>]*>/gi, (tag) => {
      if (!/rel\s*=\s*["']?stylesheet/i.test(tag)) return tag;
      const href = /href\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1];
      if (!href || !isLocalRef(href)) return tag;
      const css = findFile(files, href);
      return css !== undefined ? `<style>\n${css}\n</style>` : tag;
    });

    // Inline local scripts (preserve type="module" etc.)
    doc = doc.replace(/<script\b([^>]*)>\s*<\/script>/gi, (tag, attrs: string) => {
      const src = /src\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1];
      if (!src || !isLocalRef(src)) return tag;
      const js = findFile(files, src);
      if (js === undefined) return tag;
      const rest = attrs.replace(/\s*src\s*=\s*["'][^"']*["']/i, '');
      return `<script${rest}>\n${safeInlineJs(js)}\n</script>`;
    });
  } else {
    // No HTML entry — synthesise a shell around any css/js files (JS playground)
    const css = Object.keys(files).filter((p) => p.endsWith('.css'));
    const js = Object.keys(files).filter((p) => /\.(m?js|jsx)$/.test(p));
    doc = `<!DOCTYPE html>
<html><head><meta charset="UTF-8">
${css.map((p) => `<style>\n${files[p]}\n</style>`).join('\n')}
</head><body>
${js.map((p) => `<script>\n${safeInlineJs(files[p])}\n</script>`).join('\n')}
</body></html>`;
  }

  // Console bridge must run before any user code
  if (/<head[^>]*>/i.test(doc)) {
    doc = doc.replace(/<head[^>]*>/i, (m) => `${m}\n${CONSOLE_BRIDGE}`);
  } else {
    doc = CONSOLE_BRIDGE + doc;
  }
  return doc;
};
