import React from 'react';
import { X, Printer, CheckCircle2, FileText } from 'lucide-react';
import { Scale, PortService } from '../types/maritime';

interface DisbursementModalProps {
  scale: Scale | null;
  portServices: PortService[];
  onClose: () => void;
  onFinalizeDisbursement: (scaleId: string) => void;
}

export const DisbursementModal: React.FC<DisbursementModalProps> = ({
  scale,
  portServices,
  onClose,
  onFinalizeDisbursement
}) => {
  if (!scale) return null;

  const services = portServices.filter((s) => s.scaleId === scale.id);
  const totalPortServices = services.reduce((acc, s) => acc + s.amount, 0);
  const agencyFee = 2500.0;
  const documentationFee = 450.0;
  const totalDisbursementUsd = totalPortServices + agencyFee + documentationFee;
  const advanceFundsReceived = 10000.0;
  const balanceDue = totalDisbursementUsd - advanceFundsReceived;

  const handleFinalize = () => {
    onFinalizeDisbursement(scale.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-backdrop backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface border border-line rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 px-6 border-b border-line flex items-center justify-between bg-surface-alt">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-accent-soft border border-accent-border flex items-center justify-center text-accent-ink">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-ink text-base font-display">
                Cuenta de Liquidación de Escala (Disbursement Account)
              </h2>
              <div className="text-xs text-ink-muted">
                {scale.vesselName} · Escala: {scale.scaleNumber} · {scale.portName}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => window.print()}
              className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-hover transition-colors"
              title="Imprimir liquidación"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-hover transition-colors"
              aria-label="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Statement Body */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6 text-xs text-ink-secondary">
          {/* Agency & Principal Lockup */}
          <div className="p-4 rounded-xl bg-inset border border-line grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] text-ink-muted uppercase font-mono block">Agencia Marítima Emisora:</span>
              <strong className="text-ink text-sm">MARISYS PERÚ S.A.C.</strong>
              <div className="text-ink-muted mt-0.5">RUC: 20601849201</div>
              <div className="text-ink-muted">Av. Manco Cápac 340, Callao - Perú</div>
            </div>

            <div className="sm:text-right">
              <span className="text-[10px] text-ink-muted uppercase font-mono block">Armador / Naviera Principal:</span>
              <strong className="text-ink text-sm">{scale.shippingLine}</strong>
              <div className="text-ink-muted mt-0.5">Ref DA: {scale.disbursementNumber || 'DA-2026-CAL-088'}</div>
              <div className="text-accent-ink font-mono">Moneda: USD (Dólares Americanos)</div>
            </div>
          </div>

          {/* Scale Summary Meta */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-xl bg-inset border border-line">
            <div>
              <span className="text-[10px] text-ink-muted block">Buque</span>
              <span className="font-semibold text-ink">
                {scale.vesselName} (IMO {scale.imo})
              </span>
            </div>
            <div>
              <span className="text-[10px] text-ink-muted block">Puerto / Terminal</span>
              <span className="font-semibold text-ink">{scale.terminal}</span>
            </div>
            <div>
              <span className="text-[10px] text-ink-muted block">Arribo / Zarpe</span>
              <span className="font-mono text-ink-secondary">
                {new Date(scale.actualArrival || scale.eta).toLocaleDateString('es-PE')} -{' '}
                {new Date(scale.actualDeparture || scale.etd).toLocaleDateString('es-PE')}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-ink-muted block">Operación Carga</span>
              <span className="font-mono text-ink-secondary">
                Desc: {scale.containersIn} / Emb: {scale.containersOut} ctrs
              </span>
            </div>
          </div>

          {/* Itemized Disbursement Expenses Table */}
          <div className="space-y-2">
            <div className="font-bold text-ink text-sm uppercase tracking-wide font-mono">
              Desglose de Gastos Portuarios y Servicios
            </div>

            <div className="rounded-xl border border-line overflow-hidden divide-y divide-line bg-inset">
              {/* Header row */}
              <div className="grid grid-cols-12 p-3 font-semibold text-ink-muted text-[11px] bg-surface-alt">
                <div className="col-span-6">Concepto de Gasto / Servicio</div>
                <div className="col-span-3">Proveedor / Comprobante</div>
                <div className="col-span-3 text-right">Importe USD</div>
              </div>

              {/* Service rows */}
              {services.map((s) => (
                <div key={s.id} className="grid grid-cols-12 p-3 text-xs items-center hover:bg-hover transition-colors">
                  <div className="col-span-6">
                    <div className="font-medium text-ink capitalize">{s.serviceType.replace('_', ' ')}</div>
                    <div className="text-[10px] text-ink-muted">{s.unit}</div>
                  </div>
                  <div className="col-span-3 font-mono text-ink-secondary">
                    <div>{s.providerName}</div>
                    <div className="text-[10px] text-ink-muted">{s.invoiceNumber || 'Factura por adjuntar'}</div>
                  </div>
                  <div className="col-span-3 text-right font-mono tabular-nums font-semibold text-ink">
                    ${s.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                </div>
              ))}

              {/* Agency Fees */}
              <div className="grid grid-cols-12 p-3 text-xs items-center bg-accent-soft">
                <div className="col-span-6">
                  <div className="font-medium text-accent-ink">Agency Attendance Fee (Honorarios de Agenciamiento)</div>
                  <div className="text-[10px] text-ink-muted">Tarifario de Representación Marítima Callao</div>
                </div>
                <div className="col-span-3 text-ink-muted font-mono">MARISYS PERÚ</div>
                <div className="col-span-3 text-right font-mono tabular-nums font-semibold text-accent-ink">
                  ${agencyFee.toFixed(2)}
                </div>
              </div>

              <div className="grid grid-cols-12 p-3 text-xs items-center bg-accent-soft">
                <div className="col-span-6">
                  <div className="font-medium text-accent-ink">Gastos Documentarios y Despacho SUNAT / DICAPI</div>
                  <div className="text-[10px] text-ink-muted">Transmisión telemática y archivo de escala</div>
                </div>
                <div className="col-span-3 text-ink-muted font-mono">MARISYS PERÚ</div>
                <div className="col-span-3 text-right font-mono tabular-nums font-semibold text-accent-ink">
                  ${documentationFee.toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          {/* Totals & Advance Account Reconciliation */}
          <div className="p-4 rounded-xl bg-inset border border-line space-y-2 text-xs">
            <div className="flex justify-between text-ink-secondary">
              <span>Total Liquidación de Escala (Disbursement Total):</span>
              <span className="font-mono tabular-nums font-bold text-ink text-sm">
                USD ${totalDisbursementUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="flex justify-between text-ink-muted">
              <span>Anticipo de Fondos Recibido (Cash to Master / Pre-funding):</span>
              <span className="font-mono tabular-nums text-ok-ink">
                (-) USD ${advanceFundsReceived.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="pt-2 border-t border-line flex justify-between text-sm font-bold">
              <span className={balanceDue >= 0 ? 'text-warn-ink' : 'text-ok-ink'}>
                {balanceDue >= 0
                  ? 'Saldo Exigible a la Naviera (Balance Due to Agents):'
                  : 'Saldo a Favor del Armador (Refund to Principal):'}
              </span>
              <span className="font-mono tabular-nums text-accent-ink">
                USD ${Math.abs(balanceDue).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 px-6 bg-surface-alt border-t border-line flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-ink-muted">
            Estado de Liquidación:{' '}
            <strong className="text-ink uppercase font-mono">{scale.disbursementStatus}</strong>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-surface hover:bg-hover border border-line text-ink text-xs font-medium transition-colors"
            >
              Cerrar
            </button>
            {scale.disbursementStatus !== 'cerrada' && (
              <button
                onClick={handleFinalize}
                className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Cerrar Liquidación Final y Enviar a Naviera</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
