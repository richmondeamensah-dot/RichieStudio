import React from 'react';
import { fileName, iconOf } from '../utils/ide';

interface EditorTabsProps {
  tabs: string[];
  activeFile: string | null;
  onSelect: (path: string) => void;
  onClose: (path: string) => void;
}

const EditorTabs: React.FC<EditorTabsProps> = ({ tabs, activeFile, onSelect, onClose }) => (
  <div className="flex h-9 shrink-0 items-end gap-0.5 overflow-x-auto border-b border-border-dark-subtle bg-surface-dark-2 px-1.5 pt-1">
    {tabs.map((path) => {
      const { icon, color } = iconOf(path);
      const isActive = path === activeFile;
      return (
        <div
          key={path}
          onClick={() => onSelect(path)}
          title={path}
          className={`group flex h-8 min-w-0 max-w-44 cursor-pointer items-center gap-1.5 rounded-t-lg border-x border-t px-2.5 text-xs transition-colors duration-150 ${
            isActive
              ? 'border-border-dark-subtle bg-[#0d1424] text-slate-100'
              : 'border-transparent text-slate-500 hover:bg-surface-dark-highlight/40 hover:text-slate-300'
          }`}
        >
          <span className={`material-symbols-outlined text-[14px] ${color}`} aria-hidden="true">{icon}</span>
          <span className="truncate font-medium">{fileName(path)}</span>
          <button
            onClick={(e) => { e.stopPropagation(); onClose(path); }}
            title={`Close ${fileName(path)}`}
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded transition-colors duration-150 hover:bg-surface-dark-highlight hover:text-white ${
              isActive ? 'text-slate-500' : 'text-transparent group-hover:text-slate-500'
            }`}
          >
            <span className="material-symbols-outlined text-[12px]" aria-hidden="true">close</span>
          </button>
        </div>
      );
    })}
  </div>
);

export default EditorTabs;
