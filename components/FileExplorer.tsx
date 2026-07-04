import React, { useMemo, useState } from 'react';
import { TreeNode } from '../types';
import { buildTree, fileName, iconOf, normalizePath, parentDir } from '../utils/ide';

interface FileExplorerProps {
  files: string[];
  activeFile: string | null;
  onOpen: (path: string) => void;
  onCreateFile: (path: string) => void;
  onRename: (oldPath: string, newPath: string) => void;
  onDelete: (path: string, isFolder: boolean) => void;
}

const ROW_CLS =
  'group flex min-w-0 items-center gap-1.5 rounded-md px-2 py-1 text-[13px] cursor-pointer transition-colors duration-150';

const FileExplorer: React.FC<FileExplorerProps> = ({
  files, activeFile, onOpen, onCreateFile, onRename, onDelete,
}) => {
  const tree = useMemo(() => buildTree(files), [files]);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [creating, setCreating] = useState<string | null>(null); // parent dir, '' = root
  const [renaming, setRenaming] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const toggleFolder = (path: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(path) ? next.delete(path) : next.add(path);
      return next;
    });

  const commitCreate = () => {
    const name = normalizePath(draft);
    if (name) onCreateFile(creating ? `${creating}/${name}` : name);
    setCreating(null);
    setDraft('');
  };

  const commitRename = () => {
    const name = normalizePath(draft);
    if (renaming && name && name !== fileName(renaming)) {
      const dir = parentDir(renaming);
      onRename(renaming, dir ? `${dir}/${name}` : name);
    }
    setRenaming(null);
    setDraft('');
  };

  const nameInput = (commit: () => void, cancel: () => void, placeholder: string) => (
    <input
      autoFocus
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') commit();
        if (e.key === 'Escape') cancel();
      }}
      placeholder={placeholder}
      spellCheck={false}
      className="w-full min-w-0 rounded border border-primary/60 bg-background-dark px-1.5 py-0.5 font-mono text-[12px] text-slate-100 outline-none placeholder:text-slate-600"
    />
  );

  const renderNode = (node: TreeNode, depth: number): React.ReactNode => {
    const pad = { paddingLeft: `${8 + depth * 14}px` };

    if (renaming === node.path) {
      return (
        <div key={node.path} className={ROW_CLS} style={pad}>
          {nameInput(commitRename, () => { setRenaming(null); setDraft(''); }, 'new name')}
        </div>
      );
    }

    if (node.type === 'folder') {
      const isCollapsed = collapsed.has(node.path);
      return (
        <div key={node.path}>
          <div
            className={`${ROW_CLS} text-slate-300 hover:bg-surface-dark-highlight/60`}
            style={pad}
            onClick={() => toggleFolder(node.path)}
          >
            <span className="material-symbols-outlined text-[16px] text-slate-500" aria-hidden="true">
              {isCollapsed ? 'chevron_right' : 'expand_more'}
            </span>
            <span className="material-symbols-outlined text-[16px] text-sky-500/80" aria-hidden="true">folder</span>
            <span className="truncate font-medium">{node.name}</span>
            <span className="ml-auto hidden shrink-0 items-center gap-0.5 group-hover:flex">
              <RowAction icon="add" title="New file inside" onClick={(e) => { e.stopPropagation(); setCreating(node.path); setDraft(''); }} />
              <RowAction icon="edit" title="Rename folder" onClick={(e) => { e.stopPropagation(); setRenaming(node.path); setDraft(node.name); }} />
              <RowAction icon="delete" title="Delete folder" danger onClick={(e) => { e.stopPropagation(); onDelete(node.path, true); }} />
            </span>
          </div>
          {!isCollapsed && (
            <>
              {creating === node.path && (
                <div className={ROW_CLS} style={{ paddingLeft: `${8 + (depth + 1) * 14}px` }}>
                  {nameInput(commitCreate, () => { setCreating(null); setDraft(''); }, 'filename.ext')}
                </div>
              )}
              {node.children.map((c) => renderNode(c, depth + 1))}
            </>
          )}
        </div>
      );
    }

    const { icon, color } = iconOf(node.path);
    const isActive = node.path === activeFile;
    return (
      <div
        key={node.path}
        className={`${ROW_CLS} ${isActive ? 'bg-primary/15 text-slate-100' : 'text-slate-400 hover:bg-surface-dark-highlight/60 hover:text-slate-200'}`}
        style={pad}
        onClick={() => onOpen(node.path)}
      >
        <span className={`material-symbols-outlined text-[16px] ${color}`} aria-hidden="true">{icon}</span>
        <span className="truncate">{node.name}</span>
        <span className="ml-auto hidden shrink-0 items-center gap-0.5 group-hover:flex">
          <RowAction icon="edit" title="Rename file" onClick={(e) => { e.stopPropagation(); setRenaming(node.path); setDraft(node.name); }} />
          <RowAction icon="delete" title="Delete file" danger onClick={(e) => { e.stopPropagation(); onDelete(node.path, false); }} />
        </span>
      </div>
    );
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-surface-dark-2">
      <div className="flex items-center justify-between border-b border-border-dark-subtle px-3 py-2">
        <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Files</p>
        <button
          onClick={() => { setCreating(''); setDraft(''); }}
          title="New file (use / for folders, e.g. src/app.js)"
          className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition-colors duration-150 hover:bg-surface-dark-highlight hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">note_add</span>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-1.5">
        {creating === '' && (
          <div className={ROW_CLS} style={{ paddingLeft: '8px' }}>
            {nameInput(commitCreate, () => { setCreating(null); setDraft(''); }, 'filename.ext or dir/file.ext')}
          </div>
        )}
        {tree.map((n) => renderNode(n, 0))}
        {files.length === 0 && creating === null && (
          <p className="px-2 py-4 text-center text-xs text-slate-600">No files yet — create one above.</p>
        )}
      </div>
    </div>
  );
};

interface RowActionProps {
  icon: string;
  title: string;
  danger?: boolean;
  onClick: (e: React.MouseEvent) => void;
}

const RowAction: React.FC<RowActionProps> = ({ icon, title, danger, onClick }) => (
  <button
    onClick={onClick}
    title={title}
    className={`flex h-5 w-5 items-center justify-center rounded transition-colors duration-150 ${
      danger ? 'text-slate-500 hover:bg-danger-muted hover:text-danger' : 'text-slate-500 hover:bg-surface-dark-highlight hover:text-white'
    }`}
  >
    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">{icon}</span>
  </button>
);

export default FileExplorer;
