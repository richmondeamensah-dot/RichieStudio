import React, { useEffect, useRef, useState } from 'react';
import { ChatMessage } from '../types';
import { askAssistant, FileEdit, hasApiKey, parseFileEdits } from '../services/geminiService';

interface AiAssistantProps {
  files: Record<string, string>;
  onApplyEdit: (edit: FileEdit) => void;
  onClose: () => void;
}

/** Strip the fenced code blocks out of the reply so the chat stays readable. */
const summarise = (text: string): string =>
  text.replace(/```[^\n`]*\n[\s\S]*?```/g, '').replace(/\n{3,}/g, '\n\n').trim();

const AiAssistant: React.FC<AiAssistantProps> = ({ files, onApplyEdit, onClose }) => {
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const keyAvailable = hasApiKey();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [history, busy]);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    const nextHistory: ChatMessage[] = [...history, { role: 'user', text }];
    setHistory(nextHistory);
    setInput('');
    setBusy(true);
    setError(null);
    try {
      const reply = await askAssistant(nextHistory, files);
      setHistory([...nextHistory, { role: 'assistant', text: reply.text }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The assistant request failed. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden border-l border-border-dark-subtle bg-surface-dark-2">
      <div className="flex shrink-0 items-center justify-between border-b border-border-dark-subtle px-3 py-2">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-slate-500">
          <span className="material-symbols-outlined text-[16px] text-info" aria-hidden="true">auto_awesome</span>
          AI Assistant
        </p>
        <button
          onClick={onClose}
          title="Close assistant"
          className="flex h-6 w-6 items-center justify-center rounded-md text-slate-500 transition-colors duration-150 hover:bg-surface-dark-highlight hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">close</span>
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {!keyAvailable ? (
          <div className="rounded-lg border border-border-dark bg-surface-dark p-4 text-xs leading-relaxed text-slate-400">
            <p className="mb-1 font-semibold text-slate-200">API key required</p>
            <p>
              Set <code className="rounded bg-background-dark px-1 py-0.5 font-mono">GEMINI_API_KEY</code> in a{' '}
              <code className="rounded bg-background-dark px-1 py-0.5 font-mono">.env.local</code> file and restart the
              dev server to enable the AI pair programmer.
            </p>
          </div>
        ) : history.length === 0 ? (
          <div className="px-1 py-2 text-xs leading-relaxed text-slate-500">
            <p className="mb-2 text-slate-300">Ask me to build or change anything, e.g.</p>
            <ul className="list-inside list-disc space-y-1">
              <li>"Add a dark-mode toggle to my page"</li>
              <li>"Create a todo list with localStorage"</li>
              <li>"Make the hero section animated"</li>
            </ul>
          </div>
        ) : (
          history.map((m, i) => (
            <div key={i} className={m.role === 'user' ? 'flex justify-end' : ''}>
              {m.role === 'user' ? (
                <div className="max-w-[90%] rounded-xl rounded-br-sm bg-primary/20 px-3 py-2 text-xs leading-relaxed text-slate-100">
                  {m.text}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="whitespace-pre-wrap text-xs leading-relaxed text-slate-300">
                    {summarise(m.text) || 'Here are the file changes:'}
                  </div>
                  {parseFileEdits(m.text).map((edit) => (
                    <div
                      key={`${i}-${edit.path}`}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border-dark bg-surface-dark px-2.5 py-1.5"
                    >
                      <span className="truncate font-mono text-[11px] text-slate-300">{edit.path}</span>
                      <button
                        onClick={() => onApplyEdit(edit)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md bg-primary/15 px-2 py-1 text-[11px] font-semibold text-primary transition-colors duration-150 hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">check</span>
                        Apply
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
        {busy && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="h-3 w-3 animate-spin rounded-full border-2 border-slate-600 border-t-primary" aria-hidden="true" />
            Thinking…
          </div>
        )}
        {error && (
          <div className="rounded-lg bg-danger-muted px-3 py-2 text-xs text-danger">{error}</div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="shrink-0 border-t border-border-dark-subtle p-2.5">
        <div className="flex items-end gap-1.5 rounded-lg border border-border-dark bg-background-dark px-2 py-1.5 focus-within:border-primary/60">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            rows={2}
            disabled={!keyAvailable}
            placeholder={keyAvailable ? 'Describe what to build…' : 'Add an API key to chat'}
            aria-label="Message the AI assistant"
            className="max-h-32 min-w-0 flex-1 resize-none bg-transparent text-xs leading-relaxed text-slate-100 outline-none placeholder:text-slate-600 disabled:cursor-not-allowed"
          />
          <button
            onClick={send}
            disabled={!keyAvailable || busy || !input.trim()}
            title="Send"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-white transition-all duration-150 hover:bg-primary-hover disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">send</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AiAssistant;
