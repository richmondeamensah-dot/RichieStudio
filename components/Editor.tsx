import React, { useMemo, useRef } from 'react';
import { Language } from '../types';
import { highlight } from '../utils/highlight';

interface EditorProps {
  value: string;
  language: Language;
  onChange: (value: string) => void;
}

const SHARED_TEXT_CLS =
  'font-mono text-[13px] leading-6 whitespace-pre p-4 m-0';

const PAIRS: Record<string, string> = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };

/**
 * Lightweight code editor: a transparent <textarea> stacked over a
 * syntax-highlighted <pre>, with scroll positions kept in sync.
 */
const Editor: React.FC<EditorProps> = ({ value, language, onChange }) => {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const highlighted = useMemo(() => highlight(value, language), [value, language]);
  const lineCount = useMemo(() => value.split('\n').length, [value]);

  const syncScroll = () => {
    const ta = taRef.current;
    if (!ta) return;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
  };

  /** Insert text at the caret, preserving the browser undo stack when possible. */
  const insertText = (ta: HTMLTextAreaElement, text: string) => {
    ta.focus();
    // execCommand keeps native undo; fall back to setRangeText
    if (!document.execCommand?.('insertText', false, text)) {
      ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end');
      onChange(ta.value);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const ta = e.currentTarget;
    const { selectionStart: start, selectionEnd: end } = ta;

    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        // Dedent current line by up to two leading spaces
        const lineStart = ta.value.lastIndexOf('\n', start - 1) + 1;
        const spaces = /^ {1,2}/.exec(ta.value.slice(lineStart))?.[0].length ?? 0;
        if (spaces > 0) {
          ta.setSelectionRange(lineStart, lineStart + spaces);
          insertText(ta, '');
          ta.setSelectionRange(Math.max(lineStart, start - spaces), Math.max(lineStart, end - spaces));
        }
      } else {
        insertText(ta, '  ');
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const lineStart = ta.value.lastIndexOf('\n', start - 1) + 1;
      const indent = /^[ \t]*/.exec(ta.value.slice(lineStart, start))?.[0] ?? '';
      const prevChar = ta.value[start - 1];
      const extra = prevChar === '{' || prevChar === '(' || prevChar === '[' ? '  ' : '';
      insertText(ta, `\n${indent}${extra}`);
      return;
    }

    // Auto-close brackets & quotes when nothing is selected
    if (start === end && PAIRS[e.key] && !e.ctrlKey && !e.metaKey) {
      const next = ta.value[start];
      // Don't double up when typing a closing quote that's already there
      if (PAIRS[e.key] === e.key && next === e.key) {
        e.preventDefault();
        ta.setSelectionRange(start + 1, start + 1);
        return;
      }
      if (next === undefined || /[\s)\]},;]/.test(next)) {
        e.preventDefault();
        insertText(ta, e.key + PAIRS[e.key]);
        ta.setSelectionRange(start + 1, start + 1);
      }
      return;
    }

    // Skip over an auto-closed character
    if (start === end && [')', ']', '}'].includes(e.key) && ta.value[start] === e.key) {
      e.preventDefault();
      ta.setSelectionRange(start + 1, start + 1);
    }
  };

  return (
    <div className="flex h-full min-h-0 bg-[#0d1424]">
      {/* Line numbers */}
      <div
        ref={gutterRef}
        aria-hidden="true"
        className="w-12 shrink-0 overflow-hidden select-none border-r border-border-dark-subtle bg-[#0d1424] py-4 text-right font-mono text-[13px] leading-6 text-slate-600"
      >
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i} className="pr-3">{i + 1}</div>
        ))}
      </div>

      {/* Code surface */}
      <div className="relative flex-1 min-w-0">
        <pre
          ref={preRef}
          aria-hidden="true"
          className={`${SHARED_TEXT_CLS} pointer-events-none absolute inset-0 overflow-hidden text-slate-200`}
        >
          <code dangerouslySetInnerHTML={{ __html: highlighted + '\n\n' }} />
        </pre>
        <textarea
          ref={taRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={syncScroll}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="Code editor"
          className={`${SHARED_TEXT_CLS} absolute inset-0 h-full w-full resize-none overflow-auto bg-transparent text-transparent caret-slate-100 outline-none selection:bg-primary/30`}
        />
      </div>
    </div>
  );
};

export default Editor;
