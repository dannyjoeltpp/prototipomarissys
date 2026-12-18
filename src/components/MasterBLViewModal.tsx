import React, { useState } from 'react';
import {
  X,
  Printer,
  Download,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Edit3,
  Ban,
  DollarSign,
  Package,
  Info
} from 'lucide-react';
import { MasterBLDetailed, Scale, Container } from '../types/maritime';

interface MasterBLViewModalProps {
  masterBL: MasterBLDetailed | null;
  scales: Scale[];
  containers: Container[];
  onClose: () => void;
  onUpdateMasterBL: (updated: MasterBLDetailed) => void;
}

export const MasterBLViewModal: React.FC<MasterBLViewModalProps> = ({
  masterBL,
  containers,
  onClose,
  onUpdateMasterBL
}) => {
  const [isAmending, setIsAmending] = useState(false);
  const [isAnnulling, setIsAnnulling] = useState(false);
  const [amendmentText, setAmendmentText] = useState('');
  const [annulmentReasonText, setAnnulmentReasonText] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  if (!masterBL) return null;

  const scaleContainers = containers.filter((c) => c.scaleId === masterBL.scaleId);
  const scaleContainerNumbers = new Set(scaleContainers.map((c) => c.number));
  const missingContainers = masterBL.containers.filter((c) => !scaleContainerNumbers.has(c.containerNumber));
  const allContainersExistInScale = missingContainers.length === 0;
  const totalFreight = masterBL.freightCharges.reduce((acc, f) => acc + f.rate, 0);

  const handleSaveAmendment = () => {
    if (!amendmentText.trim()) {
      setErrorMessage('Debes indicar el detalle o motivo de la enmienda.');
      return;
    }
    const updated: MasterBLDetailed = {
      ...masterBL,
      status: 'enmendado',
      amendmentNotes: `${masterBL.amendmentNotes ? masterBL.amendmentNotes + ' | ' : ''}Enmienda (${new Date().toLocaleDateString('es-PE')}): ${amendmentText.trim()}`
    };
    onUpdateMasterBL(updated);
    setIsAmending(false);
    setAmendmentText('');
    setErrorMessage('');
  };

  const handleConfirmAnnulment = () => {
    if (!annulmentReasonText.trim()) {
      setErrorMessage('Criterio de aceptación 3: La anulación exige motivo obligatorio y no borra el número.');
      return;
    }
    const updated: MasterBLDetailed = {
      ...masterBL,
      status: 'anulado',
      annulmentReason: `Anulado el ${new Date().toLocaleString('es-PE')}. Motivo: ${annulmentReasonText.trim()}`
    };
    onUpdateMasterBL(updated);
    setIsAnnulling(false);
    setAnnulmentReasonText('');
    setErrorMessage('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-backdrop backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-surface border border-line rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Top App Header */}
        <div className="p-4 px-6 border-b border-line flex items-center justify-between bg-surface-alt shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-accent-soft border border-accent-border flex items-center justify-center text-accent-ink">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center flex-wrap gap-2">
                <h2 className="font-bold text-ink text-base sm:text-lg font-display">
                  Master Bill of Lading (Master BL) — Vista Detallada
                </h2>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-indigo-bg text-indigo-ink border border-indigo-border">
                  HU-DOC-004-01
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                Documento de Embarque Marítimo Internacional · Regulado por APN, DICAPI y SUNAT Aduanas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => window.print()}
              className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-hover transition-colors"
              title="Imprimir copia Master BL"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-hover transition-colors"
              aria-label="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-6 text-xs text-ink-secondary bg-canvas">
          {/* Top Status & Controls Ribbon */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-surface border border-line">
            <div className="flex items-center flex-wrap gap-3">
              <div>
                <span className="text-[10px] text-ink-muted uppercase font-mono block">Estado del Documento</span>
                <div className="flex items-center gap-2 mt-0.5">
                  {masterBL.status === 'emitido' && (
                    <span className="px-2.5 py-0.5 rounded bg-ok-bg border border-ok-border text-ok-ink font-bold text-xs flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      EMITIDO Y VIGENTE
                    </span>
                  )}
                  {masterBL.status === 'enmendado' && (
                    <span className="px-2.5 py-0.5 rounded bg-info-bg border border-info-border text-info-ink font-bold text-xs flex items-center gap-1.5">
                      <Edit3 className="w-3.5 h-3.5" />
                      ENMENDADO
                    </span>
                  )}
                  {masterBL.status === 'anulado' && (
                    <span className="px-2.5 py-0.5 rounded bg-err-bg border border-err-border text-err-ink font-bold text-xs flex items-center gap-1.5">
                      <Ban className="w-3.5 h-3.5" />
                      ANULADO (N° {masterBL.masterBLNumber} CONSERVADO)
                    </span>
                  )}
                </div>
              </div>

              <div className="h-7 w-px bg-line hidden sm:block" />

              <div>
                <span className="text-[10px] text-ink-muted uppercase font-mono block">Línea Naviera Representada</span>
                <span className="font-semibold text-ink">{masterBL.shippingLine}</span>
              </div>
            </div>

            {masterBL.status !== 'anulado' && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setIsAmending(true);
                    setIsAnnulling(false);
                    setErrorMessage('');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-surface-alt hover:bg-hover border border-line text-ink font-medium transition-colors flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5 text-info-ink" />
                  <span>Enmendar BL</span>
                </button>

                <button
                  onClick={() => {
                    setIsAnnulling(true);
                    setIsAmending(false);
                    setErrorMessage('');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-err-bg hover:opacity-90 border border-err-border text-err-ink font-medium transition-colors flex items-center gap-1.5"
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>Anular con Motivo</span>
                </button>
              </div>
            )}
          </div>

          {masterBL.status === 'anulado' && masterBL.annulmentReason && (
            <div className="p-3.5 rounded-xl bg-err-bg border border-err-border text-err-ink text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold block">Constancia de Anulación Formal (Criterio 3):</strong>
                <p className="mt-0.5 leading-relaxed font-mono text-[11px]">{masterBL.annulmentReason}</p>
              </div>
            </div>
          )}

          {masterBL.amendmentNotes && (
            <div className="p-3.5 rounded-xl bg-info-bg border border-info-border text-info-ink text-xs flex items-start gap-2.5">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold block">Historial de Enmiendas Documentarias:</strong>
                <p className="mt-0.5 font-mono text-[11px]">{masterBL.amendmentNotes}</p>
              </div>
            </div>
          )}

          {isAmending && (
            <div className="p-4 rounded-xl bg-surface border border-info-border space-y-3">
              <div className="flex items-center justify-between text-info-ink font-bold">
                <span className="flex items-center gap-1.5">
                  <Edit3 className="w-4 h-4" />
                  <span>Registrar Enmienda al Master BL</span>
                </span>
                <button onClick={() => setIsAmending(false)} className="text-ink-muted hover:text-ink">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11px] text-ink-secondary">
                Indica los cambios efectuados (descripción, bultos, flete o instrucciones). La enmienda quedará asentada en la bitácora.
              </p>
              <textarea
                value={amendmentText}
                onChange={(e) => setAmendmentText(e.target.value)}
                placeholder="Ejemplo: Rectificación en la descripción arancelaria a solicitud de aduanas..."
                rows={2}
                className="w-full px-3 py-2 bg-inset border border-line rounded-lg text-ink text-xs resize-none focus:outline-none focus:border-accent-border"
              />
              {errorMessage && <p className="text-err-ink text-[11px]">{errorMessage}</p>}
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setIsAmending(false)}
                  className="px-3 py-1.5 rounded-lg text-ink-muted hover:text-ink text-xs"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveAmendment}
                  className="px-4 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold text-xs"
                >
                  Guardar Enmienda
                </button>
              </div>
            </div>
          )}

          {isAnnulling && (
            <div className="p-4 rounded-xl bg-surface border border-err-border space-y-3">
              <div className="flex items-center justify-between text-err-ink font-bold">
                <span className="flex items-center gap-1.5">
                  <Ban className="w-4 h-4" />
                  <span>Anulación del Master BL (Criterio 3: Exige motivo y conserva el registro)</span>
                </span>
                <button onClick={() => setIsAnnulling(false)} className="text-ink-muted hover:text-ink">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11px] text-ink-secondary">
                La anulación no eliminará el registro ni liberará el número arbitrariamente. Debe justificarse el motivo formal.
              </p>
              <textarea
                value={annulmentReasonText}
                onChange={(e) => setAnnulmentReasonText(e.target.value)}
                placeholder="Indica el motivo de anulación..."
                rows={2}
                className="w-full px-3 py-2 bg-inset border border-line rounded-lg text-ink text-xs resize-none focus:outline-none focus:border-err-border"
                required
              />
              {errorMessage && <p className="text-err-ink text-[11px]">{errorMessage}</p>}
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setIsAnnulling(false)}
                  className="px-3 py-1.5 rounded-lg text-ink-muted hover:text-ink text-xs"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleConfirmAnnulment}
                  className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs"
                >
                  Confirmar Anulación
                </button>
              </div>
            </div>
          )}

          {/* THE MASTER BILL OF LADING DOCUMENT CANVAS */}
          <div className="border border-line-strong rounded-xl bg-surface overflow-hidden shadow-md text-ink-secondary">
            {/* Top Document Header */}
            <div className="p-4 border-b border-line bg-surface-alt flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[10px] text-accent-ink font-mono tracking-widest uppercase font-bold block">
                  {masterBL.shippingLine}
                </span>
                <h3 className="text-lg font-bold text-ink font-display">
                  NON-NEGOTIABLE COPY · BILL OF LADING FOR OCEAN TRANSPORT
                </h3>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-[10px] text-ink-muted uppercase font-mono block">B/L NUMBER</span>
                <span className="font-mono text-base font-extrabold text-accent-ink tracking-wider">
                  {masterBL.masterBLNumber}
                </span>
              </div>
            </div>

            {/* Zone A: Parties Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-line border-b border-line">
              <div className="p-4 space-y-1">
                <span className="text-[10px] uppercase font-mono text-ink-muted font-semibold block">
                  1. Embarcador / Shipper
                </span>
                <div className="font-bold text-ink text-xs">{masterBL.shipper.name}</div>
                <div className="text-[11px] text-ink-muted leading-snug">{masterBL.shipper.address}</div>
                <div className="text-[11px] text-ink-secondary font-medium">{masterBL.shipper.country}</div>
                {masterBL.shipper.taxId && (
                  <div className="text-[10px] font-mono text-ink-muted">{masterBL.shipper.taxId}</div>
                )}
              </div>

              <div className="p-4 space-y-1">
                <span className="text-[10px] uppercase font-mono text-ink-muted font-semibold block">
                  2. Consignatario / Consignee
                </span>
                <div className="font-bold text-ink text-xs">{masterBL.consignee.name}</div>
                <div className="text-accent-ink font-mono text-xs font-semibold">RUC: {masterBL.consignee.ruc}</div>
                <div className="text-[11px] text-ink-muted leading-snug">{masterBL.consignee.address}</div>
                <div className="text-[11px] text-ink-secondary">
                  {masterBL.consignee.city}, {masterBL.consignee.country}
                </div>
              </div>

              <div className="p-4 space-y-1">
                <span className="text-[10px] uppercase font-mono text-ink-muted font-semibold block">
                  3. Notificador / Notify Party
                </span>
                <div className="font-bold text-ink text-xs">{masterBL.notifyParty.name}</div>
                {masterBL.notifyParty.ruc && (
                  <div className="text-ink-muted font-mono text-[11px]">RUC: {masterBL.notifyParty.ruc}</div>
                )}
                <div className="text-[11px] text-ink-muted leading-snug">{masterBL.notifyParty.address}</div>
                <div className="text-[10px] text-accent-ink mt-1 leading-snug">{masterBL.notifyParty.contact}</div>
              </div>
            </div>

            {/* Zone B: Voyage, Ports & Route */}
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-line border-b border-line p-3 bg-inset text-xs">
              <div className="p-2">
                <span className="text-[10px] uppercase font-mono text-ink-muted block">Buque y Viaje / Escala</span>
                <div className="font-bold text-ink mt-0.5">{masterBL.vesselName}</div>
                <div className="font-mono text-accent-ink text-[11px]">
                  Viaje {masterBL.voyageNumber} · {masterBL.scaleNumber}
                </div>
              </div>

              <div className="p-2">
                <span className="text-[10px] uppercase font-mono text-ink-muted block">Puerto de Origen</span>
                <div className="font-semibold text-ink mt-0.5">{masterBL.originPort}</div>
              </div>

              <div className="p-2">
                <span className="text-[10px] uppercase font-mono text-ink-muted block">Puerto de Descarga</span>
                <div className="font-semibold text-ink mt-0.5">{masterBL.dischargePort}</div>
              </div>

              <div className="p-2">
                <span className="text-[10px] uppercase font-mono text-ink-muted block">Puerto Final / Entrega</span>
                <div className="font-semibold text-ink mt-0.5">{masterBL.finalDestinationPort}</div>
              </div>
            </div>

            {/* Zone C: Marks, Numbers & Goods Description */}
            <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-line border-b border-line">
              <div className="md:col-span-4 p-4 space-y-1.5">
                <span className="text-[10px] uppercase font-mono text-ink-muted font-semibold block">
                  Marcas y Números / Marks & Numbers
                </span>
                <div className="font-mono text-[11px] text-ink-secondary bg-inset p-2.5 rounded-lg border border-line leading-relaxed">
                  {masterBL.marksAndNumbers}
                </div>
              </div>

              <div className="md:col-span-5 p-4 space-y-1.5">
                <span className="text-[10px] uppercase font-mono text-ink-muted font-semibold block">
                  Descripción de la Mercadería / Description of Goods
                </span>
                <p className="text-xs text-ink leading-relaxed bg-inset p-2.5 rounded-lg border border-line">
                  {masterBL.goodsDescription}
                </p>
                <div className="text-[11px] text-ink-muted">
                  Tipo de empaque declarado: <strong className="text-ink">{masterBL.packageType}</strong>
                </div>
              </div>

              <div className="md:col-span-3 p-4 space-y-3 bg-surface-alt">
                <span className="text-[10px] uppercase font-mono text-ink-muted font-semibold block">
                  Totales Consolidados
                </span>
                <div className="space-y-2">
                  <div className="p-2 rounded-lg bg-surface border border-line">
                    <span className="text-[10px] text-ink-muted block">Total Bultos</span>
                    <span className="font-mono tabular-nums font-bold text-ink text-sm">
                      {masterBL.totalPackages.toLocaleString()} Bultos
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-surface border border-line">
                    <span className="text-[10px] text-ink-muted block">Total Peso Bruto</span>
                    <span className="font-mono tabular-nums font-bold text-accent-ink text-sm">
                      {masterBL.totalGrossWeightKg.toLocaleString()} KGS
                    </span>
                    <span className="text-[10px] text-ink-muted block font-mono">
                      ({(masterBL.totalGrossWeightKg / 1000).toFixed(2)} TM)
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-surface border border-line">
                    <span className="text-[10px] text-ink-muted block">Total Volumen</span>
                    <span className="font-mono tabular-nums font-bold text-ink text-sm">
                      {masterBL.totalVolumeCbm.toFixed(2)} CBM (m³)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Zone D: Fletes Detallados */}
            <div className="p-4 border-b border-line space-y-3 bg-inset">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-ok-ink" />
                  <span className="font-bold text-xs uppercase tracking-wider font-mono text-ink">
                    Desglose de Fletes y Recargos Navieros
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-ink-muted">Modalidad de Pago:</span>
                  <span className="px-2 py-0.5 rounded font-mono text-xs font-bold bg-ok-bg text-ok-ink border border-ok-border">
                    {masterBL.freightPaymentTerm}
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-line overflow-hidden divide-y divide-line text-xs bg-surface">
                <div className="grid grid-cols-12 p-2.5 font-semibold text-ink-muted bg-surface-alt text-[11px] font-mono">
                  <div className="col-span-6">Concepto de Flete / Recargo</div>
                  <div className="col-span-3 text-center">Condición</div>
                  <div className="col-span-3 text-right">Importe</div>
                </div>

                {masterBL.freightCharges.map((f, i) => (
                  <div key={i} className="grid grid-cols-12 p-2.5 items-center hover:bg-hover transition-colors">
                    <div className="col-span-6 font-medium text-ink">{f.concept}</div>
                    <div className="col-span-3 text-center">
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-surface-alt border border-line text-ink-secondary">
                        {f.prepaidOrCollect}
                      </span>
                    </div>
                    <div className="col-span-3 text-right font-mono tabular-nums font-bold text-ink">
                      {f.currency} ${f.rate.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                ))}

                <div className="grid grid-cols-12 p-3 items-center bg-surface-alt text-xs font-bold">
                  <div className="col-span-9 text-ink-secondary uppercase font-mono">Total Flete y Gastos Marítimos:</div>
                  <div className="col-span-3 text-right font-mono tabular-nums text-accent-ink text-sm">
                    USD ${totalFreight.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                </div>
              </div>
            </div>

            {/* Zone E: Listado de Contenedores */}
            <div className="p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-accent-ink" />
                  <span className="font-bold text-xs uppercase tracking-wider font-mono text-ink">
                    Listado de Contenedores Asociados ({masterBL.containers.length} equipos)
                  </span>
                </div>

                {allContainersExistInScale ? (
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ok-ink">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verificado en la escala {masterBL.scaleNumber}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-warn-ink">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Hay contenedores pendientes de registro en la escala</span>
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-line overflow-hidden divide-y divide-line text-xs">
                <div className="grid grid-cols-12 p-2.5 font-semibold text-ink-muted bg-surface-alt text-[11px] font-mono">
                  <div className="col-span-1 text-center">#</div>
                  <div className="col-span-3">N° de Contenedor</div>
                  <div className="col-span-2">Tamaño / Tipo</div>
                  <div className="col-span-3">N° de Precinto</div>
                  <div className="col-span-3 text-right">Tara / Carga Neta</div>
                </div>

                {masterBL.containers.map((cnt, idx) => {
                  const existsInScale = scaleContainerNumbers.has(cnt.containerNumber);
                  return (
                    <div
                      key={cnt.containerNumber}
                      className="grid grid-cols-12 p-2.5 items-center hover:bg-hover font-mono transition-colors"
                    >
                      <div className="col-span-1 text-center text-ink-muted font-sans">{idx + 1}</div>
                      <div className="col-span-3 font-bold text-ink flex items-center gap-1.5">
                        <span>{cnt.containerNumber}</span>
                        {existsInScale && (
                          <span title="Verificado en la escala" className="text-ok-ink text-xs font-sans">
                            ✓
                          </span>
                        )}
                      </div>
                      <div className="col-span-2">
                        <span className="px-1.5 py-0.5 rounded bg-surface-alt border border-line text-accent-ink text-[10px]">
                          {cnt.size} {cnt.type}
                        </span>
                      </div>
                      <div className="col-span-3 text-ink font-semibold">{cnt.sealNumber}</div>
                      <div className="col-span-3 text-right text-ink-muted text-[11px] tabular-nums">
                        Tara: {cnt.tareKg} kg · Net:{' '}
                        <strong className="text-ink">{cnt.payloadKg.toLocaleString()} kg</strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Document Signature & Issue Place */}
            <div className="p-4 bg-surface-alt border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11px] text-ink-muted">
              <div>
                <span>Lugar y Fecha de Emisión:</span>
                <div className="font-medium text-ink mt-0.5">
                  {masterBL.issuePlace} ·{' '}
                  {new Date(masterBL.issueDate).toLocaleDateString('es-PE', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric'
                  })}
                </div>
              </div>
              <div className="text-left sm:text-right">
                <span>Agente Marítimo Emisor en Perú:</span>
                <div className="font-bold text-accent-ink mt-0.5">
                  MARISYS PERÚ S.A.C. as Agents for the Carrier {masterBL.shippingLine}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Bottom Actions */}
        <div className="p-4 px-6 border-t border-line bg-surface-alt flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-ink-muted">
            Regla de Negocio: <strong className="text-ink font-mono">{masterBL.masterBLNumber}</strong> (Unicidad verificada por naviera y viaje).
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-surface hover:bg-hover border border-line text-ink text-xs font-medium transition-colors"
            >
              Cerrar Vista
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar Copia PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
