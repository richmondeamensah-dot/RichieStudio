import { Language, TreeNode } from '../types';

// ─── Path helpers ────────────────────────────────────────────────────────────

export const normalizePath = (p: string): string =>
  p.replace(/^\.\//, '').replace(/^\//, '').trim();

export const fileName = (path: string): string => path.split('/').pop() ?? path;

export const parentDir = (path: string): string => {
  const idx = path.lastIndexOf('/');
  return idx === -1 ? '' : path.slice(0, idx);
};

export const joinPath = (dir: string, name: string): string =>
  dir ? `${dir}/${name}` : name;

// ─── Language detection ──────────────────────────────────────────────────────

export const languageOf = (path: string): Language => {
  const ext = (path.split('.').pop() ?? '').toLowerCase();
  switch (ext) {
    case 'html': case 'htm': case 'svg': case 'xml': return 'html';
    case 'css': return 'css';
    case 'js': case 'jsx': case 'ts': case 'tsx': case 'mjs': return 'javascript';
    case 'json': return 'json';
    case 'md': case 'markdown': return 'markdown';
    default: return 'text';
  }
};

export const iconOf = (path: string): { icon: string; color: string } => {
  switch (languageOf(path)) {
    case 'html': return { icon: 'code', color: 'text-orange-400' };
    case 'css': return { icon: 'palette', color: 'text-sky-400' };
    case 'javascript': return { icon: 'javascript', color: 'text-yellow-400' };
    case 'json': return { icon: 'data_object', color: 'text-emerald-400' };
    case 'markdown': return { icon: 'article', color: 'text-slate-400' };
    default: return { icon: 'draft', color: 'text-slate-500' };
  }
};

// ─── File tree ───────────────────────────────────────────────────────────────

/** Build a nested tree from flat file paths. Folders sort first, then A→Z. */
export const buildTree = (paths: string[]): TreeNode[] => {
  const root: TreeNode = { name: '', path: '', type: 'folder', children: [] };

  for (const path of [...paths].sort()) {
    const parts = path.split('/');
    let node = root;
    parts.forEach((part, i) => {
      const isFile = i === parts.length - 1;
      const childPath = parts.slice(0, i + 1).join('/');
      let child = node.children.find((c) => c.path === childPath);
      if (!child) {
        child = { name: part, path: childPath, type: isFile ? 'file' : 'folder', children: [] };
        node.children.push(child);
      }
      node = child;
    });
  }

  const sortNodes = (nodes: TreeNode[]): TreeNode[] => {
    nodes.sort((a, b) =>
      a.type !== b.type ? (a.type === 'folder' ? -1 : 1) : a.name.localeCompare(b.name)
    );
    nodes.forEach((n) => sortNodes(n.children));
    return nodes;
  };
  return sortNodes(root.children);
};

// ─── Misc ────────────────────────────────────────────────────────────────────

export const uid = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const timeAgo = (ts: number): string => {
  const s = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return d < 30 ? `${d}d ago` : new Date(ts).toLocaleDateString();
};
