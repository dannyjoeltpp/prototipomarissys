import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Download,
  Ship,
  ShieldCheck,
  TrendingUp,
  CheckCircle2
} from 'lucide-react';
import { Scale } from '../types/maritime';

type ReportSubTab = 'operativos' | 'comerciales' | 'aduaneros' | 'gerenciales';

interface ReportsViewProps {
  scales: Scale[];
  activeSubSection?: string;
}

const PORT_KPI_SUMMARY = [
  { port: 'Callao (DP World / APM)', scales: 18, avgStayHrs: 31.2, productivity: 29.4, onTimePct: 97.1 },
  { port: 'Paita (TPE)', scales: 7, avgStayHrs: 24.8, productivity: 24.6, onTimePct: 95.8 },
  { port: 'Matarani (TISUR)', scales: 5, avgStayHrs: 38.5, productivity: 21.0, onTimePct: 94.0 },
  { port: 'Chancay (CSP)', scales: 4, avgStayHrs: 27.6, productivity: 31.8, onTimePct: 98.4 }
];

const TOP_CLIENTS = [
  { name: 'ALICORP S.A.A.', ruc: '20100055237', operations: 42, billedUsd: 48650, marginPct: 68.4 },
  { name: 'CAMPOSOL S.A.', ruc: '20340584237', operations: 31, billedUsd: 39200, marginPct: 65.2 },
  { name: 'FERREYROS S.A.', ruc: '20100028698', operations: 19, billedUsd: 31840, marginPct: 71.0 },
  { name: 'GLORIA S.A.', ruc: '20100190797', operations: 15, billedUsd: 22410, marginPct: 64.5 }
];

export const ReportsView: React.FC<ReportsViewProps> = ({ scales, activeSubSection }) => {
  const [reportType, setReportType] = useState<ReportSubTab>('operativos');
  const [exportMsg, setExportMsg] = useState<string | null>(null);

  useEffect(() => {
    if (
      activeSubSection === 'operativos' ||
      activeSubSection === 'comerciales' ||
      activeSubSection === 'aduaneros' ||
      activeSubSection === 'gerenciales'
    ) {
      setReportType(activeSubSection);
    }
  }, [activeSubSection]);

  const handleExportCsv = () => {
    const header = 'Escala,Buque,IMO,Naviera,Puerto,Contenedores_In,Contenedores_Out,Peso_TM\n';
    const rows = scales
      .map(
        (s) =>
          `${s.scaleNumber},"${s.vesselName}",${s.imo},"${s.shippingLine}","${s.portName}",${s.containersIn},${s.containersOut},${s.totalWeightTons}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `marisys_reporte_${reportType}_2026.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setExportMsg(`Reporte ${reportType} exportado a CSV correctamente.`);
  };

  const tabs: { id: ReportSubTab; label: string }[] = [
    { id: 'operativos', label: 'Operativos' },
    { id: 'comerciales', label: 'Comerciales' },
    { id: 'aduaneros', label: 'Aduaneros' },
    { id: 'gerenciales', label: 'Gerenciales (KPIs)' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-3 border-b border-line">
        <div>
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span>10. Reportes</span>
            <span aria-hidden="true">·</span>
            <span>Operativos, Comerciales, Aduaneros y Gerenciales</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-1 font-display">
            Indicadores de Desempeño, Tiempos y Rentabilidad
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-surface border border-line rounded-lg overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setReportType(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  reportType === tab.id
                    ? 'bg-accent text-white shadow-sm'
                    : 'text-ink-muted hover:text-ink hover:bg-hover'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportCsv}
            className="px-3 py-2 rounded-lg bg-surface hover:bg-hover border border-line text-ink text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-accent-ink" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {exportMsg && (
        <div className="px-4 py-2.5 rounded-lg bg-ok-bg border border-ok-border text-ok-ink text-xs flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {exportMsg}
          </span>
          <button onClick={() => setExportMsg(null)} className="underline font-semibold">
            Cerrar
          </button>
        </div>
      )}

      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-surface border border-line">
          <span className="text-xs text-ink-muted">Tiempo Medio en Puerto</span>
          <div className="text-2xl font-bold text-ink font-mono tabular-nums mt-1">32.4 hrs</div>
          <div className="text-[11px] text-ok-ink mt-1">Cumplimiento de ventana: 96.2%</div>
        </div>

        <div className="p-4 rounded-xl bg-surface border border-line">
          <span className="text-xs text-ink-muted">Espera en Rada (DICAPI)</span>
          <div className="text-2xl font-bold text-accent-ink font-mono tabular-nums mt-1">4.2 hrs</div>
          <div className="text-[11px] text-ink-muted mt-1">Desde aviso arribo a atraque</div>
        </div>

        <div className="p-4 rounded-xl bg-surface border border-line">
          <span className="text-xs text-ink-muted">Productividad Muelle (STS)</span>
          <div className="text-2xl font-bold text-ink font-mono tabular-nums mt-1">28.5 mvts/hr</div>
          <div className="text-[11px] text-accent-ink mt-1">Grúas pórtico DP World / APM</div>
        </div>

        <div className="p-4 rounded-xl bg-surface border border-line">
          <span className="text-xs text-ink-muted">Levante Aduanero Oportuno</span>
          <div className="text-2xl font-bold text-ok-ink font-mono tabular-nums mt-1">91.8%</div>
          <div className="text-[11px] text-ink-muted mt-1">Canal Verde antes de descarga</div>
        </div>
      </div>

      {/* REPORT 1: OPERATIVOS (Movimientos por Buque, Escalas Atendidas, Tiempos Operativos) */}
      {reportType === 'operativos' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-4 rounded-xl bg-surface border border-line space-y-3">
            <h3 className="font-bold text-ink text-sm font-display flex items-center gap-2">
              <Ship className="w-4 h-4 text-accent-ink" />
              <span>Tiempos Operativos por Escala (Tramos DICAPI / Terminal)</span>
            </h3>
            <p className="text-xs text-ink-muted">
              Desglose de horas entre aviso de arribo, fondeo en rada, atraque efectivo y autorización de zarpe.
            </p>
            <div className="divide-y divide-line rounded-lg border border-line overflow-hidden text-xs">
              {scales.map((s) => (
                <div key={s.id} className="p-3.5 bg-inset flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-ink text-sm">{s.vesselName}</div>
                    <div className="text-ink-muted font-mono text-[11px]">
                      {s.scaleNumber} · {s.terminal}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-center font-mono tabular-nums">
                    <div>
                      <div className="text-[10px] text-ink-muted uppercase font-sans">Rada</div>
                      <div className="text-accent-ink font-semibold mt-0.5">3.5 h</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-ink-muted uppercase font-sans">Faena</div>
                      <div className="text-ink font-semibold mt-0.5">26.0 h</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-ink-muted uppercase font-sans">Zarpe</div>
                      <div className="text-ok-ink font-semibold mt-0.5">1.8 h</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface border border-line space-y-3">
            <h3 className="font-bold text-ink text-sm font-display flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-accent-ink" />
              <span>Movimientos de Contenedores y Carga por Buque</span>
            </h3>
            <p className="text-xs text-ink-muted">
              Consolidado de descarga, embarque y tonelaje movilizado en escalas atendidas.
            </p>
            <div className="divide-y divide-line rounded-lg border border-line overflow-hidden text-xs">
              {scales.map((s) => (
                <div key={s.id} className="p-3.5 bg-inset flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-ink text-sm">
                      {s.vesselName} <span className="font-mono text-xs text-ink-muted">(IMO {s.imo})</span>
                    </div>
                    <div className="text-ink-muted font-mono text-[11px]">
                      {s.shippingLine} · {s.portName}
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div className="text-ink font-bold">{s.containersIn + s.containersOut} Contenedores</div>
                    <div className="text-ink-muted text-[11px]">{s.totalWeightTons.toLocaleString()} TM</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* REPORT 2: COMERCIALES (Clientes Activos, Facturación, Rentabilidad) */}
      {reportType === 'comerciales' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-4 rounded-xl bg-surface border border-line space-y-4 text-xs">
            <h3 className="font-bold text-ink text-sm font-display flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-ok-ink" />
              <span>Rentabilidad de Escalas y Facturación Propia</span>
            </h3>
            <p className="text-ink-muted">
              Separa los ingresos propios de la agencia (Agency Fee, Visto Bueno, documentación) de los gastos portuarios reembolsables.
            </p>
            <div className="p-4 rounded-lg bg-inset border border-line space-y-2.5 font-mono tabular-nums">
              <div className="flex justify-between text-ink-secondary">
                <span className="font-sans">Ingresos Propios Facturados:</span>
                <span className="font-bold text-ok-ink">USD $18,450.00</span>
              </div>
              <div className="flex justify-between text-ink-muted">
                <span className="font-sans">Gastos Portuarios Reembolsables (Pass-through):</span>
                <span className="text-ink-secondary">USD $64,280.00</span>
              </div>
              <div className="flex justify-between text-ink-muted">
                <span className="font-sans">Costo Operativo Interno (Guardias/Personal):</span>
                <span className="text-ink-secondary">USD $5,920.00</span>
              </div>
              <div className="pt-2.5 border-t border-line flex justify-between font-bold text-accent-ink text-sm">
                <span className="font-sans">Margen Operativo Neto:</span>
                <span>USD $12,530.00 (67.9%)</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface border border-line space-y-3">
            <h3 className="font-bold text-ink text-sm font-display">Clientes Activos y Facturación Acumulada</h3>
            <div className="divide-y divide-line rounded-lg border border-line overflow-hidden text-xs">
              {TOP_CLIENTS.map((c) => (
                <div key={c.ruc} className="p-3.5 bg-inset flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-ink">{c.name}</div>
                    <div className="text-ink-muted font-mono text-[11px]">
                      RUC {c.ruc} · {c.operations} operaciones
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div className="font-bold text-ink">USD ${c.billedUsd.toLocaleString('en-US')}</div>
                    <div className="text-ok-ink text-[11px]">Margen {c.marginPct}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* REPORT 3: ADUANEROS (Importaciones, Exportaciones, Estadísticas) */}
      {reportType === 'aduaneros' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-4 rounded-xl bg-surface border border-line space-y-4 text-xs">
            <h3 className="font-bold text-ink text-sm font-display flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-accent-ink" />
              <span>Distribución de Canales Aduaneros SUNAT</span>
            </h3>
            <div className="space-y-3">
              {[
                { label: 'Canal Verde (Levante Automático)', pct: 74, barClass: 'bg-emerald-500', textClass: 'text-ok-ink' },
                { label: 'Canal Naranja (Revisión Documentaria)', pct: 19, barClass: 'bg-amber-500', textClass: 'text-warn-ink' },
                { label: 'Canal Rojo (Reconocimiento Físico)', pct: 7, barClass: 'bg-rose-500', textClass: 'text-err-ink' }
              ].map((ch) => (
                <div key={ch.label} className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-ink-secondary font-medium">{ch.label}</span>
                    <span className={`font-mono font-bold ${ch.textClass}`}>{ch.pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-alt overflow-hidden">
                    <div className={`h-full rounded-full ${ch.barClass}`} style={{ width: `${ch.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface border border-line space-y-3 text-xs">
            <h3 className="font-bold text-ink text-sm font-display">Resumen Importaciones vs. Exportaciones (Mensual)</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-lg bg-inset border border-line">
                <div className="text-ink-muted">Importación Definitiva (10)</div>
                <div className="text-xl font-bold text-ink font-mono tabular-nums mt-1">148 DAM</div>
                <div className="text-[11px] text-ok-ink mt-1">Levante prom: 14.2 hrs</div>
              </div>
              <div className="p-3.5 rounded-lg bg-inset border border-line">
                <div className="text-ink-muted">Exportación Definitiva (40)</div>
                <div className="text-xl font-bold text-ink font-mono tabular-nums mt-1">96 DAM</div>
                <div className="text-[11px] text-accent-ink mt-1">Regularización: 98.9%</div>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-info-bg border border-info-border text-info-ink">
              Inspecciones conjuntas SENASA / DIGESA sin observaciones en el 96.4% de contenedores refrigerados agroexportadores.
            </div>
          </div>
        </div>
      )}

      {/* REPORT 4: GERENCIALES (KPIs, Indicadores, Dashboard Ejecutivo) */}
      {reportType === 'gerenciales' && (
        <div className="rounded-xl bg-surface border border-line overflow-hidden">
          <div className="px-4 py-3 border-b border-line bg-surface-alt flex items-center justify-between">
            <h3 className="font-bold text-ink text-sm font-display">
              Dashboard Ejecutivo — Desempeño por Puerto Peruano
            </h3>
            <span className="text-[11px] font-mono text-ink-muted">Período: Diciembre 2026</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-inset text-ink-muted border-b border-line">
                <tr>
                  <th className="px-4 py-3 font-semibold">Puerto / Terminal</th>
                  <th className="px-4 py-3 font-semibold text-right">Escalas</th>
                  <th className="px-4 py-3 font-semibold text-right">Estancia Media</th>
                  <th className="px-4 py-3 font-semibold text-right">Productividad</th>
                  <th className="px-4 py-3 font-semibold text-right">Cumplimiento SLA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line font-mono tabular-nums">
                {PORT_KPI_SUMMARY.map((row) => (
                  <tr key={row.port} className="hover:bg-hover transition-colors">
                    <td className="px-4 py-3 font-sans font-semibold text-ink">{row.port}</td>
                    <td className="px-4 py-3 text-right text-ink-secondary">{row.scales}</td>
                    <td className="px-4 py-3 text-right text-ink-secondary">{row.avgStayHrs} hrs</td>
                    <td className="px-4 py-3 text-right text-accent-ink font-semibold">{row.productivity} mvts/hr</td>
                    <td className="px-4 py-3 text-right">
                      <span className="px-2 py-0.5 rounded bg-ok-bg text-ok-ink border border-ok-border font-semibold">
                        {row.onTimePct}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
