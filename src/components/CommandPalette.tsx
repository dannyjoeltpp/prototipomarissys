import React, { useState, useEffect } from 'react';
import {
  Search,
  Ship,
  Package,
  ShieldCheck,
  BookOpen,
  ArrowRight,
  Compass
} from 'lucide-react';
import { Scale, CargoItem, Container, DamRecord, UserStory } from '../types/maritime';
import { USER_STORIES_CATALOG } from '../data/userStoriesData';
import { ActiveTab, MENU_MODULES_V2 } from '../data/menuStructure';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  scales: Scale[];
  cargoItems: CargoItem[];
  containers: Container[];
  damRecords: DamRecord[];
  onSelectScale: (scale: Scale) => void;
  onSelectUserStory: (story: UserStory) => void;
  onNavigateToTab: (tab: ActiveTab, subSection?: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  scales,
  cargoItems,
  containers,
  damRecords,
  onSelectScale,
  onSelectUserStory,
  onNavigateToTab
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.toLowerCase().trim();

  const matchedModules = q
    ? MENU_MODULES_V2.flatMap((mod) => {
        const modMatch = mod.label.toLowerCase().includes(q);
        const matchingSubs = mod.subOptions.filter(
          (sub) =>
            modMatch ||
            sub.label.toLowerCase().includes(q) ||
            sub.items?.some((item) => item.toLowerCase().includes(q))
        );
        return matchingSubs.map((sub) => ({ mod, sub }));
      }).slice(0, 6)
    : [];

  const matchedScales = q
    ? scales.filter(
        (s) =>
          s.vesselName.toLowerCase().includes(q) ||
          s.scaleNumber.toLowerCase().includes(q) ||
          s.imo.includes(q)
      )
    : scales.slice(0, 3);

  const matchedCargo = q
    ? cargoItems.filter(
        (c) =>
          c.blNumber.toLowerCase().includes(q) ||
          c.consigneeOrShipper.toLowerCase().includes(q) ||
          c.consigneeRuc.includes(q)
      )
    : [];

  const matchedContainers = q
    ? containers.filter(
        (c) =>
          c.number.toLowerCase().includes(q) || c.sealNumber.toLowerCase().includes(q)
      )
    : [];

  const matchedDams = q
    ? damRecords.filter(
        (d) =>
          d.damNumber.toLowerCase().includes(q) || d.consigneeName.toLowerCase().includes(q)
      )
    : [];

  const matchedStories = q
    ? USER_STORIES_CATALOG.filter(
        (s) =>
          s.id.toLowerCase().includes(q) ||
          s.title.toLowerCase().includes(q) ||
          s.menuPath.toLowerCase().includes(q)
      ).slice(0, 4)
    : [];

  const hasAnyResults =
    matchedModules.length > 0 ||
    matchedScales.length > 0 ||
    matchedCargo.length > 0 ||
    matchedContainers.length > 0 ||
    matchedDams.length > 0 ||
    matchedStories.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-backdrop backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-20 p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface border border-line rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input field */}
        <div className="p-4 border-b border-line flex items-center gap-3 bg-surface-alt">
          <Search className="w-5 h-5 text-accent-ink shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Buscar módulo (RRHH, Admin...), nave, IMO, BL, DAM, contenedor o HU..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-ink placeholder-ink-muted focus:outline-none"
          />
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface text-ink-muted border border-line">
            ESC
          </kbd>
        </div>

        {/* Results container */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-4 text-xs">
          {/* Modules & Sub-options */}
          {matchedModules.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[10px] uppercase font-mono text-ink-muted tracking-wider">
                Módulos y Opciones del Menú (v2.0)
              </div>
              <div className="space-y-1">
                {matchedModules.map(({ mod, sub }) => (
                  <button
                    key={`${mod.id}-${sub.id}`}
                    onClick={() => {
                      onNavigateToTab(mod.id, sub.id);
                      onClose();
                    }}
                    className="w-full p-2.5 rounded-lg hover:bg-hover text-left flex items-center justify-between text-ink-secondary transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <Compass className="w-4 h-4 text-accent-ink" />
                      <div>
                        <div className="font-semibold text-ink">
                          {mod.indexNumber}. {mod.label} → <span className="text-accent-ink">{sub.label}</span>
                        </div>
                        {sub.items && (
                          <div className="text-[11px] text-ink-muted truncate max-w-md">
                            {sub.items.join(' · ')}
                          </div>
                        )}
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-accent-ink" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Scales & Vessels */}
          {matchedScales.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[10px] uppercase font-mono text-ink-muted tracking-wider">
                Escalas y Buques
              </div>
              <div className="space-y-1">
                {matchedScales.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      onSelectScale(s);
                      onNavigateToTab('operaciones', 'escalas');
                      onClose();
                    }}
                    className="w-full p-2.5 rounded-lg hover:bg-hover text-left flex items-center justify-between text-ink-secondary transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <Ship className="w-4 h-4 text-accent-ink" />
                      <div>
                        <div className="font-semibold text-ink">
                          {s.vesselName} <span className="font-mono text-xs text-ink-muted">({s.scaleNumber})</span>
                        </div>
                        <div className="text-[11px] text-ink-muted">
                          IMO: {s.imo} · Puerto: {s.portName} · Estado: {s.status}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-accent-ink" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Cargo & BL */}
          {matchedCargo.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[10px] uppercase font-mono text-ink-muted tracking-wider">
                Conocimientos de Embarque (BL)
              </div>
              <div className="space-y-1">
                {matchedCargo.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      onNavigateToTab('carga', 'importaciones');
                      onClose();
                    }}
                    className="w-full p-2.5 rounded-lg hover:bg-hover text-left flex items-center justify-between text-ink-secondary transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <Package className="w-4 h-4 text-info-ink" />
                      <div>
                        <div className="font-mono font-semibold text-ink">{c.blNumber}</div>
                        <div className="text-[11px] text-ink-muted">
                          {c.consigneeOrShipper} (RUC: {c.consigneeRuc})
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-info-ink" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Containers */}
          {matchedContainers.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[10px] uppercase font-mono text-ink-muted tracking-wider">
                Contenedores y Tracking
              </div>
              <div className="space-y-1">
                {matchedContainers.map((cnt) => (
                  <button
                    key={cnt.number}
                    onClick={() => {
                      onNavigateToTab('carga', 'contenedores');
                      onClose();
                    }}
                    className="w-full p-2.5 rounded-lg hover:bg-hover text-left flex items-center justify-between text-ink-secondary transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <Package className="w-4 h-4 text-ok-ink" />
                      <div>
                        <div className="font-mono font-semibold text-ink">
                          {cnt.number} <span className="text-ink-muted text-xs">({cnt.type})</span>
                        </div>
                        <div className="text-[11px] text-ink-muted">
                          Ubicación: {cnt.currentLocation} · Precinto: {cnt.sealNumber}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-ok-ink" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* DAM Records */}
          {matchedDams.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[10px] uppercase font-mono text-ink-muted tracking-wider">
                Declaraciones Aduaneras (DAM)
              </div>
              <div className="space-y-1">
                {matchedDams.map((dam) => (
                  <button
                    key={dam.id}
                    onClick={() => {
                      onNavigateToTab('aduanas', 'dam');
                      onClose();
                    }}
                    className="w-full p-2.5 rounded-lg hover:bg-hover text-left flex items-center justify-between text-ink-secondary transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-warn-ink" />
                      <div>
                        <div className="font-mono font-semibold text-ink">
                          {dam.damNumber}{' '}
                          <span className="uppercase text-[10px] px-1.5 py-0.5 rounded bg-warn-bg text-warn-ink border border-warn-border">
                            Canal {dam.channel}
                          </span>
                        </div>
                        <div className="text-[11px] text-ink-muted">
                          {dam.consigneeName} · {dam.status}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-warn-ink" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* User Stories */}
          {matchedStories.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[10px] uppercase font-mono text-ink-muted tracking-wider">
                Historias de Usuario
              </div>
              <div className="space-y-1">
                {matchedStories.map((story) => (
                  <button
                    key={story.id}
                    onClick={() => {
                      onSelectUserStory(story);
                      onClose();
                    }}
                    className="w-full p-2.5 rounded-lg hover:bg-hover text-left flex items-center justify-between text-ink-secondary transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <BookOpen className="w-4 h-4 text-indigo-ink" />
                      <div>
                        <div className="font-semibold text-ink">
                          <span className="font-mono text-accent-ink">{story.id}</span> · {story.title}
                        </div>
                        <div className="text-[11px] text-ink-muted">
                          {story.menuPath} · {story.actor}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-indigo-ink" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {q && !hasAnyResults && (
            <div className="p-8 text-center text-ink-muted">
              No se encontraron coincidencias para &quot;{query}&quot;.
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="p-3 bg-surface-alt border-t border-line flex items-center justify-between text-[11px] text-ink-muted font-mono">
          <span>MARISYS Quick Lookup · 14 Módulos</span>
          <div className="flex items-center gap-3">
            <span>ESC para cerrar</span>
          </div>
        </div>
      </div>
    </div>
  );
};
