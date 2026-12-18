import React, { useEffect, useState } from 'react';
import {
  Building2,
  Package,
  FileText,
  Receipt,
  CheckCircle2,
  Clock,
  Download,
  Send,
  MessageSquare,
  Headphones
} from 'lucide-react';
import { CargoItem, Invoice } from '../types/maritime';

type PortalGroupTab = 'consultas' | 'servicios' | 'comunicaciones';

interface ClientPortalViewProps {
  cargoItems: CargoItem[];
  invoices: Invoice[];
  activeSubSection?: string;
}

interface ServiceTicket {
  id: string;
  service: string;
  comment: string;
  date: string;
  status: 'En Proceso' | 'Atendido';
}

interface PortalMessage {
  id: string;
  sender: 'Agencia Marítima' | 'ALICORP S.A.A.';
  text: string;
  time: string;
}

const INITIAL_TICKETS: ServiceTicket[] = [
  {
    id: 'REQ-2026-0814',
    service: 'Transporte Terrestre Puerto - Planta Callao (con GRE)',
    comment: 'Retiro contenedor MSCU4829104 programado turno 14:00 hrs.',
    date: '2026-12-17',
    status: 'Atendido'
  },
  {
    id: 'REQ-2026-0818',
    service: 'Emisión de Visto Bueno Documentario',
    comment: 'Confirmar liberación Telex Release para BL MSCUPE7829101.',
    date: '2026-12-18',
    status: 'En Proceso'
  }
];

const INITIAL_MESSAGES: PortalMessage[] = [
  {
    id: 'm1',
    sender: 'Agencia Marítima',
    text: 'Estimado equipo ALICORP, su DAM 118-2026-10-184920 obtuvo Canal Verde con levante autorizado en DP World Callao.',
    time: 'Hoy 09:15'
  },
  {
    id: 'm2',
    sender: 'ALICORP S.A.A.',
    text: 'Confirmado, por favor coordinar ingreso de unidad de transporte placa F4K-892 para las 15:00 hrs.',
    time: 'Hoy 09:32'
  }
];

export const ClientPortalView: React.FC<ClientPortalViewProps> = ({
  cargoItems,
  invoices,
  activeSubSection
}) => {
  const [activeGroup, setActiveGroup] = useState<PortalGroupTab>('consultas');
  const [requestedService, setRequestedService] = useState('');
  const [requestComment, setRequestComment] = useState('');
  const [tickets, setTickets] = useState<ServiceTicket[]>(INITIAL_TICKETS);
  const [messages, setMessages] = useState<PortalMessage[]>(INITIAL_MESSAGES);
  const [newMessage, setNewMessage] = useState('');
  const [portalNotice, setPortalNotice] = useState<string | null>(null);

  useEffect(() => {
    if (
      activeSubSection === 'consultas' ||
      activeSubSection === 'servicios' ||
      activeSubSection === 'comunicaciones'
    ) {
      setActiveGroup(activeSubSection);
    }
  }, [activeSubSection]);

  const clientCargo = cargoItems.filter((c) => c.consigneeRuc === '20100055237');
  const clientInvoices = invoices.filter((i) => i.clientRuc === '20100055237');

  const handleSendServiceRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestedService) return;
    const nextId = `REQ-2026-0${820 + tickets.length}`;
    setTickets((prev) => [
      {
        id: nextId,
        service: requestedService,
        comment: requestComment.trim() || 'Sin observaciones adicionales.',
        date: '2026-12-18',
        status: 'En Proceso'
      },
      ...prev
    ]);
    setRequestedService('');
    setRequestComment('');
    setPortalNotice(`Solicitud registrada con ticket ${nextId}. Operaciones ha sido notificado.`);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        sender: 'ALICORP S.A.A.',
        text: newMessage.trim(),
        time: 'Ahora'
      }
    ]);
    setNewMessage('');
  };

  const handleDownloadDoc = (docName: string, refCode: string) => {
    const content = `PORTAL DE CLIENTES MARISYS PERU\nCliente: ALICORP S.A.A. (RUC 20100055237)\nDocumento: ${docName}\nReferencia: ${refCode}\nFecha descarga: 2026-12-18\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${refCode}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setPortalNotice(`Documento ${refCode} descargado correctamente.`);
  };

  return (
    <div className="space-y-6">
      {/* Client Portal Header */}
      <div className="p-6 rounded-2xl bg-surface border border-line space-y-2">
        <div className="flex items-center gap-2 text-xs text-accent-ink font-mono">
          <Building2 className="w-4 h-4" />
          <span>14. PORTAL DE CLIENTES — AUTOCONSULTA Y SERVICIOS EN LÍNEA</span>
        </div>
        <h1 className="text-2xl font-bold text-ink font-display">
          Bienvenido, ALICORP S.A.A.
        </h1>
        <p className="text-xs text-ink-secondary max-w-2xl leading-relaxed">
          Consulta en tiempo real la trazabilidad de tus embarques marítimos, estado documentario (BL/DAM), facturación electrónica, solicitud de servicios y comunicaciones con operaciones.
        </p>
        <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted pt-1 font-mono">
          <span>RUC: 20100055237</span>
          <span aria-hidden="true">·</span>
          <span>Sede Principal Callao</span>
          <span aria-hidden="true">·</span>
          <span className="text-ok-ink font-semibold">Cuenta Activa</span>
        </div>
      </div>

      {/* Portal Tabs matching v2.0 */}
      <div className="flex items-center gap-1.5 p-1 bg-surface border border-line rounded-lg overflow-x-auto self-start">
        <button
          onClick={() => setActiveGroup('consultas')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
            activeGroup === 'consultas'
              ? 'bg-accent text-white shadow-sm'
              : 'text-ink-muted hover:text-ink hover:bg-hover'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Consultas (Carga, Docs y Facturación)</span>
        </button>
        <button
          onClick={() => setActiveGroup('servicios')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
            activeGroup === 'servicios'
              ? 'bg-accent text-white shadow-sm'
              : 'text-ink-muted hover:text-ink hover:bg-hover'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Servicios y Descargas ({tickets.length})</span>
        </button>
        <button
          onClick={() => setActiveGroup('comunicaciones')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
            activeGroup === 'comunicaciones'
              ? 'bg-accent text-white shadow-sm'
              : 'text-ink-muted hover:text-ink hover:bg-hover'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Comunicaciones y Soporte</span>
        </button>
      </div>

      {portalNotice && (
        <div className="px-4 py-2.5 rounded-lg bg-ok-bg border border-ok-border text-ok-ink text-xs flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {portalNotice}
          </span>
          <button onClick={() => setPortalNotice(null)} className="underline font-semibold">
            Cerrar
          </button>
        </div>
      )}

      {/* TAB 1: CONSULTAS (Estado de Carga, Estado Documentario, Estado de Facturación) */}
      {activeGroup === 'consultas' && (
        <div className="space-y-6">
          {/* Estado de Carga */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-ink font-display">Estado de Carga en Tránsito ({clientCargo.length})</h2>
            {clientCargo.map((c) => (
              <div key={c.id} className="p-5 rounded-xl bg-surface border border-line space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-ink text-base font-mono">{c.blNumber}</span>
                      <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-info-bg text-info-ink border border-info-border">
                        Importación Callao
                      </span>
                    </div>
                    <p className="text-xs text-ink-secondary mt-1">{c.goodsDescription}</p>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    {c.commercialReleaseStatus === 'liberado' && c.damLevante ? (
                      <span className="px-3 py-1 rounded-md bg-ok-bg border border-ok-border text-ok-ink text-xs font-semibold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Listo para Retiro (Gate Out)</span>
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-md bg-warn-bg border border-warn-border text-warn-ink text-xs font-semibold flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>En Trámite Operativo</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress Milestones */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs pt-3 border-t border-line">
                  <div className="p-3 rounded-lg bg-inset border border-line">
                    <span className="text-[10px] text-ink-muted block uppercase">1. Manifiesto SUNAT</span>
                    <span className="font-semibold text-ok-ink mt-1 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Aceptado
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-inset border border-line">
                    <span className="text-[10px] text-ink-muted block uppercase">2. Descarga Terminal</span>
                    <span className="font-semibold text-ok-ink mt-1 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Descargado (DP World)
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-inset border border-line">
                    <span className="text-[10px] text-ink-muted block uppercase">3. Canal y Levante</span>
                    <span className="font-semibold text-ok-ink mt-1 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Canal Verde (OK)
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-inset border border-line">
                    <span className="text-[10px] text-ink-muted block uppercase">4. Liberación BL</span>
                    <span className="font-semibold text-ok-ink mt-1 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> {c.commercialReleaseType || 'Liberado'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between text-xs text-ink-muted pt-2 border-t border-line">
                  <div>
                    Contenedores: <strong className="text-ink font-mono">{c.containerNumbers?.join(', ')}</strong>
                  </div>
                  <div className="text-[11px] font-mono tabular-nums">
                    {c.packagesCount} bultos · {(c.grossWeightKg / 1000).toFixed(1)} TM
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Estado Documentario & Facturación side-by-side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-xl bg-surface border border-line overflow-hidden">
              <div className="px-4 py-3 border-b border-line bg-surface-alt flex items-center gap-2 text-sm font-bold text-ink font-display">
                <FileText className="w-4 h-4 text-accent-ink" />
                <span>Estado Documentario</span>
              </div>
              <div className="divide-y divide-line text-xs">
                <div className="p-4 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-ink">Conocimiento de Embarque (BL)</div>
                    <div className="text-ink-muted text-[11px] font-mono">MSCUPE7829101 · Telex Release</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-ok-bg text-ok-ink border border-ok-border font-semibold">
                    Liberado
                  </span>
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-ink">Declaración Aduanera (DAM)</div>
                    <div className="text-ink-muted text-[11px] font-mono">118-2026-10-184920 · Canal Verde</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-ok-bg text-ok-ink border border-ok-border font-semibold">
                    Con Levante
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-surface border border-line overflow-hidden">
              <div className="px-4 py-3 border-b border-line bg-surface-alt flex items-center gap-2 text-sm font-bold text-ink font-display">
                <Receipt className="w-4 h-4 text-accent-ink" />
                <span>Estado de Facturación ({clientInvoices.length})</span>
              </div>
              <div className="divide-y divide-line text-xs">
                {clientInvoices.map((inv) => (
                  <div key={inv.id} className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-ink font-mono">{inv.series}-{inv.number}</div>
                      <div className="text-ink-muted text-[11px]">
                        Emisión: {inv.issueDate} · Vence: {inv.dueDate}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right font-mono tabular-nums">
                        <div className="font-bold text-ink">USD ${inv.total.toFixed(2)}</div>
                        <div className="text-[10px] text-warn-ink">
                          Detracción: ${inv.detractionAmount?.toFixed(2) || '0.00'}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-info-bg text-info-ink border border-info-border">
                        {inv.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SERVICIOS (Solicitud de Servicios, Seguimiento de Operaciones, Descarga de Documentos) */}
      {activeGroup === 'servicios' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl bg-surface border border-line space-y-4 text-xs">
            <h3 className="font-bold text-ink text-base font-display">Solicitud de Servicios Operativos</h3>
            <p className="text-ink-muted">
              Envía tu requerimiento de transporte terrestre con Guía de Remisión, visto bueno o cuadrilla de reconocimiento.
            </p>
            <form onSubmit={handleSendServiceRequest} className="space-y-3">
              <div>
                <label className="text-ink-secondary font-medium block mb-1">Tipo de Servicio</label>
                <select
                  value={requestedService}
                  onChange={(e) => setRequestedService(e.target.value)}
                  className="w-full px-3 py-2 bg-inset border border-line rounded-lg text-ink"
                  required
                >
                  <option value="">Selecciona un servicio...</option>
                  <option value="Transporte Terrestre Puerto - Planta Callao (con GRE)">
                    Transporte Terrestre Puerto - Planta Callao (con GRE)
                  </option>
                  <option value="Emisión de Visto Bueno Documentario">
                    Emisión de Visto Bueno Documentario
                  </option>
                  <option value="Coordinación de Cuadrilla de Reconocimiento">
                    Coordinación de Cuadrilla de Reconocimiento
                  </option>
                </select>
              </div>
              <div>
                <label className="text-ink-secondary font-medium block mb-1">Comentarios / Referencia de Carga</label>
                <textarea
                  value={requestComment}
                  onChange={(e) => setRequestComment(e.target.value)}
                  placeholder="Indica el número de contenedor o fecha solicitada..."
                  rows={3}
                  className="w-full px-3 py-2 bg-inset border border-line rounded-lg text-ink resize-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Enviar Solicitud a Operaciones</span>
              </button>
            </form>
          </div>

          <div className="space-y-5">
            <div className="rounded-xl bg-surface border border-line overflow-hidden">
              <div className="px-4 py-3 border-b border-line bg-surface-alt text-sm font-bold text-ink font-display">
                Seguimiento de Solicitudes
              </div>
              <div className="divide-y divide-line text-xs">
                {tickets.map((t) => (
                  <div key={t.id} className="p-4 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-accent-ink">{t.id}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                          t.status === 'Atendido'
                            ? 'bg-ok-bg text-ok-ink border-ok-border'
                            : 'bg-warn-bg text-warn-ink border-warn-border'
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                    <div className="font-semibold text-ink">{t.service}</div>
                    <div className="text-ink-muted">{t.comment}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-surface border border-line overflow-hidden">
              <div className="px-4 py-3 border-b border-line bg-surface-alt text-sm font-bold text-ink font-display">
                Descarga de Documentos
              </div>
              <div className="divide-y divide-line text-xs">
                <div className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-ink">Copia no negociable Bill of Lading</div>
                    <div className="text-ink-muted text-[11px] font-mono">MSCUPE7829101 · Telex Release</div>
                  </div>
                  <button
                    onClick={() => handleDownloadDoc('Bill of Lading', 'BL-MSCUPE7829101')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-alt hover:bg-hover border border-line text-ink font-medium whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5 text-accent-ink" />
                    <span>Descargar</span>
                  </button>
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-ink">Constancia de Levante Aduanero SUNAT</div>
                    <div className="text-ink-muted text-[11px] font-mono">DAM 118-2026-10-184920 · Canal Verde</div>
                  </div>
                  <button
                    onClick={() => handleDownloadDoc('Constancia Levante SUNAT', 'DAM-118-2026-10-184920')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-alt hover:bg-hover border border-line text-ink font-medium whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5 text-accent-ink" />
                    <span>Descargar</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: COMUNICACIONES (Mensajes, Notificaciones, Soporte) */}
      {activeGroup === 'comunicaciones' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 rounded-xl bg-surface border border-line flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-line bg-surface-alt flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-ink font-display">
                <MessageSquare className="w-4 h-4 text-accent-ink" />
                <span>Mensajería Directa — Mesa de Operaciones Callao</span>
              </div>
              <span className="text-[11px] font-mono text-ok-ink">En línea</span>
            </div>

            <div className="p-4 space-y-3 flex-1">
              {messages.map((m) => {
                const isClient = m.sender === 'ALICORP S.A.A.';
                return (
                  <div key={m.id} className={`flex flex-col ${isClient ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-lg p-3 rounded-xl text-xs border ${
                        isClient
                          ? 'bg-accent-soft border-accent-border text-ink'
                          : 'bg-inset border-line text-ink-secondary'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 mb-1 text-[10px] font-mono text-ink-muted">
                        <span className="font-semibold text-ink">{m.sender}</span>
                        <span>{m.time}</span>
                      </div>
                      <p className="leading-relaxed">{m.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSendMessage} className="p-3 border-t border-line bg-surface-alt flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Escribe un mensaje a tu ejecutivo de cuenta..."
                className="flex-1 px-3 py-2 text-xs rounded-lg bg-inset border border-line text-ink"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Enviar</span>
              </button>
            </form>
          </div>

          <div className="p-5 rounded-xl bg-surface border border-line space-y-4 text-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-ink font-display">
              <Headphones className="w-4 h-4 text-accent-ink" />
              <span>Soporte Dedicado 24/7</span>
            </div>
            <div className="space-y-2 text-ink-secondary">
              <p>Ejecutivo Asignado: <strong className="text-ink">Carlos Mendoza Ríos</strong></p>
              <p>Guardia Portuaria Callao: <strong className="font-mono text-ink">+51 1 429-8840</strong></p>
              <p>Correo Operaciones: <strong className="font-mono text-accent-ink">operaciones.callao@marisys.pe</strong></p>
            </div>
            <div className="p-3 rounded-lg bg-info-bg border border-info-border text-info-ink">
              Notificaciones automáticas activas por correo para avisos de arribo, descarga terminal, canal SUNAT y levante.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
