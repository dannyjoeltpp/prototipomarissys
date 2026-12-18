import React, { useState, useEffect } from 'react';
import {
  Compass,
  Anchor,
  Ship,
  CheckCircle2,
  ClipboardList,
  Layers
} from 'lucide-react';
import { Scale, PortService, PortId } from '../types/maritime';

interface PortOperationsViewProps {
  currentPort: PortId;
  scales: Scale[];
  portServices: PortService[];
  activeSubSection?: string;
  onAddPortService: (service: PortService) => void;
}

const STEVEDORING_PLANS = [
  { id: 'est-01', scale: 'ESC-2026-CAL-088', vessel: 'MSC INES', terminal: 'DP World Callao', gangs: '2 Grúas STS (STS-04, STS-05)', movesDone: 980, movesTotal: 1462, costUsd: 18420, status: 'En ejecución' },
  { id: 'est-02', scale: 'ESC-2026-CAL-089', vessel: 'MAERSK LA PAZ', terminal: 'APM Terminals', gangs: '2 Cuadrillas Muelle 5B', movesDone: 410, movesTotal: 1100, costUsd: 13200, status: 'En ejecución' },
  { id: 'est-03', scale: 'ESC-2026-MAT-018', vessel: 'PACIFIC RUBY', terminal: 'TISUR Matarani', gangs: 'Faja cargadora graneles', movesDone: 42000, movesTotal: 42000, costUsd: 29500, status: 'Liquidado' }
];

export const PortOperationsView: React.FC<PortOperationsViewProps> = ({
  scales,
  portServices,
  activeSubSection,
  onAddPortService
}) => {
  const [subTab, setSubTab] = useState<'atencion' | 'atraques' | 'servicios' | 'estiba'>('atraques');
  const [selectedScaleId, setSelectedScaleId] = useState<string>(scales[0]?.id || '');
  const [showAddServiceModal, setShowAddServiceModal] = useState(false);

  const [serviceType, setServiceType] = useState<PortService['serviceType']>('practicaje');
  const [providerName, setProviderName] = useState('Prácticos del Callao S.A.C.');
  const [amount, setAmount] = useState(1450);

  useEffect(() => {
    if (activeSubSection === 'atencion' || activeSubSection === 'atraques' || activeSubSection === 'servicios' || activeSubSection === 'estiba') {
      setSubTab(activeSubSection);
    }
  }, [activeSubSection]);

  const selectedScale = scales.find(s => s.id === selectedScaleId) || scales[0];
  const activeServices = portServices.filter(s => s.scaleId === selectedScale?.id);
  const totalServicesUsd = activeServices.reduce((acc, s) => acc + (s.currency === 'USD' ? s.amount : s.amount / 3.785), 0);

  const berthsCallao = [
    { code: 'DPW-1A', terminal: 'DP World Muelle Sur', name: 'Amarradero 1A', length: 350, depth: 16.0, status: 'Ocupado', vessel: 'CMA CGM ALEXANDER' },
    { code: 'DPW-1B', terminal: 'DP World Muelle Sur', name: 'Amarradero 1B', length: 350, depth: 16.0, status: 'Ocupado', vessel: 'MSC INES (ESC-2026-CAL-088)' },
    { code: 'DPW-2A', terminal: 'DP World Muelle Sur (Bicentenario)', name: 'Amarradero 2A', length: 400, depth: 16.5, status: 'Libre', nextWindow: 'Hoy 21:00 (ONE HAMBURG)' },
    { code: 'APM-5A', terminal: 'APM Terminals Muelle Norte', name: 'Muelle 5A (Contenedores)', length: 300, depth: 14.5, status: 'Libre' },
    { code: 'APM-5B', terminal: 'APM Terminals Muelle Norte', name: 'Muelle 5B (Contenedores)', length: 300, depth: 14.5, status: 'Ocupado', vessel: 'MAERSK LA PAZ (ESC-2026-CAL-089)' },
    { code: 'APM-M7', terminal: 'APM Terminals Muelle Norte', name: 'Muelle 7 (Graneles y Minerales)', length: 280, depth: 12.0, status: 'Ocupado', vessel: 'ISLAND EXPLORER' }
  ];

  const handleCreateService = () => {
    if (!selectedScale) return;
    const newService: PortService = {
      id: `srv-${Date.now()}`,
      scaleId: selectedScale.id,
      serviceType,
      providerName,
      providerRuc: '20501289412',
      date: new Date().toISOString(),
      quantity: 1,
      unit: 'Maniobra confirmada',
      currency: 'USD',
      amount: Number(amount),
      isConfirmed: true,
      reimbursableToLine: true
    };
    onAddPortService(newService);
    setShowAddServiceModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-line">
        <div>
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span>05. Operaciones Portuarias</span>
            <span aria-hidden="true">·</span>
            <span>Atención de Naves, Atraques, Servicios Portuarios y Estiba</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-1 font-display">
            Control de Muelles, Servicios Portuarios y Estiba
          </h1>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <span className="text-xs text-ink-muted whitespace-nowrap">Escala:</span>
          <select
            value={selectedScaleId}
            onChange={(e) => setSelectedScaleId(e.target.value)}
            className="px-3 py-1.5 bg-surface border border-line rounded-lg text-xs text-accent-ink font-medium focus:outline-none focus:border-accent"
          >
            {scales.map(s => (
              <option key={s.id} value={s.id}>
                {s.vesselName} ({s.scaleNumber})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-surface-alt border border-line rounded-lg w-fit">
        {[
          { id: 'atencion', label: 'Atención de Naves' },
          { id: 'atraques', label: 'Atraques y Muelles' },
          { id: 'servicios', label: 'Servicios Portuarios' },
          { id: 'estiba', label: 'Estiba y Desestiba' }
        ].map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as any)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === t.id ? 'bg-accent text-white shadow-xs' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* SUBTAB: ATENCIÓN DE NAVES */}
      {subTab === 'atencion' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {scales.map(scale => (
            <div key={scale.id} className="p-4 rounded-xl bg-surface border border-line space-y-3 text-xs">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-accent-ink" />
                    <h3 className="font-bold text-ink text-sm">{scale.vesselName}</h3>
                  </div>
                  <div className="font-mono text-ink-muted mt-0.5">{scale.scaleNumber} · {scale.terminal}</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-accent-soft text-accent-ink border border-accent-border font-mono text-[10px]">
                  {scale.tasksCompleted}/{scale.tasksTotal} hitos
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-line">
                <div>
                  <span className="text-ink-muted block">Procurador / Boarding</span>
                  <span className="text-ink font-medium">Diego Alva · Turno 1</span>
                </div>
                <div>
                  <span className="text-ink-muted block">Muelle Asignado</span>
                  <span className="text-ink font-medium">{scale.berth || 'Por confirmar'}</span>
                </div>
              </div>
              <div className="text-[11px] text-ink-secondary">{scale.notes}</div>
            </div>
          ))}
        </div>
      )}

      {/* SUBTAB: ATRAQUES */}
      {subTab === 'atraques' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-ink font-display">
              <Compass className="w-4 h-4 text-accent-ink" />
              <span>Control de Muelles y Disponibilidad de Espacios (Callao)</span>
            </div>
            <span className="text-xs text-ink-muted font-mono">Calados autorizados APN</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {berthsCallao.map((b) => {
              const isOccupied = b.status === 'Ocupado';
              return (
                <div
                  key={b.code}
                  className={`p-4 rounded-xl border transition-colors ${
                    isOccupied ? 'bg-surface border-line' : 'bg-accent-soft border-accent-border'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-bold text-ink text-xs">{b.name}</div>
                      <div className="text-[11px] text-ink-muted">{b.terminal}</div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                        isOccupied
                          ? 'bg-warn-bg text-warn-ink border-warn-border'
                          : 'bg-ok-bg text-ok-ink border-ok-border'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>

                  <div className="mt-2.5 text-xs">
                    {isOccupied ? (
                      <div className="flex items-center gap-1.5 font-medium text-accent-ink truncate">
                        <Ship className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{b.vessel}</span>
                      </div>
                    ) : (
                      <div className="text-ok-ink text-[11px] font-medium">
                        Disponible para atraque
                        {b.nextWindow && <div className="text-[10px] text-ink-muted mt-0.5">{b.nextWindow}</div>}
                      </div>
                    )}
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-line flex justify-between text-[11px] font-mono text-ink-muted tabular-nums">
                    <span>Eslora máx: {b.length}m</span>
                    <span>Calado: {b.depth}m</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB: SERVICIOS PORTUARIOS */}
      {subTab === 'servicios' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-ink font-display">
                <Anchor className="w-4 h-4 text-accent-ink" />
                <span>Practicaje, Remolcadores, Amarradores y Especiales — {selectedScale?.vesselName}</span>
              </div>
              <div className="text-xs text-ink-muted mt-0.5">
                Gastos portuarios reembolsables para proforma y liquidación (Disbursement Account).
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right text-xs">
                <span className="text-ink-muted">Total Servicios:</span>
                <span className="font-mono font-bold text-accent-ink ml-1.5 text-sm tabular-nums">
                  USD ${totalServicesUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowAddServiceModal(true)}
                className="px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                + Agregar Servicio
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface overflow-hidden divide-y divide-line">
            {activeServices.length === 0 ? (
              <div className="p-6 text-center text-xs text-ink-muted">
                No hay servicios registrados para esta escala.
              </div>
            ) : (
              activeServices.map((srv) => (
                <div key={srv.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-ink uppercase font-mono">{srv.serviceType.replace('_', ' ')}</span>
                      <span className="text-ink-secondary">· {srv.providerName}</span>
                      <span className="text-[11px] text-ink-muted font-mono">RUC {srv.providerRuc}</span>
                    </div>
                    <div className="text-[11px] text-ink-muted mt-0.5">
                      {srv.unit} · {new Date(srv.date).toLocaleString('es-PE')} {srv.invoiceNumber && `· Factura: ${srv.invoiceNumber}`}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="font-mono text-ink text-sm font-bold tabular-nums">
                      {srv.currency} ${srv.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </div>
                    <span className="px-2 py-0.5 rounded bg-ok-bg text-ok-ink border border-ok-border text-[10px] font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Confirmado
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SUBTAB: ESTIBA Y DESESTIBA */}
      {subTab === 'estiba' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-ink font-display">
            <Layers className="w-4 h-4 text-accent-ink" />
            <span>Planificación, Seguimiento y Control de Costos de Estiba / Desestiba</span>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {STEVEDORING_PLANS.map(plan => {
              const pct = Math.round((plan.movesDone / plan.movesTotal) * 100);
              return (
                <div key={plan.id} className="p-4 rounded-xl bg-surface border border-line space-y-3 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-ink text-sm">{plan.vessel} <span className="font-mono text-accent-ink font-normal">({plan.scale})</span></div>
                      <div className="text-ink-muted">{plan.terminal} · {plan.gangs}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right font-mono">
                        <div className="text-ink font-bold tabular-nums">USD ${plan.costUsd.toLocaleString()}</div>
                        <div className="text-[10px] text-ink-muted">Costo controlado</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                        plan.status === 'Liquidado' ? 'bg-ok-bg text-ok-ink border-ok-border' : 'bg-accent-soft text-accent-ink border-accent-border'
                      }`}>
                        {plan.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 rounded-full bg-surface-alt overflow-hidden">
                      <div className="h-full bg-accent rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="font-mono text-ink-secondary tabular-nums">
                      {plan.movesDone.toLocaleString()} / {plan.movesTotal.toLocaleString()} ({pct}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL: AGREGAR SERVICIO */}
      {showAddServiceModal && (
        <div className="fixed inset-0 z-50 bg-backdrop backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface border border-line rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="font-bold text-ink text-base font-display">Registrar Servicio Portuario</h3>
            <p className="text-xs text-ink-secondary">
              Agrega practicaje, remolcadores, amarre o recolección a <strong className="text-ink">{selectedScale?.vesselName}</strong>.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-ink-muted block mb-1">Tipo de Servicio</label>
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-inset border border-line rounded-lg text-ink"
                >
                  <option value="practicaje">Practicaje (Entrada / Salida)</option>
                  <option value="remolcadores">Remolcadores (Maniobra de muelle)</option>
                  <option value="amarradores">Amarradores de Muelle</option>
                  <option value="recoleccion_residuos">Recolección de Residuos MARPOL</option>
                  <option value="energia_muelle">Energía de Muelle (Cold Ironing)</option>
                </select>
              </div>
              <div>
                <label className="text-ink-muted block mb-1">Proveedor Autorizado</label>
                <input
                  type="text"
                  value={providerName}
                  onChange={(e) => setProviderName(e.target.value)}
                  className="w-full px-3 py-2 bg-inset border border-line rounded-lg text-ink"
                />
              </div>
              <div>
                <label className="text-ink-muted block mb-1">Monto en USD</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-inset border border-line rounded-lg text-ink font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setShowAddServiceModal(false)}
                className="px-3 py-1.5 rounded-lg text-ink-muted hover:text-ink text-xs"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleCreateService}
                className="px-4 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold"
              >
                Registrar Servicio
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
