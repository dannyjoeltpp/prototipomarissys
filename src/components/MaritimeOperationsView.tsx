import React, { useState, useEffect } from 'react';
import {
  Ship,
  Anchor,
  ShieldCheck,
  Plus,
  Search,
  Info,
  AlertTriangle
} from 'lucide-react';
import { Scale, Vessel, PortId } from '../types/maritime';

interface MaritimeOperationsViewProps {
  currentPort: PortId;
  scales: Scale[];
  vessels: Vessel[];
  activeSubSection?: string;
  onSelectScale: (scale: Scale) => void;
  onOpenNewScaleModal: () => void;
  onUpdateScale: (updatedScale: Scale) => void;
}

export const MaritimeOperationsView: React.FC<MaritimeOperationsViewProps> = ({
  scales,
  vessels,
  activeSubSection,
  onSelectScale,
  onOpenNewScaleModal,
  onUpdateScale
}) => {
  const [subTab, setSubTab] = useState<'buques' | 'arribos' | 'zarpes' | 'escalas'>('escalas');
  const [searchQuery, setSearchQuery] = useState('');
  const [inlineNotice, setInlineNotice] = useState<string | null>(null);

  // Interactive modal state for DICAPI Zarpe Authorization
  const [authorizingScale, setAuthorizingScale] = useState<Scale | null>(null);
  const [dicapiAuthNumber, setDicapiAuthNumber] = useState('');
  const [authResult, setAuthResult] = useState<'autorizado' | 'observado' | 'denegado'>('autorizado');

  // Interactive modal state for Arrival Confirmation
  const [confirmingArrivalScale, setConfirmingArrivalScale] = useState<Scale | null>(null);
  const [arrivalBerth, setArrivalBerth] = useState('Muelle Sur - Amarradero 1B');
  const [arrivalNoticeRef, setArrivalNoticeRef] = useState('DICAPI-ARR-2026-');

  useEffect(() => {
    if (activeSubSection === 'buques' || activeSubSection === 'arribos' || activeSubSection === 'zarpes' || activeSubSection === 'escalas') {
      setSubTab(activeSubSection);
    }
  }, [activeSubSection]);

  const filteredScales = scales.filter(s => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        s.vesselName.toLowerCase().includes(q) ||
        s.scaleNumber.toLowerCase().includes(q) ||
        s.imo.includes(q) ||
        s.shippingLine.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleAuthorizeZarpe = () => {
    if (!authorizingScale) return;
    const updated: Scale = {
      ...authorizingScale,
      dicapiDepartureAuth: authResult,
      dicapiDepartureAuthNumber: dicapiAuthNumber || `DICAPI-ZAR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      tasksCompleted: authResult === 'autorizado' ? Math.min(authorizingScale.tasksTotal, authorizingScale.tasksCompleted + 1) : authorizingScale.tasksCompleted
    };
    onUpdateScale(updated);
    setAuthorizingScale(null);
    setDicapiAuthNumber('');
    setInlineNotice(null);
  };

  const handleConfirmArrival = () => {
    if (!confirmingArrivalScale) return;
    const nowIso = new Date().toISOString();
    const updated: Scale = {
      ...confirmingArrivalScale,
      status: 'atracada',
      actualArrival: nowIso,
      berth: arrivalBerth,
      dicapiArrivalNotice: 'autorizado',
      dicapiArrivalNoticeNumber: arrivalNoticeRef || `DICAPI-ARR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      tasksCompleted: Math.min(confirmingArrivalScale.tasksTotal, confirmingArrivalScale.tasksCompleted + 1)
    };
    onUpdateScale(updated);
    setConfirmingArrivalScale(null);
  };

  const handleConfirmZarpe = (scale: Scale) => {
    if (scale.dicapiDepartureAuth !== 'autorizado') {
      setInlineNotice('Regla Operativa DICAPI: No se puede confirmar el zarpe sin la autorización previa aprobada por la Capitanía de Puerto.');
      return;
    }
    if (scale.sunatManifestOutStatus === 'observado') {
      setInlineNotice('Regla Operativa SUNAT: El manifiesto de salida se encuentra observado por aduanas.');
      return;
    }
    setInlineNotice(null);
    const updated: Scale = {
      ...scale,
      status: 'zarpada',
      actualDeparture: new Date().toISOString(),
      tasksCompleted: scale.tasksTotal
    };
    onUpdateScale(updated);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-line">
        <div>
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span>02. Operaciones Marítimas</span>
            <span aria-hidden="true">·</span>
            <span>Buques, Arribos, Zarpes y Escalas (DICAPI / APN)</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-1 font-display">
            Control de Escalas, Arribos, Zarpes y Padrón de Buques
          </h1>
        </div>

        <button
          type="button"
          onClick={onOpenNewScaleModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold self-start md:self-auto transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Registrar Arribo / Escala</span>
        </button>
      </div>

      {inlineNotice && (
        <div className="p-3.5 rounded-xl bg-warn-bg border border-warn-border text-warn-ink text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{inlineNotice}</span>
          </div>
          <button type="button" onClick={() => setInlineNotice(null)} className="underline text-[11px] shrink-0">
            Entendido
          </button>
        </div>
      )}

      {/* Sub-Tabs Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-surface-alt border border-line rounded-lg">
          <button
            type="button"
            onClick={() => setSubTab('buques')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'buques' ? 'bg-accent text-white shadow-xs' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Buques ({vessels.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('arribos')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'arribos' ? 'bg-accent text-white shadow-xs' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Arribos ({scales.filter(s => s.status !== 'zarpada').length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('zarpes')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'zarpes' ? 'bg-accent text-white shadow-xs' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Zarpes ({scales.filter(s => s.status === 'atracada' || s.status === 'en_operacion').length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('escalas')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'escalas' ? 'bg-accent text-white shadow-xs' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Escalas ({scales.length})
          </button>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            placeholder="Buscar por buque, IMO, escala..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-3 py-1.5 bg-surface border border-line rounded-lg text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent w-full sm:w-64"
          />
        </div>
      </div>

      {/* SUBTAB: ESCALAS */}
      {subTab === 'escalas' && (
        <div className="grid grid-cols-1 gap-3">
          {filteredScales.map((scale) => (
            <div
              key={scale.id}
              className="p-4 rounded-xl bg-surface border border-line hover:border-line-strong transition-colors space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-accent-soft border border-accent-border flex items-center justify-center text-accent-ink">
                    <Ship className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-base text-ink font-display">{scale.vesselName}</span>
                      <span className="text-xs font-mono text-accent-ink">{scale.scaleNumber}</span>
                      <span className="text-[11px] font-mono text-ink-muted">· {scale.portName}</span>
                    </div>
                    <div className="text-xs text-ink-muted mt-0.5">
                      Línea: {scale.shippingLine} · IMO: <span className="font-mono">{scale.imo}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => onSelectScale(scale)}
                    className="px-3 py-1.5 rounded-lg bg-surface-alt hover:bg-hover border border-line text-xs font-medium text-ink transition-colors"
                  >
                    Ver Expediente
                  </button>
                  {scale.status === 'programada' && (
                    <button
                      type="button"
                      onClick={() => setConfirmingArrivalScale(scale)}
                      className="px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-xs font-medium text-white transition-colors"
                    >
                      Confirmar Arribo
                    </button>
                  )}
                  {(scale.status === 'atracada' || scale.status === 'en_operacion') && (
                    <button
                      type="button"
                      onClick={() => setAuthorizingScale(scale)}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-xs font-medium text-white transition-colors"
                    >
                      Autorización DICAPI
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2 border-t border-line">
                <div>
                  <span className="text-[11px] text-ink-muted block">Terminal Portuario</span>
                  <span className="font-medium text-ink">{scale.terminal}</span>
                </div>
                <div>
                  <span className="text-[11px] text-ink-muted block">ETA / Arribo</span>
                  <span className="font-mono text-ink tabular-nums">
                    {new Date(scale.actualArrival || scale.eta).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-ink-muted block">ETD / Zarpe</span>
                  <span className="font-mono text-ink tabular-nums">
                    {new Date(scale.actualDeparture || scale.etd).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-ink-muted block">Hitos & Tareas</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="flex-1 h-2 bg-surface-alt rounded-full overflow-hidden">
                      <div
                        className="h-full bg-accent rounded-full"
                        style={{ width: `${(scale.tasksCompleted / scale.tasksTotal) * 100}%` }}
                      />
                    </div>
                    <span className="font-mono text-[11px] text-ink-secondary tabular-nums">{scale.tasksCompleted}/{scale.tasksTotal}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-line flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
                <div className="flex flex-wrap items-center gap-3">
                  <span>Aviso DICAPI: <strong className={scale.dicapiArrivalNotice === 'autorizado' ? 'text-ok-ink' : 'text-warn-ink'}>{scale.dicapiArrivalNotice}</strong></span>
                  <span>Manifiesto SUNAT: <strong className={scale.sunatManifestInStatus === 'aceptado' ? 'text-ok-ink' : 'text-accent-ink'}>{scale.sunatManifestInStatus}</strong></span>
                  <span>Zarpe DICAPI: <strong className={scale.dicapiDepartureAuth === 'autorizado' ? 'text-ok-ink' : 'text-ink-secondary'}>{scale.dicapiDepartureAuth}</strong></span>
                </div>
                <span className="text-ink-muted truncate max-w-md">{scale.notes}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBTAB: ARRIBOS */}
      {subTab === 'arribos' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-surface border border-line text-xs text-ink-secondary flex items-start gap-3">
            <Info className="w-4 h-4 text-accent-ink shrink-0 mt-0.5" />
            <div>
              <strong className="text-ink block font-semibold mb-0.5">Normativa DICAPI — Programación y Confirmación de Arribos</strong>
              El aviso de arribo debe transmitirse con anticipación a la Capitanía de Puerto con puerto de procedencia, ETA operacional y datos del armador.
            </div>
          </div>

          <div className="divide-y divide-line rounded-xl bg-surface border border-line overflow-hidden">
            {scales.map((scale) => (
              <div key={scale.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-ink text-sm">{scale.vesselName}</span>
                    <span className="font-mono text-ink-muted">{scale.scaleNumber}</span>
                    <span className="text-[11px] text-ink-muted">· {scale.portName}</span>
                  </div>
                  <div className="text-ink-muted mt-1">
                    Procedencia: <strong className="text-ink">{scale.originPort}</strong> · ETA: <span className="font-mono text-accent-ink tabular-nums">{new Date(scale.eta).toLocaleString('es-PE')}</span>
                  </div>
                  <div className="text-ink-muted text-[11px] mt-0.5">
                    Constancia DICAPI: <span className="font-mono text-ink-secondary">{scale.dicapiArrivalNoticeNumber || 'Pendiente de radicación'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right hidden sm:block">
                    <div className="text-[11px] text-ink-muted">Estado Arribo</div>
                    <div className="font-semibold text-ok-ink uppercase text-xs">{scale.status}</div>
                  </div>

                  {scale.status === 'programada' ? (
                    <button
                      type="button"
                      onClick={() => setConfirmingArrivalScale(scale)}
                      className="px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-medium transition-colors"
                    >
                      Confirmar Arribo Real
                    </button>
                  ) : (
                    <span className="px-3 py-1.5 rounded-lg bg-ok-bg border border-ok-border text-ok-ink font-medium">
                      Arribo Confirmado
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB: ZARPES */}
      {subTab === 'zarpes' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-surface border border-line text-xs text-ink-secondary flex items-start gap-3">
            <Info className="w-4 h-4 text-warn-ink shrink-0 mt-0.5" />
            <div>
              <strong className="text-ink block font-semibold mb-0.5">Programación de Zarpe y Autorizaciones DICAPI</strong>
              La autorización de zarpe la expide la Capitanía de Puerto una vez concluidas las faenas portuarias y sin observaciones en el manifiesto de salida.
            </div>
          </div>

          <div className="divide-y divide-line rounded-xl bg-surface border border-line overflow-hidden">
            {scales.filter(s => s.status !== 'programada').map((scale) => {
              const canConfirmZarpe = scale.dicapiDepartureAuth === 'autorizado' && scale.status !== 'zarpada';

              return (
                <div key={scale.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-ink text-sm">{scale.vesselName}</span>
                      <span className="font-mono text-accent-ink">{scale.scaleNumber}</span>
                      <span className="text-[11px] text-ink-muted">· {scale.portName}</span>
                    </div>
                    <div className="text-ink-muted mt-1">
                      Destino: <strong className="text-ink">{scale.nextPort}</strong> · ETD: <span className="font-mono text-ink-secondary tabular-nums">{new Date(scale.etd).toLocaleString('es-PE')}</span>
                    </div>
                    <div className="text-[11px] text-ink-muted mt-0.5">
                      Autorización DICAPI: <strong className={scale.dicapiDepartureAuth === 'autorizado' ? 'text-ok-ink' : 'text-warn-ink'}>{scale.dicapiDepartureAuth}</strong> ({scale.dicapiDepartureAuthNumber || 'Sin número'})
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {scale.status !== 'zarpada' && (
                      <button
                        type="button"
                        onClick={() => setAuthorizingScale(scale)}
                        className="px-3 py-1.5 rounded-lg bg-surface-alt hover:bg-hover border border-line text-ink font-medium transition-colors"
                      >
                        Cargar DICAPI
                      </button>
                    )}

                    {scale.status === 'zarpada' ? (
                      <span className="px-3 py-1.5 rounded-lg bg-surface-alt border border-line text-ink-muted font-medium">
                        Zarpado {scale.actualDeparture && `(${new Date(scale.actualDeparture).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })})`}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleConfirmZarpe(scale)}
                        className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                          canConfirmZarpe
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            : 'bg-surface-alt border border-line text-ink-muted'
                        }`}
                        title={!canConfirmZarpe ? 'Requiere autorización DICAPI aprobada' : 'Confirmar salida de puerto'}
                      >
                        Confirmar Zarpe
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB: BUQUES */}
      {subTab === 'buques' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vessels.map((ves) => (
            <div key={ves.id} className="p-4 rounded-xl bg-surface border border-line space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-ink text-base font-display">{ves.name}</h3>
                  <div className="text-xs font-mono text-accent-ink">IMO {ves.imo}</div>
                </div>
                <span className="text-xs font-mono text-ink-muted">{ves.flag}</span>
              </div>

              <div className="space-y-1 text-xs text-ink-secondary">
                <div className="flex justify-between">
                  <span className="text-ink-muted">Tipo de nave:</span>
                  <span className="font-medium text-ink">{ves.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Armador:</span>
                  <span className="text-ink truncate max-w-[170px]">{ves.shipowner}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Línea Naviera:</span>
                  <span className="text-ink truncate max-w-[170px]">{ves.shippingLine}</span>
                </div>
                <div className="flex justify-between font-mono tabular-nums">
                  <span className="text-ink-muted font-sans">Eslora / Manga:</span>
                  <span>{ves.lengthOverallMeters}m / {ves.beamMeters}m</span>
                </div>
                <div className="flex justify-between font-mono tabular-nums">
                  <span className="text-ink-muted font-sans">Calado máx.:</span>
                  <span>{ves.draftMeters}m</span>
                </div>
              </div>

              <div className="pt-2 border-t border-line text-[11px] text-ink-muted flex items-center justify-between">
                <span>Último puerto: {ves.lastPort}</span>
                <span className="text-ok-ink font-medium">Activo en padrón</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL: AUTORIZACIÓN DICAPI DE ZARPE */}
      {authorizingScale && (
        <div className="fixed inset-0 z-50 bg-backdrop backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface border border-line rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-accent-ink font-bold font-display text-base">
              <ShieldCheck className="w-5 h-5" />
              <span>Autorización de Zarpe DICAPI</span>
            </div>

            <p className="text-xs text-ink-secondary">
              Registra la resolución de autorización emitida por la Capitanía de Puerto para <strong className="text-ink">{authorizingScale.vesselName}</strong> ({authorizingScale.scaleNumber}).
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-ink-muted block mb-1">N° de Autorización DICAPI</label>
                <input
                  type="text"
                  placeholder="Ej: DICAPI-ZAR-2026-0418"
                  value={dicapiAuthNumber}
                  onChange={(e) => setDicapiAuthNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-inset border border-line rounded-lg text-ink font-mono focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="text-ink-muted block mb-1">Resultado de Capitanía</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setAuthResult('autorizado')}
                    className={`py-2 text-center rounded-lg border font-medium ${
                      authResult === 'autorizado' ? 'bg-ok-bg border-ok-border text-ok-ink' : 'bg-inset border-line text-ink-muted'
                    }`}
                  >
                    Autorizado
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthResult('observado')}
                    className={`py-2 text-center rounded-lg border font-medium ${
                      authResult === 'observado' ? 'bg-warn-bg border-warn-border text-warn-ink' : 'bg-inset border-line text-ink-muted'
                    }`}
                  >
                    Observado
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthResult('denegado')}
                    className={`py-2 text-center rounded-lg border font-medium ${
                      authResult === 'denegado' ? 'bg-err-bg border-err-border text-err-ink' : 'bg-inset border-line text-ink-muted'
                    }`}
                  >
                    Denegado
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setAuthorizingScale(null)}
                className="px-3 py-1.5 rounded-lg text-ink-muted hover:text-ink text-xs"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleAuthorizeZarpe}
                className="px-4 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold"
              >
                Guardar Autorización
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CONFIRMAR ARRIBO REAL */}
      {confirmingArrivalScale && (
        <div className="fixed inset-0 z-50 bg-backdrop backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface border border-line rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-accent-ink font-bold font-display text-base">
              <Anchor className="w-5 h-5" />
              <span>Confirmación de Arribo a Puerto</span>
            </div>

            <p className="text-xs text-ink-secondary">
              Confirmar la fecha y hora reales de arribo para <strong className="text-ink">{confirmingArrivalScale.vesselName}</strong> en <strong className="text-ink">{confirmingArrivalScale.portName}</strong>.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-ink-muted block mb-1">Punto de Arribo / Muelle</label>
                <input
                  type="text"
                  value={arrivalBerth}
                  onChange={(e) => setArrivalBerth(e.target.value)}
                  className="w-full px-3 py-2 bg-inset border border-line rounded-lg text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="text-ink-muted block mb-1">Referencia / Constancia de Aviso DICAPI</label>
                <input
                  type="text"
                  placeholder="Ej: DICAPI-ARR-2026-0955"
                  value={arrivalNoticeRef}
                  onChange={(e) => setArrivalNoticeRef(e.target.value)}
                  className="w-full px-3 py-2 bg-inset border border-line rounded-lg text-ink font-mono focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setConfirmingArrivalScale(null)}
                className="px-3 py-1.5 rounded-lg text-ink-muted hover:text-ink text-xs"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmArrival}
                className="px-4 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold"
              >
                Confirmar Arribo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
