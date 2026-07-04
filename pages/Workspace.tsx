import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConsoleLevel, ConsoleMessage, Project } from '../types';
import { saveProject } from '../services/storageService';
import { FileEdit } from '../services/geminiService';
import { buildPreviewDoc } from '../utils/preview';
import { fileName, languageOf, normalizePath } from '../utils/ide';
import Editor from '../components/Editor';
import EditorTabs from '../components/EditorTabs';
import FileExplorer from '../components/FileExplorer';
import PreviewPane from '../components/PreviewPane';
import ConsolePanel from '../components/ConsolePanel';
import AiAssistant from '../components/AiAssistant';

interface WorkspaceProps {
  project: Project;
  onBack: () => void;
}

const AUTORUN_DELAY = 800;

let consoleMsgId = 0;

const Workspace: React.FC<WorkspaceProps> = ({ project, onBack }) => {
  const [name, setName] = useState(project.name);
  const [files, setFiles] = useState<Record<string, string>>(project.files);
  const firstFile = Object.keys(project.files).sort()[0] ?? null;
  const [tabs, setTabs] = useState<string[]>(firstFile ? [firstFile] : []);
  const [activeFile, setActiveFile] = useState<string | null>(firstFile);
  const [preview, setPreview] = useState({ files: project.files, runId: 1 });
  const [autoRun, setAutoRun] = useState(true);
  const [messages, setMessages] = useState<ConsoleMessage[]>([]);
  const [showAi, setShowAi] = useState(false);
  const [mobileView, setMobileView] = useState<'code' | 'preview'>('code');
  const [saved, setSaved] = useState(true);

  // ── Layout (drag-resizable panes) ──
  const [explorerW, setExplorerW] = useState(220);
  const [previewPct, setPreviewPct] = useState(44);
  const [consolePct, setConsolePct] = useState(28);
  const shellRef = useRef<HTMLDivElement>(null);

  // ── Persistence (debounced autosave) ──
  useEffect(() => {
    setSaved(false);
    const t = setTimeout(() => {
      saveProject({ ...project, name, files, updatedAt: Date.now() });
      setSaved(true);
    }, 600);
    return () => clearTimeout(t);
  }, [files, name]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Run ──
  const run = useCallback((currentFiles: Record<string, string>) => {
    setMessages([]);
    setPreview((p) => ({ files: { ...currentFiles }, runId: p.runId + 1 }));
  }, []);

  useEffect(() => {
    if (!autoRun) return;
    const t = setTimeout(() => run(files), AUTORUN_DELAY);
    return () => clearTimeout(t);
  }, [files, autoRun, run]);

  const pushConsole = useCallback((level: ConsoleLevel, text: string) => {
    setMessages((prev) => {
      const next = [...prev, { id: ++consoleMsgId, level, text, ts: Date.now() }];
      return next.length > 500 ? next.slice(-500) : next; // cap memory
    });
  }, []);

  // ── File operations ──
  const openFile = (path: string) => {
    setTabs((t) => (t.includes(path) ? t : [...t, path]));
    setActiveFile(path);
    setMobileView('code');
  };

  const closeTab = (path: string) => {
    setTabs((t) => {
      const next = t.filter((p) => p !== path);
      if (activeFile === path) setActiveFile(next[next.length - 1] ?? null);
      return next;
    });
  };

  const createFile = (rawPath: string) => {
    const path = normalizePath(rawPath);
    if (!path) return;
    if (!(path in files)) setFiles((f) => ({ ...f, [path]: '' }));
    openFile(path);
  };

  const renamePath = (oldPath: string, newPath: string) => {
    if (newPath in files) return;
    setFiles((f) => {
      const next: Record<string, string> = {};
      for (const p of Object.keys(f)) {
        const moved =
          p === oldPath ? newPath : p.startsWith(`${oldPath}/`) ? newPath + p.slice(oldPath.length) : p;
        next[moved] = f[p];
      }
      return next;
    });
    const remap = (p: string) =>
      p === oldPath ? newPath : p.startsWith(`${oldPath}/`) ? newPath + p.slice(oldPath.length) : p;
    setTabs((t) => t.map(remap));
    setActiveFile((a) => (a ? remap(a) : a));
  };

  const deletePath = (path: string, isFolder: boolean) => {
    const label = isFolder ? `folder "${path}" and everything in it` : `"${fileName(path)}"`;
    if (!window.confirm(`Delete ${label}? This cannot be undone.`)) return;
    const gone = (p: string) => p === path || (isFolder && p.startsWith(`${path}/`));
    setFiles((f) => Object.fromEntries(Object.entries(f).filter(([p]) => !gone(p))));
    setTabs((t) => {
      const next = t.filter((p) => !gone(p));
      if (activeFile && gone(activeFile)) setActiveFile(next[next.length - 1] ?? null);
      return next;
    });
  };

  const applyAiEdit = (edit: FileEdit) => {
    const path = normalizePath(edit.path);
    setFiles((f) => ({ ...f, [path]: edit.content }));
    openFile(path);
  };

  const exportHtml = () => {
    const blob = new Blob([buildPreviewDoc(files)], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name.replace(/[^\w-]+/g, '-').toLowerCase() || 'project'}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ── Pane resizing ──
  const startDrag = (
    e: React.PointerEvent,
    apply: (dx: number, dy: number, rect: DOMRect) => void
  ) => {
    e.preventDefault();
    const rect = shellRef.current?.getBoundingClientRect();
    if (!rect) return;
    const move = (ev: PointerEvent) => apply(ev.clientX, ev.clientY, rect);
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      document.body.style.cursor = '';
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const activeLanguage = useMemo(
    () => (activeFile ? languageOf(activeFile) : 'text'),
    [activeFile]
  );

  const toolbarBtn =
    'inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-400 transition-all duration-150 hover:bg-surface-dark-highlight hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-background-dark text-slate-100">
      {/* ── Top bar ── */}
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border-dark-subtle bg-surface-dark-2 px-3">
        <button onClick={onBack} title="Back to projects" className={toolbarBtn}>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">grid_view</span>
          <span className="hidden sm:inline">Projects</span>
        </button>
        <div className="h-5 w-px bg-border-dark" aria-hidden="true" />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-label="Project name"
          className="min-w-0 max-w-52 rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-bold tracking-tight text-slate-100 outline-none transition-colors duration-150 hover:border-border-dark focus:border-primary/60"
        />
        <span
          className={`hidden items-center gap-1 text-[11px] sm:flex ${saved ? 'text-slate-600' : 'text-slate-500'}`}
        >
          <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
            {saved ? 'cloud_done' : 'cloud_sync'}
          </span>
          {saved ? 'Saved' : 'Saving…'}
        </span>

        <div className="flex-1" />

        {/* Mobile code/preview switch */}
        <div className="flex overflow-hidden rounded-lg border border-border-dark md:hidden">
          {(['code', 'preview'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setMobileView(v)}
              className={`px-2.5 py-1 text-xs font-semibold capitalize transition-colors duration-150 ${
                mobileView === v ? 'bg-primary text-white' : 'text-slate-400'
              }`}
            >
              {v}
            </button>
          ))}
        </div>

        <label className={`${toolbarBtn} hidden cursor-pointer select-none md:inline-flex`} title="Re-run automatically as you type">
          <input
            type="checkbox"
            checked={autoRun}
            onChange={(e) => setAutoRun(e.target.checked)}
            className="h-3.5 w-3.5 accent-[#137fec]"
          />
          Auto-run
        </label>
        <button onClick={exportHtml} title="Download as a single HTML file" className={`${toolbarBtn} hidden sm:inline-flex`}>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">download</span>
          Export
        </button>
        <button
          onClick={() => setShowAi((s) => !s)}
          title="Toggle AI assistant"
          className={`${toolbarBtn} ${showAi ? 'bg-info-muted text-info hover:bg-info-muted hover:text-info' : ''}`}
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">auto_awesome</span>
          <span className="hidden sm:inline">AI</span>
        </button>
        <button
          onClick={() => run(files)}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-white shadow-lg shadow-primary/25 transition-all duration-150 hover:bg-primary-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">play_arrow</span>
          Run
        </button>
      </header>

      {/* ── Main shell ── */}
      <div ref={shellRef} className="flex min-h-0 flex-1">
        {/* File explorer */}
        <aside
          style={{ width: explorerW }}
          className={`shrink-0 border-r border-border-dark-subtle ${mobileView === 'code' ? 'hidden sm:block' : 'hidden md:block'}`}
        >
          <FileExplorer
            files={Object.keys(files)}
            activeFile={activeFile}
            onOpen={openFile}
            onCreateFile={createFile}
            onRename={renamePath}
            onDelete={deletePath}
          />
        </aside>
        <div
          role="separator"
          aria-orientation="vertical"
          onPointerDown={(e) =>
            startDrag(e, (x, _y, rect) => setExplorerW(Math.min(400, Math.max(140, x - rect.left))))
          }
          className="hidden w-1 shrink-0 cursor-col-resize bg-transparent transition-colors duration-150 hover:bg-primary/50 sm:block"
        />

        {/* Editor column */}
        <section
          className={`min-w-0 flex-1 flex-col ${mobileView === 'code' ? 'flex' : 'hidden'} md:flex`}
        >
          <EditorTabs tabs={tabs} activeFile={activeFile} onSelect={setActiveFile} onClose={closeTab} />
          {activeFile !== null && activeFile in files ? (
            <div className="min-h-0 flex-1">
              <Editor
                key={activeFile}
                value={files[activeFile]}
                language={activeLanguage}
                onChange={(v) => setFiles((f) => ({ ...f, [activeFile]: v }))}
              />
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-[#0d1424] text-center">
              <span className="material-symbols-outlined text-5xl text-slate-700" aria-hidden="true">code_off</span>
              <p className="text-sm font-semibold text-slate-500">No file open</p>
              <p className="text-xs text-slate-600">Pick a file from the explorer or create a new one.</p>
            </div>
          )}
        </section>

        <div
          role="separator"
          aria-orientation="vertical"
          onPointerDown={(e) =>
            startDrag(e, (x, _y, rect) =>
              setPreviewPct(Math.min(75, Math.max(20, ((rect.right - x) / rect.width) * 100)))
            )
          }
          className="hidden w-1 shrink-0 cursor-col-resize bg-border-dark-subtle transition-colors duration-150 hover:bg-primary/50 md:block"
        />

        {/* Preview + console column */}
        <section
          style={{ width: `${previewPct}%` }}
          className={`min-w-0 flex-col md:flex ${mobileView === 'preview' ? 'flex !w-full' : 'hidden'}`}
        >
          <div style={{ height: `${100 - consolePct}%` }} className="min-h-0">
            <PreviewPane
              files={preview.files}
              runId={preview.runId}
              onConsole={pushConsole}
              onRun={() => run(files)}
            />
          </div>
          <div
            role="separator"
            aria-orientation="horizontal"
            onPointerDown={(e) =>
              startDrag(e, (_x, y, rect) =>
                setConsolePct(Math.min(70, Math.max(10, ((rect.bottom - y) / rect.height) * 100)))
              )
            }
            className="h-1 shrink-0 cursor-row-resize bg-border-dark-subtle transition-colors duration-150 hover:bg-primary/50"
          />
          <div className="min-h-0 flex-1">
            <ConsolePanel messages={messages} onClear={() => setMessages([])} />
          </div>
        </section>

        {/* AI assistant */}
        {showAi && (
          <aside className="hidden w-80 shrink-0 lg:block">
            <AiAssistant files={files} onApplyEdit={applyAiEdit} onClose={() => setShowAi(false)} />
          </aside>
        )}
      </div>
    </div>
  );
};

export default Workspace;
