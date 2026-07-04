import { Project } from '../types';
import { uid } from '../utils/ide';

// ─── Project persistence (localStorage) ──────────────────────────────────────

const KEY = 'richiestudio_projects_v1';

export const loadProjects = (): Project[] => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const persist = (projects: Project[]): void => {
  try {
    localStorage.setItem(KEY, JSON.stringify(projects));
  } catch (e) {
    console.error('RichieStudio: failed to persist projects', e);
  }
};

export const saveProject = (project: Project): Project[] => {
  const projects = loadProjects();
  const idx = projects.findIndex((p) => p.id === project.id);
  if (idx === -1) projects.unshift(project);
  else projects[idx] = project;
  persist(projects);
  return projects;
};

export const deleteProject = (id: string): Project[] => {
  const projects = loadProjects().filter((p) => p.id !== id);
  persist(projects);
  return projects;
};

export const createProject = (
  name: string,
  templateId: string,
  files: Record<string, string>
): Project => {
  const now = Date.now();
  const project: Project = {
    id: uid(),
    name,
    templateId,
    files: { ...files },
    createdAt: now,
    updatedAt: now,
  };
  saveProject(project);
  return project;
};

export const duplicateProject = (source: Project): Project =>
  createProject(`${source.name} (copy)`, source.templateId, source.files);
