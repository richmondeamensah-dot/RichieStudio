import React from 'react';
import { motion } from 'framer-motion';
import { Project, Template } from '../types';
import { TEMPLATES, templateById } from '../services/templates';
import { timeAgo } from '../utils/ide';
import { staggerContainer, staggerItem } from '../utils/design';

interface HomeProps {
  projects: Project[];
  onCreate: (template: Template) => void;
  onOpen: (project: Project) => void;
  onDuplicate: (project: Project) => void;
  onDelete: (project: Project) => void;
}

const Home: React.FC<HomeProps> = ({ projects, onCreate, onOpen, onDuplicate, onDelete }) => (
  <div className="h-screen w-full overflow-y-auto bg-background-dark text-slate-100">
    <div className="mx-auto max-w-7xl px-6 py-10 sm:py-16">
      {/* ── Hero ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="mb-12"
      >
        <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">bolt</span>
          RichieStudio
        </p>
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
          What do you want to <span className="gradient-text">build</span> today?
        </h1>
        <p className="mt-3 max-w-xl text-sm font-medium text-slate-400">
          Code websites and apps right in your browser — live preview, console, and an AI pair
          programmer. Everything is saved locally, no setup needed.
        </p>
      </motion.div>

      {/* ── Templates ── */}
      <section aria-labelledby="templates-heading">
        <h2 id="templates-heading" className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-500">
          Start from a template
        </h2>
        <motion.div
          variants={staggerContainer()}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6"
        >
          {TEMPLATES.map((t) => (
            <motion.button
              key={t.id}
              variants={staggerItem}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onCreate(t)}
              className="group flex min-h-11 flex-col items-start rounded-xl border border-border-dark bg-surface-dark p-4 text-left transition-colors duration-200 hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span
                className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg"
                style={{ backgroundColor: `${t.accent}26`, color: t.accent }}
              >
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">{t.icon}</span>
              </span>
              <p className="text-sm font-bold tracking-tight">{t.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{t.description}</p>
            </motion.button>
          ))}
        </motion.div>
      </section>

      {/* ── Projects ── */}
      <section aria-labelledby="projects-heading" className="mt-12">
        <div className="mb-4 flex items-center gap-2">
          <h2 id="projects-heading" className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Your projects
          </h2>
          {projects.length > 0 && (
            <span className="rounded-full bg-surface-dark-highlight px-2 py-0.5 text-[10px] font-semibold text-slate-400">
              {projects.length}
            </span>
          )}
        </div>

        {projects.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border-dark bg-surface-dark/40 px-6 py-14 text-center">
            <span className="material-symbols-outlined text-5xl text-slate-700" aria-hidden="true">rocket_launch</span>
            <p className="text-sm font-bold text-slate-300">No projects yet</p>
            <p className="max-w-xs text-xs leading-relaxed text-slate-500">
              Pick a template above to spin up your first app — it opens straight in the editor.
            </p>
          </div>
        ) : (
          <motion.div
            variants={staggerContainer()}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {projects.map((p) => {
              const t = templateById(p.templateId);
              return (
                <motion.div
                  key={p.id}
                  variants={staggerItem}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => onOpen(p)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && onOpen(p)}
                  className="group cursor-pointer rounded-xl border border-border-dark bg-surface-dark p-5 transition-colors duration-200 hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${t.accent}26`, color: t.accent }}
                    >
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{t.icon}</span>
                    </span>
                    <div className="flex gap-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                      <CardAction icon="content_copy" title="Duplicate project" onClick={(e) => { e.stopPropagation(); onDuplicate(p); }} />
                      <CardAction icon="delete" title="Delete project" danger onClick={(e) => { e.stopPropagation(); onDelete(p); }} />
                    </div>
                  </div>
                  <p className="mt-3 truncate text-base font-bold tracking-tight">{p.name}</p>
                  <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                    <span>{Object.keys(p.files).length} files</span>
                    <span aria-hidden="true">·</span>
                    <span>edited {timeAgo(p.updatedAt)}</span>
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </section>

      <footer className="mt-16 pb-6 text-center text-xs text-slate-600">
        Projects are stored in your browser's local storage.
      </footer>
    </div>
  </div>
);

interface CardActionProps {
  icon: string;
  title: string;
  danger?: boolean;
  onClick: (e: React.MouseEvent) => void;
}

const CardAction: React.FC<CardActionProps> = ({ icon, title, danger, onClick }) => (
  <button
    onClick={onClick}
    title={title}
    className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
      danger ? 'text-slate-500 hover:bg-danger-muted hover:text-danger' : 'text-slate-500 hover:bg-surface-dark-highlight hover:text-white'
    }`}
  >
    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">{icon}</span>
  </button>
);

export default Home;
