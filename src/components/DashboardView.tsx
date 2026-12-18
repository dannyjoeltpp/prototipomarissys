import React, { useState, useEffect } from 'react';
import {
  Ship,
  Clock,
  Anchor,
  ShieldAlert,
  CheckCircle2,
  ChevronRight,
  ArrowUpRight,
  FileCheck2
} from 'lucide-react';
import { Scale, PortId, Vessel, CargoItem, DamRecord, AlertNotification } from '../types/maritime';
import { PORTS_CATALOG } from '../data/mockData';
import { ActiveTab } from '../data/menuStructure';

interface DashboardViewProps {
  currentPort: PortId;
  scales: Scale[];
  vessels: Vessel[];
  cargoItems: CargoItem[];
  damRecords: DamRecord[];
  alerts: AlertNotification[];
  activeSubSection?: string;
  onSelectScale: (scale: Scale) => void;
  onNavigateToTab: (tab: ActiveTab, subSection?: string) => void;
  onOpenNewScaleModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  scales,
  cargoItems,
  damRecords,
  alerts,
  activeSubSection,
  onSelectScale,
  onNavigateToTab,
  onOpenNewScaleModal
}) => {
  const [filterPort, setFilterPort] = useState<string>('all');
  const [focusView, setFocusView] = useState<'resumen' | 'buques_puerto' | 'llegadas' | 'zarpes'>('resumen');

  useEffect(() => {
    if (activeSubSection === 'buques_puerto' || activeSubSection === 'llegadas' || activeSubSection === 'zarpes') {
      setFocusView(activeSubSection);
    } else if (activeSubSection === 'alertas') {
      onNavigateToTab('alertas');
    } else if (activeSubSection === 'indicadores') {
      onNavigateToTab('reportes', 'gerenciales');
    } else {
      setFocusView('resumen');
    }
  }, [activeSubSection, onNavigateToTab]);

  const activeScales = scales.filter(s => {
    if (filterPort !== 'all' && s.port !== filterPort) return false;
    if (focusView === 'buques_puerto') return s.status === 'atracada' || s.status === 'en_operacion' || s.status === 'en_rada';
    if (focusView === 'llegadas') return s.status === 'programada' || s.status === 'en_rada';
    if (focusView === 'zarpes') return s.status === 'en_operacion' || s.status === 'atracada' || s.status === 'zarpada';
    return true;
  });

  const vesselsInPort = scales.filter(s => (filterPort === 'all' || s.port === filterPort) && (s.status === 'atracada' || s.status === 'en_operacion' || s.status === 'en_rada'));
  const arrivalsPlanned = scales.filter(s => (filterPort === 'all' || s.port === filterPort) && (s.status === 'programada' || s.status === 'en_rada'));
  const departuresPlanned = scales.filter(s => (filterPort === 'all' || s.port === filterPort) && (s.status === 'atracada' || s.status === 'en_operacion'));
  const unreleasedCargo = cargoItems.filter(c => c.type === 'importacion' && (!c.damLevante || c.commercialReleaseStatus === 'retenido'));
  const criticalAlerts = alerts.filter(a => a.severity === 'alta' && !a.isRead);

  const portName = filterPort === 'all'
    ? 'Todos los Puertos (Callao, Paita, Matarani)'
    : PORTS_CATALOG.find(p => p.id === filterPort)?.name || filterPort;

  return (
    <div className="space-y-6">
      {/* Top Banner & Port Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-line">
        <div>
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span>01. Dashboard</span>
            <span aria-hidden="true">·</span>
            <span>Comercio Exterior Perú</span>
            <span aria-hidden="true">·</span>
            <span className="text-accent-ink font-mono">Actualizado hoy 14:05</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-1 font-display">
            Resumen Operativo de Agencia
          </h1>
        </div>

        {/* Port Filter Segmented Control */}
        <div className="flex items-center gap-1 p-1 bg-surface-alt border border-line rounded-lg self-start md:self-auto">
          {[
            { id: 'all', label: 'Todos' },
            { id: 'callao', label: 'Callao' },
            { id: 'paita', label: 'Paita' },
            { id: 'matarani', label: 'Matarani' }
          ].map(p => (
            <button
              key={p.id}
              type="button"
              onClick={() => setFilterPort(p.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filterPort === p.id
                  ? 'bg-accent text-white shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => setFocusView('buques_puerto')}
          className="p-4 rounded-xl bg-surface border border-line hover:border-accent-border transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Buques en Puerto</span>
            <div className="w-7 h-7 rounded-lg bg-accent-soft border border-accent-border flex items-center justify-center text-accent-ink">
              <Ship className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-ink font-mono tabular-nums tracking-tight">
              {vesselsInPort.length}
            </span>
            <span className="text-xs text-accent-ink font-medium">naves activas</span>
          </div>
          <div className="mt-2 text-xs text-ink-muted flex items-center gap-1.5">
            <span>Rada o Muelle confirmado</span>
            <ChevronRight className="w-3.5 h-3.5 ml-auto text-ink-muted group-hover:text-accent-ink group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>

        <div
          onClick={() => setFocusView('llegadas')}
          className="p-4 rounded-xl bg-surface border border-line hover:border-info-border transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Llegadas Programadas</span>
            <div className="w-7 h-7 rounded-lg bg-info-bg border border-info-border flex items-center justify-center text-info-ink">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-ink font-mono tabular-nums tracking-tight">
              {arrivalsPlanned.length}
            </span>
            <span className="text-xs text-info-ink font-medium">próximos 7 días</span>
          </div>
          <div className="mt-2 text-xs text-ink-muted flex items-center gap-1.5">
            <span>Avisos DICAPI · {departuresPlanned.length} zarpes prog.</span>
            <ChevronRight className="w-3.5 h-3.5 ml-auto text-ink-muted group-hover:text-info-ink group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>

        <div
          onClick={() => onNavigateToTab('aduanas', 'dam')}
          className="p-4 rounded-xl bg-surface border border-line hover:border-warn-border transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Cargas sin Levante SUNAT</span>
            <div className="w-7 h-7 rounded-lg bg-warn-bg border border-warn-border flex items-center justify-center text-warn-ink">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-ink font-mono tabular-nums tracking-tight">
              {unreleasedCargo.length}
            </span>
            <span className="text-xs text-warn-ink font-medium">DAM en proceso</span>
          </div>
          <div className="mt-2 text-xs text-ink-muted flex items-center gap-1.5">
            <span>Canales Verde / Naranja / Rojo</span>
            <ChevronRight className="w-3.5 h-3.5 ml-auto text-ink-muted group-hover:text-warn-ink group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>

        <div
          onClick={() => onNavigateToTab('alertas')}
          className="p-4 rounded-xl bg-surface border border-line hover:border-err-border transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Alertas Críticas</span>
            <div className="w-7 h-7 rounded-lg bg-err-bg border border-err-border flex items-center justify-center text-err-ink">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-ink font-mono tabular-nums tracking-tight">
              {criticalAlerts.length}
            </span>
            <span className="text-xs text-err-ink font-medium">requieren acción</span>
          </div>
          <div className="mt-2 text-xs text-ink-muted flex items-center gap-1.5">
            <span>DICAPI, SUNAT y cadena frío</span>
            <ChevronRight className="w-3.5 h-3.5 ml-auto text-ink-muted group-hover:text-err-ink group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 2 Cols: Escalas y Buques en Puerto */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Anchor className="w-4 h-4 text-accent-ink" />
              <h2 className="text-base font-bold text-ink font-display">Escalas en Puerto y Tránsito</h2>
              <span className="text-xs text-ink-muted">({portName})</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 p-0.5 bg-surface-alt border border-line rounded-lg text-[11px]">
                {[
                  { id: 'resumen', label: 'Todas' },
                  { id: 'buques_puerto', label: 'En Puerto' },
                  { id: 'llegadas', label: 'Llegadas' },
                  { id: 'zarpes', label: 'Zarpes' }
                ].map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFocusView(f.id as any)}
                    className={`px-2 py-1 rounded-md font-medium transition-colors ${
                      focusView === f.id ? 'bg-surface text-accent-ink shadow-xs' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onNavigateToTab('operaciones', 'escalas')}
                className="text-xs text-accent-ink hover:underline font-medium flex items-center gap-1 whitespace-nowrap"
              >
                <span>Ver todas</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {activeScales.length === 0 ? (
              <div className="p-8 rounded-xl bg-surface border border-line text-center">
                <Ship className="w-8 h-8 text-ink-muted mx-auto mb-2" />
                <p className="text-sm text-ink-secondary">No hay escalas activas para el filtro seleccionado.</p>
                <button
                  type="button"
                  onClick={onOpenNewScaleModal}
                  className="mt-3 px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent-hover transition-colors"
                >
                  Registrar nueva escala
                </button>
              </div>
            ) : (
              activeScales.map((scale) => {
                const isUnderOperation = scale.status === 'en_operacion';
                const isAtAnchor = scale.status === 'en_rada';
                const isBerthed = scale.status === 'atracada';

                return (
                  <div
                    key={scale.id}
                    onClick={() => onSelectScale(scale)}
                    className="p-4 rounded-xl bg-surface border border-line hover:border-line-strong transition-colors cursor-pointer group"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-line">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-ink font-display group-hover:text-accent-ink transition-colors">
                            {scale.vesselName}
                          </span>
                          <span className="text-xs font-mono text-ink-muted">IMO {scale.imo}</span>
                          <span className="text-[11px] font-mono text-ink-secondary">
                            · {scale.portName}
                          </span>
                        </div>
                        <div className="text-xs text-ink-muted mt-0.5 flex items-center gap-2">
                          <span>{scale.shippingLine}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-ink-muted">{scale.scaleNumber}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-start sm:self-auto">
                        {isUnderOperation && (
                          <span className="px-2.5 py-1 rounded-md bg-ok-bg border border-ok-border text-ok-ink text-xs font-medium">
                            En Operación
                          </span>
                        )}
                        {isBerthed && (
                          <span className="px-2.5 py-1 rounded-md bg-accent-soft border border-accent-border text-accent-ink text-xs font-medium">
                            Atracado
                          </span>
                        )}
                        {isAtAnchor && (
                          <span className="px-2.5 py-1 rounded-md bg-warn-bg border border-warn-border text-warn-ink text-xs font-medium">
                            En Rada
                          </span>
                        )}
                        {scale.status === 'programada' && (
                          <span className="px-2.5 py-1 rounded-md bg-info-bg border border-info-border text-info-ink text-xs font-medium">
                            Programado
                          </span>
                        )}
                        {scale.status === 'zarpada' && (
                          <span className="px-2.5 py-1 rounded-md bg-surface-alt border border-line text-ink-secondary text-xs font-medium">
                            Zarpada
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div>
                        <div className="text-[11px] text-ink-muted">Terminal & Muelle</div>
                        <div className="font-medium text-ink truncate mt-0.5">{scale.terminal}</div>
                        {scale.berth && <div className="text-[10px] text-ink-muted truncate">{scale.berth}</div>}
                      </div>

                      <div>
                        <div className="text-[11px] text-ink-muted">ETA / Arribo Real</div>
                        <div className="font-mono text-ink mt-0.5 tabular-nums">
                          {new Date(scale.actualArrival || scale.eta).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="text-[10px] text-ink-muted">Desde: {scale.originPort}</div>
                      </div>

                      <div>
                        <div className="text-[11px] text-ink-muted">Contenedores Mvto.</div>
                        <div className="font-mono text-ink mt-0.5 tabular-nums">
                          Desc: <span className="text-accent-ink">{scale.containersIn}</span> / Emb: <span className="text-info-ink">{scale.containersOut}</span>
                        </div>
                        <div className="text-[10px] text-ink-muted tabular-nums">{scale.totalWeightTons.toLocaleString()} TM Totales</div>
                      </div>

                      <div>
                        <div className="text-[11px] text-ink-muted">Cumplimiento Escala</div>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex-1 h-2 rounded-full bg-surface-alt overflow-hidden">
                            <div
                              className="h-full bg-accent rounded-full"
                              style={{ width: `${(scale.tasksCompleted / scale.tasksTotal) * 100}%` }}
                            />
                          </div>
                          <span className="font-mono text-[11px] text-ink-secondary tabular-nums">
                            {scale.tasksCompleted}/{scale.tasksTotal}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-line flex flex-wrap items-center gap-3 text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <span className="text-ink-muted">Aviso DICAPI:</span>
                        {scale.dicapiArrivalNotice === 'autorizado' ? (
                          <span className="text-ok-ink font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Conforme
                          </span>
                        ) : (
                          <span className="text-warn-ink font-medium flex items-center gap-1">
                            <Clock className="w-3 h-3" /> En Trámite
                          </span>
                        )}
                      </div>

                      <span className="text-line-strong" aria-hidden="true">·</span>

                      <div className="flex items-center gap-1.5">
                        <span className="text-ink-muted">Manifiesto SUNAT:</span>
                        {scale.sunatManifestInStatus === 'aceptado' ? (
                          <span className="text-ok-ink font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Aceptado
                          </span>
                        ) : (
                          <span className="text-accent-ink font-medium flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Transmitido
                          </span>
                        )}
                      </div>

                      <span className="text-line-strong" aria-hidden="true">·</span>

                      <div className="flex items-center gap-1.5">
                        <span className="text-ink-muted">Zarpe DICAPI:</span>
                        {scale.dicapiDepartureAuth === 'autorizado' ? (
                          <span className="text-ok-ink font-medium">Autorizado</span>
                        ) : (
                          <span className="text-warn-ink font-medium">Pendiente solicitud</span>
                        )}
                      </div>

                      <div className="text-ink-muted text-[10px] ml-auto hidden sm:block">
                        Liquidación: <span className="font-mono text-ink-secondary">{scale.disbursementStatus}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 1 Col: Alertas & Semáforo Aduanero */}
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-surface border border-line space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-line">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-err-ink" />
                <h3 className="text-sm font-bold text-ink font-display">Alertas Operativas Activas</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToTab('alertas')}
                className="text-[11px] text-accent-ink hover:underline font-medium"
              >
                Ver todas ({alerts.length})
              </button>
            </div>

            <div className="space-y-2.5">
              {alerts.slice(0, 3).map((alert) => (
                <div
                  key={alert.id}
                  className="p-2.5 rounded-lg bg-inset border border-line text-xs space-y-1"
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className="font-semibold text-ink">{alert.title}</span>
                    <span className="text-[10px] font-mono text-ink-muted shrink-0">{alert.timestamp}</span>
                  </div>
                  <p className="text-[11px] text-ink-secondary leading-snug">{alert.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface border border-line space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-line">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-ok-ink" />
                <h3 className="text-sm font-bold text-ink font-display">Semáforo Aduanero SUNAT</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToTab('aduanas', 'dam')}
                className="text-[11px] text-accent-ink hover:underline font-medium"
              >
                Módulo DAM
              </button>
            </div>

            <div className="space-y-2">
              {damRecords.slice(0, 3).map((dam) => {
                const isGreen = dam.channel === 'verde';
                const isOrange = dam.channel === 'naranja';

                return (
                  <div
                    key={dam.id}
                    className="p-2.5 rounded-lg bg-inset border border-line text-xs flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-ink text-[11px] font-medium">{dam.damNumber}</div>
                      <div className="text-[10px] text-ink-muted truncate">{dam.consigneeName}</div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          isGreen
                            ? 'bg-ok-bg text-ok-ink border-ok-border'
                            : isOrange
                            ? 'bg-warn-bg text-warn-ink border-warn-border'
                            : 'bg-err-bg text-err-ink border-err-border'
                        }`}
                      >
                        {dam.channel.toUpperCase()}
                      </span>

                      <span className={`text-[10px] font-semibold ${dam.levante ? 'text-ok-ink' : 'text-ink-muted'}`}>
                        {dam.levante ? 'Levante OK' : 'Sin Levante'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-line text-[11px] text-ink-muted flex items-center justify-between">
              <span>Control Sanitario:</span>
              <span className="text-accent-ink font-medium">SENASA / DIGESA activos</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-accent-soft border border-accent-border space-y-2">
            <h4 className="text-xs font-bold text-ink font-display">Gestión Operativa Rápida</h4>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Inicia trámites de aviso de arribo a Capitanía (DICAPI) o transmisión telemática de manifiesto de carga a SUNAT.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={onOpenNewScaleModal}
                className="w-full py-2 px-3 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold text-center transition-colors"
              >
                + Registrar Nueva Escala / Arribo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
