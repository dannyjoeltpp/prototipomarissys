import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Ship,
  Package,
  FileText,
  Compass,
  Users,
  Truck,
  ShieldCheck,
  Receipt,
  BarChart3,
  BellRing,
  UserCog,
  Settings,
  Globe,
  BookOpen,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { ActiveTab, MENU_MODULES_V2 } from '../data/menuStructure';

export type { ActiveTab };

interface NavigationProps {
  activeTab: ActiveTab;
  activeSubSection: string;
  onNavigate: (tab: ActiveTab, subSection?: string) => void;
  vesselsInPortCount: number;
  openScalesCount: number;
  pendingLevanteCount: number;
  unreadAlertsCount: number;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const MODULE_ICONS: Record<ActiveTab, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  operaciones: Ship,
  carga: Package,
  documentacion: FileText,
  portuarias: Compass,
  clientes: Users,
  logistica: Truck,
  aduanas: ShieldCheck,
  finanzas: Receipt,
  reportes: BarChart3,
  alertas: BellRing,
  rrhh: UserCog,
  administracion: Settings,
  portal_cliente: Globe,
  historias_usuario: BookOpen
};

const GROUP_LABELS: { key: 'operacion' | 'comercial' | 'gestion' | 'sistema'; title: string }[] = [
  { key: 'operacion', title: 'Operaciones y Logística' },
  { key: 'comercial', title: 'Comercial, Finanzas y Reportes' },
  { key: 'gestion', title: 'Control, RR.HH. y Administración' },
  { key: 'sistema', title: 'Portal y Documentación' }
];

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  activeSubSection,
  onNavigate,
  vesselsInPortCount,
  openScalesCount,
  pendingLevanteCount,
  unreadAlertsCount,
  isMobileOpen = false,
  onCloseMobile
}) => {
  const [expandedModule, setExpandedModule] = useState<ActiveTab | null>(activeTab);

  useEffect(() => {
    setExpandedModule(activeTab);
  }, [activeTab]);

  const getBadge = (id: ActiveTab): { count: number; cls: string } | null => {
    if (id === 'operaciones' && vesselsInPortCount > 0) {
      return { count: vesselsInPortCount, cls: 'bg-accent-soft text-accent-ink' };
    }
    if (id === 'aduanas' && pendingLevanteCount > 0) {
      return { count: pendingLevanteCount, cls: 'bg-warn-bg text-warn-ink' };
    }
    if (id === 'alertas' && unreadAlertsCount > 0) {
      return { count: unreadAlertsCount, cls: 'bg-err-bg text-err-ink' };
    }
    return null;
  };

  const handleModuleClick = (moduleId: ActiveTab, firstSubId?: string) => {
    if (activeTab === moduleId) {
      setExpandedModule(prev => (prev === moduleId ? null : moduleId));
    } else {
      setExpandedModule(moduleId);
      onNavigate(moduleId, firstSubId);
      onCloseMobile?.();
    }
  };

  const handleSubOptionClick = (moduleId: ActiveTab, subId: string) => {
    onNavigate(moduleId, subId);
    onCloseMobile?.();
  };

  const sidebarContent = (
    <aside className="w-72 bg-sidebar border-r border-line flex flex-col shrink-0 h-full transition-colors">
      {/* Scrollable 14-module menu */}
      <div className="flex-1 py-4 px-3 space-y-5 overflow-y-auto">
        {GROUP_LABELS.map((grp) => {
          const modules = MENU_MODULES_V2.filter(m => m.group === grp.key);
          return (
            <div key={grp.key}>
              <div className="px-3 pb-1.5 text-[11px] font-semibold text-ink-muted tracking-tight">
                {grp.title}
              </div>

              <div className="space-y-0.5">
                {modules.map((mod) => {
                  const Icon = MODULE_ICONS[mod.id];
                  const isActive = activeTab === mod.id;
                  const isExpanded = expandedModule === mod.id;
                  const badge = getBadge(mod.id);

                  return (
                    <div key={mod.id}>
                      <button
                        type="button"
                        onClick={() => handleModuleClick(mod.id, mod.subOptions[0]?.id)}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors group ${
                          isActive
                            ? 'bg-accent-soft text-accent-ink border border-accent-border'
                            : 'text-ink-secondary hover:text-ink hover:bg-hover border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 transition-colors ${
                              isActive ? 'text-accent-ink' : 'text-ink-muted group-hover:text-ink'
                            }`}
                          />
                          <span className="truncate">
                            <span className="font-mono text-[10px] text-ink-muted mr-1.5 tabular-nums">
                              {String(mod.indexNumber).padStart(2, '0')}
                            </span>
                            {mod.label}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {badge && (
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold tabular-nums ${badge.cls}`}>
                              {badge.count}
                            </span>
                          )}
                          {mod.subOptions.length > 0 && (
                            isExpanded
                              ? <ChevronDown className="w-3.5 h-3.5 text-ink-muted" />
                              : <ChevronRight className="w-3.5 h-3.5 text-ink-muted" />
                          )}
                        </div>
                      </button>

                      {/* Expandable Sub-options from menu_844c3f0e.md */}
                      {isExpanded && mod.subOptions.length > 0 && (
                        <div className="mt-1 ml-4 pl-3 border-l border-line space-y-0.5 py-0.5">
                          {mod.subOptions.map((sub) => {
                            const isSubActive = isActive && activeSubSection === sub.id;
                            return (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={() => handleSubOptionClick(mod.id, sub.id)}
                                className={`w-full text-left px-2.5 py-1.5 rounded-md text-[11px] transition-colors flex flex-col ${
                                  isSubActive
                                    ? 'bg-surface text-accent-ink font-semibold border border-line'
                                    : 'text-ink-muted hover:text-ink hover:bg-hover'
                                }`}
                              >
                                <span className="truncate">{sub.label}</span>
                                {sub.items && sub.items.length > 0 && isSubActive && (
                                  <span className="text-[10px] text-ink-muted font-normal truncate mt-0.5">
                                    {sub.items.join(' · ')}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* User Stories Catalog shortcut inside Sistema group */}
                {grp.key === 'sistema' && (
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('historias_usuario');
                      onCloseMobile?.();
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-ink-secondary hover:text-ink hover:bg-hover transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <BookOpen className="w-4 h-4 text-indigo-ink shrink-0" />
                      <span className="truncate">Catálogo 145 Historias (HU)</span>
                    </div>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Operational Summary */}
      <div className="p-3 border-t border-line bg-sidebar">
        <div className="p-2.5 rounded-lg bg-surface border border-line text-[11px] space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-ink-muted">Escalas Activas</span>
            <span className="font-mono font-semibold text-accent-ink tabular-nums">{openScalesCount}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-ink-muted">Tipo de Cambio USD</span>
            <span className="font-mono text-ink tabular-nums">S/ 3.785</span>
          </div>
          <div className="flex items-center justify-between pt-1 border-t border-line text-[10px]">
            <span className="text-ink-muted">Estructura Funcional</span>
            <span className="text-ok-ink font-medium font-mono">v2.0 · 14 Módulos</span>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden lg:block shrink-0 min-h-[calc(100vh-57px)]">
        {sidebarContent}
      </div>

      {/* Mobile slide-over drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="relative z-10 h-full max-w-[85vw]">
            {sidebarContent}
          </div>
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={onCloseMobile}
            className="flex-1 bg-backdrop backdrop-blur-xs"
          />
        </div>
      )}
    </>
  );
};
