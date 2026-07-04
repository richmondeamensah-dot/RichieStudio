import React, { useEffect, useRef } from 'react';
import { ConsoleMessage } from '../types';

interface ConsolePanelProps {
  messages: ConsoleMessage[];
  onClear: () => void;
}

const LEVEL_STYLES: Record<string, { icon: string; cls: string }> = {
  log: { icon: 'chevron_right', cls: 'text-slate-300' },
  info: { icon: 'info', cls: 'text-sky-400' },
  warn: { icon: 'warning', cls: 'text-warning' },
  error: { icon: 'cancel', cls: 'text-danger' },
};

const ConsolePanel: React.FC<ConsolePanelProps> = ({ messages, onClear }) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const errorCount = messages.filter((m) => m.level === 'error').length;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length]);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-surface-dark-2">
      <div className="flex shrink-0 items-center justify-between border-b border-border-dark-subtle px-3 py-1.5">
        <div className="flex items-center gap-2">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Console</p>
          {errorCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-danger-muted px-2 py-0.5 text-[10px] font-semibold text-danger">
              {errorCount} {errorCount === 1 ? 'error' : 'errors'}
            </span>
          )}
        </div>
        <button
          onClick={onClear}
          title="Clear console"
          className="flex h-6 w-6 items-center justify-center rounded-md text-slate-500 transition-colors duration-150 hover:bg-surface-dark-highlight hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">block</span>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-1 font-mono text-[12px] leading-5">
        {messages.length === 0 ? (
          <p className="px-3 py-3 text-slate-600">
            Console output from your app appears here — try <span className="text-slate-400">console.log(…)</span>
          </p>
        ) : (
          messages.map((m) => {
            const style = LEVEL_STYLES[m.level] ?? LEVEL_STYLES.log;
            return (
              <div
                key={m.id}
                className={`flex items-start gap-1.5 border-b border-border-dark-subtle/50 px-2 py-1 ${
                  m.level === 'error' ? 'bg-danger-muted/40' : m.level === 'warn' ? 'bg-warning-muted/30' : ''
                }`}
              >
                <span className={`material-symbols-outlined mt-0.5 text-[13px] ${style.cls}`} aria-hidden="true">
                  {style.icon}
                </span>
                <pre className={`m-0 min-w-0 flex-1 whitespace-pre-wrap break-words font-mono ${style.cls}`}>{m.text}</pre>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default ConsolePanel;
