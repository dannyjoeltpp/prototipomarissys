import React, { useState } from 'react';
import {
  Anchor,
  MapPin,
  UserCheck,
  Bell,
  Search,
  Plus,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  Sun,
  CloudSun,
  Moon,
  Menu,
  X
} from 'lucide-react';
import { PortId, UserRole, AlertNotification, ThemeMode } from '../types/maritime';
import { PORTS_CATALOG } from '../data/mockData';

interface HeaderProps {
  currentPort: PortId;
  onPortChange: (port: PortId) => void;
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  alerts: AlertNotification[];
  onOpenNewScaleModal: () => void;
  onOpenCommandPalette: () => void;
  onOpenUserStoriesModal: () => void;
  onMarkAlertRead: (id: string) => void;
  isMobileNavOpen: boolean;
  onToggleMobileNav: () => void;
}

const ROLES_INFO: Record<UserRole, { name: string; title: string; accentClass: string }> = {
  jefe_operaciones: { name: 'Carlos Mendoza', title: 'Jefe de Operaciones', accentClass: 'text-accent-ink' },
  operador_agencia: { name: 'Diego Alva', title: 'Operador de Agencia', accentClass: 'text-info-ink' },
  documentador: { name: 'Valeria Morales', title: 'Documentador Marítimo', accentClass: 'text-indigo-ink' },
  coordinador_portuario: { name: 'Jorge Salazar', title: 'Coordinador Portuario', accentClass: 'text-warn-ink' },
  analista_aduanas: { name: 'Rosa Quintana', title: 'Analista de Aduanas', accentClass: 'text-ok-ink' },
  contador: { name: 'Mariano Rivas', title: 'Contador / Tesorería', accentClass: 'text-indigo-ink' },
  cliente_portal: { name: 'Alicorp S.A.A.', title: 'Consignatario / Portal', accentClass: 'text-ok-ink' }
};

const THEME_OPTIONS: { id: ThemeMode; label: string; title: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'light', label: 'Claro', title: 'Tema Claro', icon: Sun },
  { id: 'semi-light', label: 'Semi', title: 'Tema Semi Claro', icon: CloudSun },
  { id: 'dark', label: 'Actual', title: 'Tema Actual (Oscuro)', icon: Moon }
];

export const Header: React.FC<HeaderProps> = ({
  currentPort,
  onPortChange,
  currentRole,
  onRoleChange,
  theme,
  onThemeChange,
  alerts,
  onOpenNewScaleModal,
  onOpenCommandPalette,
  onOpenUserStoriesModal,
  onMarkAlertRead,
  isMobileNavOpen,
  onToggleMobileNav
}) => {
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isPortDropdownOpen, setIsPortDropdownOpen] = useState(false);

  const unreadAlerts = alerts.filter(a => !a.isRead);
  const activePort = PORTS_CATALOG.find(p => p.id === currentPort) || PORTS_CATALOG[0];
  const activeRoleInfo = ROLES_INFO[currentRole];

  return (
    <header className="sticky top-0 z-40 bg-header backdrop-blur-md border-b border-line px-3 lg:px-5 py-2.5 transition-colors">
      <div className="flex items-center justify-between gap-3">
        
        {/* Left: Mobile Menu Toggle + Brand Identity & Port Switcher */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onToggleMobileNav}
            className="lg:hidden p-2 rounded-lg bg-surface border border-line text-ink-secondary hover:text-ink hover:bg-hover transition-colors shrink-0"
            aria-label="Alternar menú de navegación"
          >
            {isMobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center shadow-sm text-white shrink-0">
              <Anchor className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <span className="font-bold text-base tracking-tight text-ink font-display whitespace-nowrap">
                  MARISYS Perú
                </span>
              </div>
              <p className="text-[11px] text-ink-muted hidden xl:block whitespace-nowrap">
                Agencia Marítima · APN / DICAPI / SUNAT
              </p>
            </div>
          </div>

          <div className="h-6 w-px bg-line hidden md:block shrink-0" />

          {/* Port Selector */}
          <div className="relative hidden sm:block">
            <button
              onClick={() => {
                setIsPortDropdownOpen(!isPortDropdownOpen);
                setIsRoleDropdownOpen(false);
                setIsAlertsOpen(false);
              }}
              className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-surface border border-line text-ink hover:border-line-strong transition-colors whitespace-nowrap"
            >
              <MapPin className="w-3.5 h-3.5 text-accent-ink shrink-0" />
              <span>{activePort.name}</span>
              <span className="text-[10px] font-mono text-ink-muted hidden xl:inline">({activePort.code})</span>
              <ChevronDown className="w-3.5 h-3.5 text-ink-muted shrink-0" />
            </button>

            {isPortDropdownOpen && (
              <div
                className="absolute left-0 mt-2 w-64 bg-surface border border-line rounded-xl shadow-xl py-1.5 z-50"
                onMouseLeave={() => setIsPortDropdownOpen(false)}
              >
                <div className="px-3 py-1.5 text-[11px] font-medium text-ink-muted border-b border-line">
                  Catálogo de Puertos Nacionales
                </div>
                <div className="py-1">
                  {PORTS_CATALOG.map((port) => (
                    <button
                      key={port.id}
                      onClick={() => {
                        onPortChange(port.id as PortId);
                        setIsPortDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-hover transition-colors ${
                        currentPort === port.id ? 'bg-accent-soft text-accent-ink font-semibold' : 'text-ink-secondary'
                      }`}
                    >
                      <div>
                        <div className="font-medium text-ink">{port.name}</div>
                        <div className="text-[11px] text-ink-muted">{port.region}</div>
                      </div>
                      <span className="text-[11px] font-mono text-ink-muted">{port.code}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Search Trigger (Command Palette) */}
        <div className="hidden xl:flex items-center flex-1 max-w-sm mx-2">
          <button
            onClick={onOpenCommandPalette}
            className="w-full flex items-center justify-between px-3 py-1.5 text-xs text-ink-muted bg-inset border border-line rounded-lg hover:border-accent-border hover:text-ink transition-all group"
          >
            <div className="flex items-center gap-2 truncate">
              <Search className="w-3.5 h-3.5 text-ink-muted group-hover:text-accent-ink transition-colors shrink-0" />
              <span className="truncate">Buscar nave, IMO, BL, DAM, menú...</span>
            </div>
            <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-alt text-ink-muted border border-line shrink-0">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right: 3-Theme Switcher, Search (compact), HU Catalog, Role Switcher, Notifications, Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          
          {/* 3-Theme Segmented Selector: Claro · Semi Claro · Actual */}
          <div
            className="flex items-center gap-0.5 p-0.5 rounded-lg bg-surface-alt border border-line"
            role="group"
            aria-label="Selector de tema visual"
          >
            {THEME_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isActive = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onThemeChange(opt.id)}
                  title={opt.title}
                  aria-pressed={isActive}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-surface text-accent-ink shadow-xs border border-line'
                      : 'text-ink-muted hover:text-ink border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden md:inline">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Quick search button for smaller screens */}
          <button
            onClick={onOpenCommandPalette}
            className="p-2 text-ink-muted hover:text-ink rounded-lg bg-surface border border-line xl:hidden transition-colors"
            title="Buscar (⌘K)"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* User Stories Inspector Button */}
          <button
            onClick={onOpenUserStoriesModal}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-bg border border-indigo-border text-indigo-ink hover:opacity-90 text-xs font-medium transition-opacity whitespace-nowrap shrink-0"
            title="Ver catálogo de 145 historias de usuario"
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden 2xl:inline">145 HUs</span>
          </button>

          {/* Role Switcher */}
          <div className="relative">
            <button
              onClick={() => {
                setIsRoleDropdownOpen(!isRoleDropdownOpen);
                setIsAlertsOpen(false);
                setIsPortDropdownOpen(false);
              }}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-surface border border-line hover:border-line-strong text-xs text-ink transition-colors whitespace-nowrap"
            >
              <UserCheck className={`w-3.5 h-3.5 shrink-0 ${activeRoleInfo.accentClass}`} />
              <div className="text-left hidden lg:block leading-tight">
                <div className="text-[11px] font-semibold text-ink">{activeRoleInfo.name}</div>
                <div className="text-[10px] text-ink-muted">{activeRoleInfo.title}</div>
              </div>
              <ChevronDown className="w-3 h-3 text-ink-muted shrink-0" />
            </button>

            {isRoleDropdownOpen && (
              <div
                className="absolute right-0 mt-2 w-72 bg-surface border border-line rounded-xl shadow-xl py-1.5 z-50"
                onMouseLeave={() => setIsRoleDropdownOpen(false)}
              >
                <div className="px-3 py-1.5 text-[11px] font-medium text-ink-muted border-b border-line">
                  Cambiar Perfil de Usuario
                </div>
                <div className="py-1">
                  {(Object.keys(ROLES_INFO) as UserRole[]).map((r) => {
                    const info = ROLES_INFO[r];
                    const isCurrent = currentRole === r;
                    return (
                      <button
                        key={r}
                        onClick={() => {
                          onRoleChange(r);
                          setIsRoleDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-hover transition-colors ${
                          isCurrent ? 'bg-accent-soft font-medium' : ''
                        }`}
                      >
                        <div>
                          <div className={`font-semibold ${info.accentClass}`}>{info.name}</div>
                          <div className="text-[11px] text-ink-muted">{info.title}</div>
                        </div>
                        {isCurrent && <CheckCircle2 className="w-3.5 h-3.5 text-accent-ink shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setIsAlertsOpen(!isAlertsOpen);
                setIsRoleDropdownOpen(false);
                setIsPortDropdownOpen(false);
              }}
              className="relative p-2 rounded-lg bg-surface border border-line hover:border-line-strong text-ink-secondary hover:text-ink transition-colors"
              title="Notificaciones y Alertas"
            >
              <Bell className="w-4 h-4" />
              {unreadAlerts.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center font-mono tabular-nums">
                  {unreadAlerts.length}
                </span>
              )}
            </button>

            {isAlertsOpen && (
              <div
                className="absolute right-0 mt-2 w-80 sm:w-96 bg-surface border border-line rounded-xl shadow-xl py-1.5 z-50"
                onMouseLeave={() => setIsAlertsOpen(false)}
              >
                <div className="px-4 py-2 border-b border-line flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink">Alertas Operativas Activas</span>
                  <span className="text-[11px] font-mono text-ink-muted tabular-nums">
                    {unreadAlerts.length} pendientes
                  </span>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-line">
                  {alerts.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-ink-muted">
                      No hay alertas activas en esta sucursal.
                    </div>
                  ) : (
                    alerts.map((alert) => (
                      <div
                        key={alert.id}
                        className={`p-3 text-xs transition-colors hover:bg-hover ${alert.isRead ? 'opacity-65' : ''}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5 font-semibold text-ink">
                            <AlertTriangle
                              className={`w-3.5 h-3.5 shrink-0 ${
                                alert.severity === 'alta' ? 'text-err-ink' : 'text-warn-ink'
                              }`}
                            />
                            <span>{alert.title}</span>
                          </div>
                          <span className="text-[10px] text-ink-muted shrink-0 font-mono">{alert.timestamp}</span>
                        </div>
                        <p className="text-[11px] text-ink-secondary mt-1 leading-relaxed">{alert.description}</p>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-ink-muted">
                          {alert.scaleNumber && (
                            <span className="font-mono text-accent-ink">{alert.scaleNumber}</span>
                          )}
                          {!alert.isRead && (
                            <button
                              onClick={() => onMarkAlertRead(alert.id)}
                              className="text-accent-ink hover:underline font-medium ml-auto"
                            >
                              Marcar atendida
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Primary Action Button */}
          <button
            onClick={onOpenNewScaleModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold shadow-xs transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Nueva Escala</span>
          </button>

        </div>
      </div>
    </header>
  );
};
