import React, { useState } from 'react';
import { Project, Template } from './types';
import { createProject, deleteProject, duplicateProject, loadProjects } from './services/storageService';
import { HIGHLIGHT_CSS } from './utils/highlight';
import Home from './pages/Home';
import Workspace from './pages/Workspace';

const App: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>(() => loadProjects());
  const [openProject, setOpenProject] = useState<Project | null>(null);

  const handleCreate = (template: Template) => {
    const count = projects.filter((p) => p.templateId === template.id).length;
    const name = count === 0 ? `My ${template.name}` : `My ${template.name} ${count + 1}`;
    const project = createProject(name, template.id, template.files);
    setProjects(loadProjects());
    setOpenProject(project);
  };

  const handleDelete = (project: Project) => {
    if (!window.confirm(`Delete "${project.name}"? This cannot be undone.`)) return;
    setProjects(deleteProject(project.id));
  };

  const handleDuplicate = (project: Project) => {
    duplicateProject(project);
    setProjects(loadProjects());
  };

  const handleBack = () => {
    setOpenProject(null);
    setProjects(loadProjects()); // pick up autosaved edits
  };

  return (
    <>
      <style>{HIGHLIGHT_CSS}</style>
      {openProject ? (
        <Workspace key={openProject.id} project={openProject} onBack={handleBack} />
      ) : (
        <Home
          projects={projects}
          onCreate={handleCreate}
          onOpen={setOpenProject}
          onDuplicate={handleDuplicate}
          onDelete={handleDelete}
        />
      )}
    </>
  );
};

export default App;
