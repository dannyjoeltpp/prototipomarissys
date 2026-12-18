import React from 'react';
import { X, Ship, Clock, DollarSign, CheckCircle2 } from 'lucide-react';
import { Scale, CargoItem, PortService } from '../types/maritime';

interface ScaleDetailModalProps {
  scale: Scale | null;
  cargoItems: CargoItem[];
  portServices: PortService[];
  onClose: () => void;
  onOpenDisbursement: (scale: Scale) => void;
}

export const ScaleDetailModal: React.FC<ScaleDetailModalProps> = ({
  scale,
  cargoItems,
  onClose,
  onOpenDisbursement
}) => {
  if (!scale) return null;

  const scaleCargo = cargoItems.filter((c) => c.scaleId === scale.id);

  return (
    <div className="fixed inset-0 z-50 bg-backdrop backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface border border-line rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 px-6 border-b border-line flex items-center justify-between bg-surface-alt">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-soft border border-accent-border flex items-center justify-center text-accent-ink">
              <Ship className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center flex-wrap gap-2">
                <h2 className="font-bold text-ink text-lg font-display">{scale.vesselName}</h2>
                <span className="font-mono text-xs text-accent-ink font-semibold">{scale.scaleNumber}</span>
                <span className="text-xs uppercase font-mono px-2 py-0.5 rounded bg-inset border border-line text-ink-secondary">
                  {scale.portName}
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                {scale.shippingLine} · IMO: <span className="font-mono text-ink-secondary">{scale.imo}</span>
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

        {/* Modal Body */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6 text-xs text-ink-secondary">
          {/* Timeline of Peruvian Regulatory Milestones */}
          <div className="p-4 rounded-xl bg-inset border border-line space-y-3">
            <h3 className="font-bold text-ink text-xs uppercase tracking-wider font-mono">
              Línea de Tiempo Regulatoria y Operativa
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg bg-surface border border-line space-y-1">
                <span className="text-[10px] text-ink-muted uppercase block">1. Aviso Arribo DICAPI</span>
                <div className="font-semibold text-ok-ink flex items-center gap-1 capitalize">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{scale.dicapiArrivalNotice}</span>
                </div>
                <div className="text-[10px] text-ink-muted font-mono truncate">
                  {scale.dicapiArrivalNoticeNumber || 'Pendiente'}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-surface border border-line space-y-1">
                <span className="text-[10px] text-ink-muted uppercase block">2. Manifiesto SUNAT</span>
                <div className="font-semibold text-ok-ink flex items-center gap-1 capitalize">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{scale.sunatManifestInStatus}</span>
                </div>
                <div className="text-[10px] text-ink-muted font-mono truncate">
                  {scale.sunatManifestInNumber || 'En borrador'}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-surface border border-line space-y-1">
                <span className="text-[10px] text-ink-muted uppercase block">3. Autorización Zarpe</span>
                <div
                  className={`font-semibold flex items-center gap-1 capitalize ${
                    scale.dicapiDepartureAuth === 'autorizado' ? 'text-ok-ink' : 'text-warn-ink'
                  }`}
                >
                  {scale.dicapiDepartureAuth === 'autorizado' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Clock className="w-3.5 h-3.5" />
                  )}
                  <span>{scale.dicapiDepartureAuth}</span>
                </div>
                <div className="text-[10px] text-ink-muted font-mono truncate">
                  {scale.dicapiDepartureAuthNumber || 'En trámite'}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-surface border border-line space-y-1">
                <span className="text-[10px] text-ink-muted uppercase block">4. Disbursement Account</span>
                <div className="font-semibold text-accent-ink flex items-center gap-1 capitalize">
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>{scale.disbursementStatus}</span>
                </div>
                <div className="text-[10px] text-ink-muted font-mono truncate">
                  {scale.disbursementNumber || 'DA Abierta'}
                </div>
              </div>
            </div>
          </div>

          {/* Operational Details Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-inset border border-line">
            <div>
              <span className="text-[10px] text-ink-muted block uppercase">Terminal y Muelle</span>
              <span className="font-semibold text-ink mt-0.5 block">{scale.terminal}</span>
              <span className="text-[11px] text-ink-muted font-mono">{scale.berth || 'Muelle en confirmación'}</span>
            </div>

            <div>
              <span className="text-[10px] text-ink-muted block uppercase">Procedencia y Destino</span>
              <span className="font-semibold text-ink mt-0.5 block">{scale.originPort}</span>
              <span className="text-[11px] text-accent-ink">Hacia: {scale.nextPort}</span>
            </div>

            <div>
              <span className="text-[10px] text-ink-muted block uppercase">Horarios Operacionales</span>
              <span className="font-mono text-ink block mt-0.5">
                Arribo:{' '}
                {new Date(scale.actualArrival || scale.eta).toLocaleDateString('es-PE', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
              <span className="font-mono text-ink-muted">
                Zarpe:{' '}
                {new Date(scale.actualDeparture || scale.etd).toLocaleDateString('es-PE', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-ink-muted block uppercase">Volumen de Carga</span>
              <span className="font-mono tabular-nums text-ink block mt-0.5">
                Desc: <strong className="text-accent-ink">{scale.containersIn}</strong> / Emb:{' '}
                <strong className="text-info-ink">{scale.containersOut}</strong>
              </span>
              <span className="text-[11px] text-ink-muted font-mono tabular-nums">
                {scale.totalWeightTons.toLocaleString()} TM Totales
              </span>
            </div>
          </div>

          {/* Associated Cargo Items */}
          <div className="space-y-2">
            <h4 className="font-bold text-ink text-xs uppercase tracking-wider font-mono">
              Cargas y Conocimientos de Embarque Vinculados ({scaleCargo.length})
            </h4>

            {scaleCargo.length === 0 ? (
              <p className="text-ink-muted italic">
                No hay conocimientos individuales cargados en la vista previa para esta escala.
              </p>
            ) : (
              <div className="divide-y divide-line rounded-lg border border-line overflow-hidden bg-inset">
                {scaleCargo.map((c) => (
                  <div key={c.id} className="p-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-ink">{c.blNumber}</span>
                        <span className="text-[10px] uppercase px-1.5 py-0.5 bg-surface-alt border border-line text-accent-ink rounded font-mono">
                          {c.type}
                        </span>
                      </div>
                      <div className="text-[11px] text-ink-secondary">
                        {c.consigneeOrShipper} · {c.goodsDescription}
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <div className="text-ink font-semibold">{c.grossWeightKg.toLocaleString()} kg</div>
                      <div className={`text-[10px] font-semibold font-sans ${c.damLevante ? 'text-ok-ink' : 'text-warn-ink'}`}>
                        {c.damLevante ? 'Levante Conforme' : 'Sin Levante'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          {scale.notes && (
            <div className="p-3 rounded-lg bg-inset border border-line">
              <span className="text-[10px] text-ink-muted uppercase block font-mono">Bitácora de Observaciones</span>
              <p className="text-ink-secondary mt-1">{scale.notes}</p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 px-6 bg-surface-alt border-t border-line flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-ink-muted">
            Progreso general:{' '}
            <strong className="text-accent-ink font-mono">
              {scale.tasksCompleted}/{scale.tasksTotal} hitos cumplidos
            </strong>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-surface hover:bg-hover border border-line text-ink text-xs font-medium transition-colors"
            >
              Cerrar
            </button>
            <button
              onClick={() => {
                onClose();
                onOpenDisbursement(scale);
              }}
              className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <DollarSign className="w-3.5 h-3.5" />
              <span>Ver Disbursement Account</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
