import React, { useEffect, useState } from 'react';
import {
  Receipt,
  CheckCircle2,
  Download,
  Building2,
  Briefcase,
  ArrowDownLeft,
  ArrowUpRight,
  Ship,
  FileCheck2
} from 'lucide-react';
import { Invoice, Scale, PortService } from '../types/maritime';

type FinanceSubTab = 'comercial' | 'facturacion' | 'cxc' | 'cxp' | 'liquidaciones';

interface FinanceViewProps {
  invoices: Invoice[];
  scales: Scale[];
  portServices: PortService[];
  onOpenDisbursementModal: (scale: Scale) => void;
  activeSubSection?: string;
}

interface ReceivableItem {
  id: string;
  client: string;
  ruc: string;
  docRef: string;
  dueDate: string;
  daysOverdue: number;
  amountUsd: number;
  paid: boolean;
}

interface PayableItem {
  id: string;
  provider: string;
  ruc: string;
  concept: string;
  scaleRef: string;
  dueDate: string;
  amountUsd: number;
  scheduled: boolean;
}

const INITIAL_QUOTES = [
  { id: 'COT-2026-0412', client: 'ALICORP S.A.A.', service: 'Agenciamiento + Visto Bueno + Despacho Callao (3x40HC)', amountUsd: 3850, validUntil: '2026-12-30', status: 'Aprobada' },
  { id: 'COT-2026-0415', client: 'CAMPOSOL S.A.', service: 'Embarque Reefer Agroexportación Paita (12x40RH)', amountUsd: 6420, validUntil: '2026-12-28', status: 'Enviada' },
  { id: 'COT-2026-0418', client: 'FERREYROS S.A.', service: 'Descarga Carga Proyecto Sobredimensionada APM', amountUsd: 9180, validUntil: '2027-01-05', status: 'En Negociación' }
];

const STANDARD_TARIFFS = [
  { code: 'TAR-AGE-01', name: 'Agency Fee — Nave Portacontenedores (< 60,000 GT)', currency: 'USD', rate: '2,500.00', unit: 'Por Escala' },
  { code: 'TAR-AGE-02', name: 'Agency Fee — Nave Granelera / Tanquero', currency: 'USD', rate: '3,200.00', unit: 'Por Escala' },
  { code: 'TAR-DOC-05', name: 'Visto Bueno y Liberación Electrónica (Telex Release)', currency: 'USD', rate: '145.00', unit: 'Por BL' },
  { code: 'TAR-ADU-09', name: 'Transmisión Manifiesto SUNAT / Rectificación', currency: 'USD', rate: '95.00', unit: 'Por Manifiesto' }
];

const INITIAL_RECEIVABLES: ReceivableItem[] = [
  { id: 'cxc-1', client: 'ALICORP S.A.A.', ruc: '20100055237', docRef: 'F001-00018422', dueDate: '2026-12-25', daysOverdue: 0, amountUsd: 4248.0, paid: false },
  { id: 'cxc-2', client: 'FERREYROS S.A.', ruc: '20100028698', docRef: 'F001-00018390', dueDate: '2026-12-10', daysOverdue: 8, amountUsd: 6890.5, paid: false },
  { id: 'cxc-3', client: 'CAMPOSOL S.A.', ruc: '20340584237', docRef: 'F001-00018215', dueDate: '2026-11-28', daysOverdue: 20, amountUsd: 3120.0, paid: false },
  { id: 'cxc-4', client: 'GLORIA S.A.', ruc: '20100190797', docRef: 'F001-00018104', dueDate: '2026-11-12', daysOverdue: 0, amountUsd: 2950.0, paid: true }
];

const INITIAL_PAYABLES: PayableItem[] = [
  { id: 'cxp-1', provider: 'DP WORLD CALLAO S.R.L.', ruc: '20513483254', concept: 'Uso de Muelle y Grúas Pórtico STS', scaleRef: 'ESC-CLL-2026-0842', dueDate: '2026-12-22', amountUsd: 18450.0, scheduled: false },
  { id: 'cxp-2', provider: 'TRAMARSA — PRACTICAJE MARÍTIMO', ruc: '20100039207', concept: 'Servicio de Práctico Ingreso/Salida Callao', scaleRef: 'ESC-CLL-2026-0842', dueDate: '2026-12-21', amountUsd: 3820.0, scheduled: true },
  { id: 'cxp-3', provider: 'SAAM REMOLCADORES PERÚ S.A.', ruc: '20504731102', concept: 'Asistencia de 2 Remolcadores Atraque', scaleRef: 'ESC-CLL-2026-0843', dueDate: '2026-12-24', amountUsd: 5400.0, scheduled: false },
  { id: 'cxp-4', provider: 'APN — AUTORIDAD PORTUARIA NACIONAL', ruc: '20509645150', concept: 'Tasa Uso de Área Acuática y Recepción', scaleRef: 'ESC-CLL-2026-0843', dueDate: '2026-12-19', amountUsd: 1240.0, scheduled: true }
];

export const FinanceView: React.FC<FinanceViewProps> = ({
  invoices,
  scales,
  portServices,
  onOpenDisbursementModal,
  activeSubSection
}) => {
  const [subTab, setSubTab] = useState<FinanceSubTab>('facturacion');
  const [receivables, setReceivables] = useState<ReceivableItem[]>(INITIAL_RECEIVABLES);
  const [payables, setPayables] = useState<PayableItem[]>(INITIAL_PAYABLES);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (
      activeSubSection === 'comercial' ||
      activeSubSection === 'facturacion' ||
      activeSubSection === 'cxc' ||
      activeSubSection === 'cxp' ||
      activeSubSection === 'liquidaciones'
    ) {
      setSubTab(activeSubSection);
    }
  }, [activeSubSection]);

  const totalInvoicedUsd = invoices
    .filter((i) => i.currency === 'USD')
    .reduce((acc, i) => acc + i.total, 0);

  const totalDetractionsPen = invoices
    .filter((i) => i.detractionAmount)
    .reduce((acc, i) => acc + (i.detractionAmount || 0) * 3.785, 0);

  const pendingReceivablesUsd = receivables
    .filter((r) => !r.paid)
    .reduce((acc, r) => acc + r.amountUsd, 0);

  const pendingPayablesUsd = payables
    .filter((p) => !p.scheduled)
    .reduce((acc, p) => acc + p.amountUsd, 0);

  const handleMarkPaid = (id: string) => {
    setReceivables((prev) => prev.map((r) => (r.id === id ? { ...r, paid: true, daysOverdue: 0 } : r)));
    setNotice('Cobranza registrada y conciliada en estado de cuenta.');
  };

  const handleSchedulePayment = (id: string) => {
    setPayables((prev) => prev.map((p) => (p.id === id ? { ...p, scheduled: true } : p)));
    setNotice('Obligación programada en lote de pagos bancarios.');
  };

  const handleDownloadInvoice = (inv: Invoice) => {
    const content = `COMPROBANTE ELECTRONICO SUNAT\nDocumento: ${inv.series}-${inv.number}\nCliente: ${inv.clientName} (RUC ${inv.clientRuc})\nReferencia: ${inv.scaleReference}\nBase: ${inv.currency} ${inv.subtotal.toFixed(2)}\nIGV 18%: ${inv.currency} ${inv.igv.toFixed(2)}\nTotal: ${inv.currency} ${inv.total.toFixed(2)}\nEstado: ${inv.status}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${inv.series}-${inv.number}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice(`Comprobante ${inv.series}-${inv.number} descargado (XML/CDR/PDF).`);
  };

  const tabs: { id: FinanceSubTab; label: string }[] = [
    { id: 'comercial', label: 'Comercial' },
    { id: 'facturacion', label: `Facturación (${invoices.length})` },
    { id: 'cxc', label: 'Cuentas por Cobrar' },
    { id: 'cxp', label: 'Cuentas por Pagar' },
    { id: 'liquidaciones', label: 'Liquidación Buques (DA)' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-3 border-b border-line">
        <div>
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span>9. Facturación y Finanzas</span>
            <span aria-hidden="true">·</span>
            <span>Comercial, SUNAT CPE, SPOT, CxC/CxP y Disbursement Accounts</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-1 font-display">
            Gestión Comercial, Facturación y Liquidación de Buques
          </h1>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center gap-1 p-1 bg-surface border border-line rounded-lg overflow-x-auto self-start xl:self-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === tab.id
                  ? 'bg-accent text-white shadow-sm'
                  : 'text-ink-muted hover:text-ink hover:bg-hover'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="px-4 py-2.5 rounded-lg bg-ok-bg border border-ok-border text-ok-ink text-xs flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {notice}
          </span>
          <button
            onClick={() => setNotice(null)}
            className="text-xs font-semibold underline ml-4 whitespace-nowrap"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* KPI Financial Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-surface border border-line">
          <div className="text-xs text-ink-muted">Total Facturado (USD)</div>
          <div className="text-2xl font-bold text-ink font-mono tabular-nums mt-1">
            ${totalInvoicedUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-ink-muted mt-1">Comprobantes electrónicos SUNAT</div>
        </div>

        <div className="p-4 rounded-xl bg-surface border border-line">
          <div className="text-xs text-ink-muted">Detracciones SPOT (PEN)</div>
          <div className="text-2xl font-bold text-warn-ink font-mono tabular-nums mt-1">
            S/ {totalDetractionsPen.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-ink-muted mt-1">Cta. Banco de la Nación (D.L. 940)</div>
        </div>

        <div className="p-4 rounded-xl bg-surface border border-line">
          <div className="text-xs text-ink-muted">Cuentas por Cobrar</div>
          <div className="text-2xl font-bold text-accent-ink font-mono tabular-nums mt-1">
            ${pendingReceivablesUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-ink-muted mt-1">
            {receivables.filter((r) => !r.paid).length} facturas pendientes de cobro
          </div>
        </div>

        <div className="p-4 rounded-xl bg-surface border border-line">
          <div className="text-xs text-ink-muted">Cuentas por Pagar (Portuarios)</div>
          <div className="text-2xl font-bold text-ink font-mono tabular-nums mt-1">
            ${pendingPayablesUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-ink-muted mt-1">
            {scales.filter((s) => s.disbursementStatus === 'abierta').length} escalas con DA abierta
          </div>
        </div>
      </div>

      {/* SUBTAB: COMERCIAL (Cotizaciones, Tarifarios, Contratos) */}
      {subTab === 'comercial' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-xl bg-surface border border-line overflow-hidden">
            <div className="px-4 py-3 border-b border-line bg-surface-alt flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-ink font-display">
                <Briefcase className="w-4 h-4 text-accent-ink" />
                <span>Cotizaciones Comerciales Vigentes</span>
              </div>
              <span className="text-[11px] font-mono text-ink-muted">{INITIAL_QUOTES.length} registros</span>
            </div>
            <div className="divide-y divide-line">
              {INITIAL_QUOTES.map((q) => (
                <div key={q.id} className="p-4 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-ink">{q.id}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                        q.status === 'Aprobada'
                          ? 'bg-ok-bg text-ok-ink border-ok-border'
                          : q.status === 'Enviada'
                            ? 'bg-info-bg text-info-ink border-info-border'
                            : 'bg-warn-bg text-warn-ink border-warn-border'
                      }`}
                    >
                      {q.status}
                    </span>
                  </div>
                  <div className="font-semibold text-ink-secondary">{q.client}</div>
                  <div className="text-ink-muted">{q.service}</div>
                  <div className="flex items-center justify-between pt-1 font-mono tabular-nums">
                    <span className="text-ink-muted">Vigente hasta: {q.validUntil}</span>
                    <span className="font-bold text-accent-ink">USD ${q.amountUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-surface border border-line overflow-hidden">
            <div className="px-4 py-3 border-b border-line bg-surface-alt flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-ink font-display">
                <FileCheck2 className="w-4 h-4 text-accent-ink" />
                <span>Tarifario Estándar & Contratos Navieros</span>
              </div>
              <span className="text-[11px] font-mono text-ink-muted">Tarifario 2026</span>
            </div>
            <div className="divide-y divide-line">
              {STANDARD_TARIFFS.map((t) => (
                <div key={t.code} className="p-4 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-mono text-[11px] text-accent-ink font-semibold">{t.code}</div>
                    <div className="font-medium text-ink mt-0.5">{t.name}</div>
                    <div className="text-[11px] text-ink-muted">{t.unit}</div>
                  </div>
                  <div className="text-right font-mono tabular-nums font-bold text-ink whitespace-nowrap">
                    {t.currency} ${t.rate}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB: FACTURACIÓN (Facturas, Notas Crédito/Débito + SPOT) */}
      {subTab === 'facturacion' && (
        <div className="space-y-5">
          <div className="divide-y divide-line rounded-xl bg-surface border border-line overflow-hidden">
            {invoices.map((inv) => (
              <div key={inv.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center flex-wrap gap-2">
                    <span className="font-mono font-bold text-ink text-sm">{inv.series}-{inv.number}</span>
                    <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-surface-alt border border-line text-ink-secondary">
                      {inv.type}
                    </span>
                    <span className="text-ink-muted font-mono">Ref: {inv.scaleReference}</span>
                  </div>
                  <div className="text-ink-secondary mt-1 font-semibold">{inv.clientName}</div>
                  <div className="text-[11px] text-ink-muted">
                    RUC: <span className="font-mono text-ink-secondary">{inv.clientRuc}</span> · Vencimiento: {inv.dueDate}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="font-mono tabular-nums text-sm font-bold text-ink">
                      {inv.currency} ${inv.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </div>
                    <div className="text-[10px] text-ink-muted font-mono tabular-nums">
                      Base: ${inv.subtotal.toFixed(2)} + IGV 18%: ${inv.igv.toFixed(2)}
                    </div>
                    {inv.detractionAmount && (
                      <div className="text-[10px] text-warn-ink font-mono tabular-nums">
                        Detracción {inv.detractionRatePercent}%: ${inv.detractionAmount.toFixed(2)}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-1 rounded text-[10px] font-semibold border whitespace-nowrap ${
                        inv.status === 'Pagado'
                          ? 'bg-ok-bg text-ok-ink border-ok-border'
                          : inv.status === 'Aceptado SUNAT'
                            ? 'bg-info-bg text-info-ink border-info-border'
                            : 'bg-surface-alt text-ink-secondary border-line'
                      }`}
                    >
                      {inv.status}
                    </span>
                    <button
                      onClick={() => handleDownloadInvoice(inv)}
                      className="p-2 rounded-lg bg-surface-alt hover:bg-hover border border-line text-ink-secondary transition-colors"
                      title="Descargar XML / CDR / PDF"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Régimen SPOT Detracciones inline summary */}
          <div className="p-4 rounded-xl bg-surface border border-line space-y-3 text-xs">
            <div className="flex items-start gap-3">
              <Building2 className="w-5 h-5 text-warn-ink shrink-0 mt-0.5" />
              <div>
                <strong className="text-ink block font-semibold text-sm">
                  Régimen de Detracciones SPOT (SUNAT / D.L. 940)
                </strong>
                <p className="text-ink-muted mt-0.5">
                  Servicios de agenciamiento marítimo y transporte sujetos a depósito del 10%–12% en Cuenta Banco de la Nación.
                </p>
              </div>
            </div>
            <div className="rounded-lg border border-line overflow-hidden divide-y divide-line">
              {invoices
                .filter((i) => i.detractionAmount)
                .map((inv) => (
                  <div key={inv.id} className="p-3 bg-inset flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-ink font-mono">
                        {inv.series}-{inv.number} · {inv.clientName}
                      </div>
                      <div className="text-ink-muted text-[11px]">
                        RUC: {inv.clientRuc} · Factura total: ${inv.total.toFixed(2)}
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <div className="text-warn-ink font-bold">
                        S/ {((inv.detractionAmount || 0) * 3.785).toFixed(2)} (USD ${inv.detractionAmount?.toFixed(2)})
                      </div>
                      <div className="text-[10px] text-ink-muted">Tasa: {inv.detractionRatePercent}% SPOT</div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB: CUENTAS POR COBRAR */}
      {subTab === 'cxc' && (
        <div className="rounded-xl bg-surface border border-line overflow-hidden">
          <div className="px-4 py-3 border-b border-line bg-surface-alt flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-ink font-display">
              <ArrowDownLeft className="w-4 h-4 text-ok-ink" />
              <span>Estado de Cuenta y Gestión de Cobranza (CxC)</span>
            </div>
            <span className="text-xs font-mono text-ink-muted">
              Cartera activa: USD ${pendingReceivablesUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="divide-y divide-line">
            {receivables.map((item) => (
              <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-ink">{item.docRef}</span>
                    <span className="text-ink-muted font-mono">RUC {item.ruc}</span>
                    {item.daysOverdue > 0 && !item.paid && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-err-bg text-err-ink border border-err-border">
                        Vencido {item.daysOverdue}d
                      </span>
                    )}
                  </div>
                  <div className="font-semibold text-ink-secondary mt-0.5">{item.client}</div>
                  <div className="text-[11px] text-ink-muted">Vencimiento: {item.dueDate}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono tabular-nums text-sm font-bold text-ink">
                    USD ${item.amountUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                  {item.paid ? (
                    <span className="px-2.5 py-1 rounded text-[11px] font-semibold bg-ok-bg text-ok-ink border border-ok-border">
                      Cobrado
                    </span>
                  ) : (
                    <button
                      onClick={() => handleMarkPaid(item.id)}
                      className="px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold transition-colors whitespace-nowrap"
                    >
                      Registrar Cobro
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB: CUENTAS POR PAGAR */}
      {subTab === 'cxp' && (
        <div className="rounded-xl bg-surface border border-line overflow-hidden">
          <div className="px-4 py-3 border-b border-line bg-surface-alt flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-ink font-display">
              <ArrowUpRight className="w-4 h-4 text-warn-ink" />
              <span>Obligaciones con Proveedores Portuarios y Terceros (CxP)</span>
            </div>
            <span className="text-xs font-mono text-ink-muted">
              Por programar: USD ${pendingPayablesUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="divide-y divide-line">
            {payables.map((item) => (
              <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-ink">{item.provider}</span>
                    <span className="font-mono text-[11px] text-accent-ink">{item.scaleRef}</span>
                  </div>
                  <div className="text-ink-secondary mt-0.5">{item.concept}</div>
                  <div className="text-[11px] text-ink-muted">
                    RUC {item.ruc} · Vence: {item.dueDate}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono tabular-nums text-sm font-bold text-ink">
                    USD ${item.amountUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                  {item.scheduled ? (
                    <span className="px-2.5 py-1 rounded text-[11px] font-semibold bg-ok-bg text-ok-ink border border-ok-border">
                      Pago Programado
                    </span>
                  ) : (
                    <button
                      onClick={() => handleSchedulePayment(item.id)}
                      className="px-3 py-1.5 rounded-lg bg-surface-alt hover:bg-hover border border-line text-ink font-semibold transition-colors whitespace-nowrap"
                    >
                      Programar Pago
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB: LIQUIDACIÓN DE BUQUES (DISBURSEMENT ACCOUNT) */}
      {subTab === 'liquidaciones' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {scales.map((scale) => {
            const services = portServices.filter((s) => s.scaleId === scale.id);
            const totalServices = services.reduce((acc, s) => acc + s.amount, 0);
            const agencyFee = 2500;
            const estimatedDisbursement = totalServices + agencyFee;

            return (
              <div key={scale.id} className="p-4 rounded-xl bg-surface border border-line space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-ink text-base font-display flex items-center gap-2">
                      <Ship className="w-4 h-4 text-accent-ink" />
                      {scale.vesselName}
                    </h3>
                    <div className="text-xs font-mono text-accent-ink mt-0.5">{scale.scaleNumber}</div>
                    <div className="text-xs text-ink-muted mt-0.5">Naviera: {scale.shippingLine}</div>
                  </div>
                  <span
                    className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded border whitespace-nowrap ${
                      scale.disbursementStatus === 'cerrada' || scale.disbursementStatus === 'liquidada'
                        ? 'bg-ok-bg text-ok-ink border-ok-border'
                        : 'bg-info-bg text-info-ink border-info-border'
                    }`}
                  >
                    DA {scale.disbursementStatus}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-ink-secondary pt-2 border-t border-line">
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Gastos Portuarios Comprobados:</span>
                    <span className="font-mono tabular-nums text-ink">
                      USD ${totalServices.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Honorarios de Agenciamiento (Fee):</span>
                    <span className="font-mono tabular-nums text-ink">
                      USD ${agencyFee.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold pt-1.5 border-t border-line text-accent-ink">
                    <span>Total Disbursement Account:</span>
                    <span className="font-mono tabular-nums">
                      USD ${estimatedDisbursement.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-ink-muted font-mono">
                    DA Ref: {scale.disbursementNumber || 'DA-PENDIENTE'}
                  </span>
                  <button
                    onClick={() => onOpenDisbursementModal(scale)}
                    className="px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-medium transition-colors whitespace-nowrap"
                  >
                    Abrir Liquidación Final
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
