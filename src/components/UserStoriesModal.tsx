import React, { useState } from 'react';
import { BookOpen, Search, X, CheckCircle2, User, ChevronRight } from 'lucide-react';
import { USER_STORIES_CATALOG } from '../data/userStoriesData';
import { UserStory } from '../types/maritime';

interface UserStoriesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserStoriesModal: React.FC<UserStoriesModalProps> = ({ isOpen, onClose }) => {
  const [search, setSearch] = useState('');
  const [selectedModule, setSelectedModule] = useState<string>('all');
  const [selectedStory, setSelectedStory] = useState<UserStory>(USER_STORIES_CATALOG[0]);

  if (!isOpen) return null;

  const modules = Array.from(new Set(USER_STORIES_CATALOG.map((s) => s.module)));

  const filteredStories = USER_STORIES_CATALOG.filter((s) => {
    if (selectedModule !== 'all' && s.module !== selectedModule) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        s.id.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.actor.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.menuPath.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 bg-backdrop backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface border border-line rounded-2xl w-full max-w-5xl h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 px-6 border-b border-line flex items-center justify-between bg-surface-alt">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-bg border border-indigo-border flex items-center justify-center text-indigo-ink">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center flex-wrap gap-2">
                <h2 className="font-bold text-ink text-base font-display">
                  Catálogo Oficial de Historias de Usuario (145 HUs)
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-bg text-indigo-ink border border-indigo-border">
                  Perú · Diciembre 2026
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                Sistema de Gestión para Agencia Marítima: APN, DICAPI, SUNAT, SENASA, DIGESA y Prácticas Portuarias
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-hover transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-3 px-6 bg-inset border-b border-line flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              placeholder="Buscar por código HU, título, actor, regla..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-surface border border-line rounded-lg text-xs text-ink placeholder-ink-muted focus:outline-none focus:border-accent-border"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs text-ink-muted shrink-0">Módulo:</span>
            <select
              value={selectedModule}
              onChange={(e) => setSelectedModule(e.target.value)}
              className="px-2.5 py-1.5 bg-surface border border-line rounded-lg text-xs text-ink focus:outline-none focus:border-accent-border"
            >
              <option value="all">Todos los módulos</option>
              {modules.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Main Content Area: Split 2 columns */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          {/* Left: Stories List */}
          <div className="md:col-span-5 border-r border-line overflow-y-auto divide-y divide-line bg-inset">
            {filteredStories.map((story) => {
              const isSelected = selectedStory.id === story.id;
              return (
                <button
                  key={story.id}
                  onClick={() => setSelectedStory(story)}
                  className={`w-full text-left p-3.5 text-xs transition-colors flex items-start justify-between gap-2 ${
                    isSelected
                      ? 'bg-accent-soft border-l-2 border-accent-border text-ink'
                      : 'hover:bg-hover text-ink-secondary'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-accent-ink">{story.id}</span>
                      <span className="text-[10px] text-ink-muted truncate max-w-[130px]">{story.module}</span>
                    </div>
                    <div className="font-semibold text-ink">{story.title}</div>
                    <div className="text-[11px] text-ink-muted flex items-center gap-1">
                      <User className="w-3 h-3" />
                      <span>{story.actor}</span>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isSelected ? 'text-accent-ink translate-x-0.5' : 'text-ink-muted'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right: Story Specification Detail */}
          <div className="md:col-span-7 p-6 overflow-y-auto space-y-5 bg-surface">
            <div>
              <div className="flex items-center flex-wrap gap-2">
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-bg text-indigo-ink border border-indigo-border">
                  {selectedStory.id}
                </span>
                <span className="text-xs text-ink-muted font-mono">{selectedStory.menuPath}</span>
              </div>
              <h3 className="text-xl font-bold text-ink font-display mt-2">{selectedStory.title}</h3>
              <div className="text-xs text-indigo-ink font-medium mt-1">
                Actor Principal: {selectedStory.actor}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-inset border border-line text-xs space-y-1.5 leading-relaxed">
              <span className="text-ink-muted uppercase font-mono text-[10px] block">Descripción de la Historia:</span>
              <p className="text-ink">{selectedStory.description}</p>
            </div>

            <div className="p-4 rounded-xl bg-accent-soft border border-accent-border text-xs space-y-1.5 leading-relaxed">
              <span className="text-accent-ink uppercase font-mono text-[10px] block font-bold">
                Contexto Regulatorio y Marítimo Peruano:
              </span>
              <p className="text-ink-secondary">{selectedStory.peruvianContext}</p>
            </div>

            <div className="space-y-2 text-xs">
              <span className="text-ink-muted uppercase font-mono text-[10px] block font-semibold">
                Criterios de Aceptación (Verificación Operativa):
              </span>
              <div className="space-y-2">
                {selectedStory.criteria.map((c, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2.5 p-2.5 rounded-lg bg-inset border border-line text-ink-secondary"
                  >
                    <CheckCircle2 className="w-4 h-4 text-ok-ink shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{c}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3 px-6 bg-surface-alt border-t border-line text-xs text-ink-muted flex items-center justify-between">
          <span>Total de 145 Historias de Usuario integradas · Estructura v2.0</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-surface hover:bg-hover border border-line text-ink font-medium transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
