import React, { useEffect, useMemo } from 'react';
import { ConsoleLevel } from '../types';
import { buildPreviewDoc, PREVIEW_MESSAGE_SOURCE } from '../utils/preview';

interface PreviewPaneProps {
  files: Record<string, string>;
  /** Bump to force a re-run of the preview document. */
  runId: number;
  onConsole: (level: ConsoleLevel, text: string) => void;
  onRun: () => void;
}

const PreviewPane: React.FC<PreviewPaneProps> = ({ files, runId, onConsole, onRun }) => {
  // Rebuild only when the user runs — files is snapshotted per runId upstream
  const doc = useMemo(() => buildPreviewDoc(files), [runId, files]);

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      const data = e.data;
      if (data && data.source === PREVIEW_MESSAGE_SOURCE && typeof data.text === 'string') {
        const level: ConsoleLevel = ['log', 'info', 'warn', 'error'].includes(data.level)
          ? data.level
          : 'log';
        onConsole(level, data.text);
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [onConsole]);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border-dark-subtle bg-surface-dark-2 px-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-warning/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-success/70" />
        </span>
        <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md bg-background-dark px-2.5 py-1 text-[11px] text-slate-500">
          <span className="material-symbols-outlined text-[13px]" aria-hidden="true">lock</span>
          <span className="truncate font-mono">preview.richiestudio.app</span>
        </div>
        <button
          onClick={onRun}
          title="Reload preview"
          className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition-colors duration-150 hover:bg-surface-dark-highlight hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">refresh</span>
        </button>
      </div>
      <div className="min-h-0 flex-1 bg-white">
        <iframe
          key={runId}
          title="App preview"
          srcDoc={doc}
          sandbox="allow-scripts allow-modals allow-forms allow-popups allow-pointer-lock"
          className="h-full w-full border-0"
        />
      </div>
    </div>
  );
};

export default PreviewPane;
