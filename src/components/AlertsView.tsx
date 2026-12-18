import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Bell } from 'lucide-react';
import { AlertNotification } from '../types/maritime';

type AlertCategory = 'all' | 'arribos' | 'zarpes' | 'documentos' | 'pagos' | 'incidencias' | 'aduanas';

interface AlertsViewProps {
  alerts: AlertNotification[];
  onMarkAlertRead: (id: string) => void;
  onMarkAllRead: () => void;
  activeSubSection?: string;
}

const mapAlertToCategory = (alert: AlertNotification): Exclude<AlertCategory, 'all'> => {
  const text = `${alert.title} ${alert.description}`.toLowerCase();
  if (alert.type === 'aduana' || alert.type === 'sunat' || text.includes('dam') || text.includes('canal')) {
    return 'aduanas';
  }
  if (alert.type === 'cadena_frio' || text.includes('incidencia') || text.includes('temperatura')) {
    return 'incidencias';
  }
  if (text.includes('zarpe') || alert.type === 'dicapi') {
    return text.includes('arribo') ? 'arribos' : 'zarpes';
  }
  if (text.includes('pago') || text.includes('detracción') || text.includes('factura')) {
    return 'pagos';
  }
  return 'documentos';
};

const ROLE_LABELS: Record<string, string> = {
  jefe_operaciones: 'Jefe de Operaciones',
  operador_agencia: 'Operador de Agencia',
  documentador: 'Documentación',
  coordinador_portuario: 'Coordinador Portuario',
  analista_aduanas: 'Analista de Aduanas',
  contador: 'Finanzas y Cobranzas',
  cliente_portal: 'Portal de Clientes'
};

const SUPPLEMENTAL_ALERTS: (AlertNotification & { category: Exclude<AlertCategory, 'all'> })[] = [
  {
    id: 'sup-arribo-1',
    type: 'dicapi',
    severity: 'media',
    title: 'Próximo Arribo — M/V MAERSK CALLAO (ETA 18 hrs)',
    description: 'Confirmar aviso de llegada 24h en VUCE/DICAPI y reserva de 2 remolcadores para Muelle Sur DP World.',
    scaleNumber: 'ESC-CLL-2026-0844',
    responsibleRole: 'jefe_operaciones',
    timestamp: 'Hace 25 min',
    isRead: false,
    category: 'arribos'
  },
  {
    id: 'sup-doc-1',
    type: 'sunat',
    severity: 'media',
    title: 'Certificado Fitosanitario SENASA próximo a vencer',
    description: 'Certificado N° SEN-2026-99412 para embarque reefer de CAMPOSOL S.A. vence en 36 horas antes del cut-off documental.',
    scaleNumber: 'ESC-PAI-2026-0211',
    referenceId: 'SEN-2026-99412',
    responsibleRole: 'documentador',
    timestamp: 'Hace 1 hr',
    isRead: false,
    category: 'documentos'
  },
  {
    id: 'sup-pago-1',
    type: 'sunat',
    severity: 'alta',
    title: 'Pago Pendiente — Detracción SPOT 12% sin constancia',
    description: 'Factura F001-00018390 (FERREYROS S.A.) supera 8 días de vencimiento sin depósito SPOT en Banco de la Nación.',
    referenceId: 'F001-00018390',
    responsibleRole: 'contador',
    timestamp: 'Hace 2 hrs',
    isRead: false,
    category: 'pagos'
  }
];

export const AlertsView: React.FC<AlertsViewProps> = ({
  alerts,
  onMarkAlertRead,
  onMarkAllRead,
  activeSubSection
}) => {
  const [filterCategory, setFilterCategory] = useState<AlertCategory>('all');
  const [readSupplementalIds, setReadSupplementalIds] = useState<string[]>([]);

  useEffect(() => {
    if (
      activeSubSection === 'arribos' ||
      activeSubSection === 'zarpes' ||
      activeSubSection === 'documentos' ||
      activeSubSection === 'pagos' ||
      activeSubSection === 'incidencias' ||
      activeSubSection === 'aduanas'
    ) {
      setFilterCategory(activeSubSection);
    }
  }, [activeSubSection]);

  const combinedAlerts = [
    ...alerts.map((a) => ({ ...a, category: mapAlertToCategory(a), isSupplemental: false })),
    ...SUPPLEMENTAL_ALERTS.map((a) => ({
      ...a,
      isRead: a.isRead || readSupplementalIds.includes(a.id),
      isSupplemental: true
    }))
  ];

  const filteredAlerts = combinedAlerts.filter((a) =>
    filterCategory === 'all' ? true : a.category === filterCategory
  );

  const handleMarkSingleRead = (id: string, isSupplemental: boolean) => {
    if (isSupplemental) {
      setReadSupplementalIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    } else {
      onMarkAlertRead(id);
    }
  };

  const handleMarkAll = () => {
    onMarkAllRead();
    setReadSupplementalIds(SUPPLEMENTAL_ALERTS.map((s) => s.id));
  };

  const categories: { id: AlertCategory; label: string }[] = [
    { id: 'all', label: `Todas (${combinedAlerts.length})` },
    { id: 'arribos', label: 'Próximos Arribos' },
    { id: 'zarpes', label: 'Próximos Zarpes' },
    { id: 'documentos', label: 'Docs. por Vencer' },
    { id: 'pagos', label: 'Pagos Pendientes' },
    { id: 'incidencias', label: 'Incidencias' },
    { id: 'aduanas', label: 'Aduaneras' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-line">
        <div>
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span>11. Alertas y Notificaciones</span>
            <span aria-hidden="true">·</span>
            <span>Centro Operativo de Vencimientos, DICAPI, Pagos y SUNAT</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-1 font-display">
            Alertas Operativas, Documentales y Aduaneras
          </h1>
        </div>

        <button
          onClick={handleMarkAll}
          className="px-3.5 py-2 rounded-lg bg-surface hover:bg-hover border border-line text-ink text-xs font-semibold self-start md:self-auto transition-colors whitespace-nowrap"
        >
          Marcar todas como atendidas
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-surface border border-line rounded-lg overflow-x-auto">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilterCategory(cat.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filterCategory === cat.id
                ? 'bg-accent text-white shadow-sm'
                : 'text-ink-muted hover:text-ink hover:bg-hover'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Alerts List */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="p-8 rounded-xl bg-surface border border-line text-center text-xs text-ink-muted flex flex-col items-center gap-2">
            <Bell className="w-5 h-5 text-ink-muted" />
            <span>No hay alertas activas en esta categoría.</span>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const isHigh = alert.severity === 'alta';

            return (
              <div
                key={alert.id}
                className={`p-4 rounded-xl border transition-all text-xs space-y-2 ${
                  alert.isRead
                    ? 'bg-surface border-line opacity-65'
                    : isHigh
                      ? 'bg-err-bg border-err-border'
                      : 'bg-warn-bg border-warn-border'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-ink text-sm">
                    {alert.isRead ? (
                      <CheckCircle2 className="w-4 h-4 text-ok-ink shrink-0" />
                    ) : (
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 ${isHigh ? 'text-err-ink' : 'text-warn-ink'}`}
                      />
                    )}
                    <span>{alert.title}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-[11px] text-ink-muted font-mono">{alert.timestamp}</span>
                    {!alert.isRead ? (
                      <button
                        onClick={() => handleMarkSingleRead(alert.id, alert.isSupplemental)}
                        className="px-2.5 py-1 rounded-md bg-surface hover:bg-hover border border-line text-accent-ink font-semibold whitespace-nowrap transition-colors"
                      >
                        Marcar Atendida
                      </button>
                    ) : (
                      <span className="text-ok-ink font-semibold text-[11px]">Atendida</span>
                    )}
                  </div>
                </div>

                <p className="text-ink-secondary leading-relaxed text-xs">{alert.description}</p>

                <div className="pt-2 border-t border-line flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
                  <div className="flex items-center gap-3">
                    {alert.scaleNumber && (
                      <span>
                        Escala: <strong className="font-mono text-accent-ink">{alert.scaleNumber}</strong>
                      </span>
                    )}
                    {alert.referenceId && (
                      <span>
                        Ref: <strong className="font-mono text-ink">{alert.referenceId}</strong>
                      </span>
                    )}
                  </div>
                  <span>
                    Rol asignado: <strong className="text-ink">{ROLE_LABELS[alert.responsibleRole] || alert.responsibleRole}</strong>
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
