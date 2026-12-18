import React, { useState, useEffect } from 'react';
import {
  FileText,
  Send,
  CheckCircle2,
  Clock,
  Download,
  FileCode,
  Search,
  Eye,
  Archive,
  Upload
} from 'lucide-react';
import { Manifest, CargoItem, Scale, MasterBLDetailed, Container } from '../types/maritime';
import { MasterBLViewModal } from './MasterBLViewModal';

interface DocumentationViewProps {
  manifests: Manifest[];
  cargoItems: CargoItem[];
  scales: Scale[];
  masterBLs: MasterBLDetailed[];
  containers: Container[];
  activeSubSection?: string;
  onUpdateManifest: (updated: Manifest) => void;
  onUpdateMasterBL: (updated: MasterBLDetailed) => void;
}

const ARCHIVE_DOCS = [
  { id: 'ARC-2026-081', code: 'EXP-ESC-088-DICAPI.pdf', category: 'Autorización DICAPI', scale: 'ESC-2026-CAL-088', date: '2026-11-03', size: '1.4 MB', digitalized: true },
  { id: 'ARC-2026-082', code: 'MBL-MSCUPE7829101-SIGNED.pdf', category: 'Master Bill of Lading', scale: 'ESC-2026-CAL-088', date: '2026-11-02', size: '2.8 MB', digitalized: true },
  { id: 'ARC-2026-083', code: 'SUNAT-MAN-118-2026-04192.xml', category: 'Manifiesto XML SUNAT', scale: 'ESC-2026-CAL-088', date: '2026-11-02', size: '420 KB', digitalized: true },
  { id: 'ARC-2026-084', code: 'CERT-SENASA-CL-2026-09418.pdf', category: 'Certificado Sanitario', scale: 'ESC-2026-CAL-088', date: '2026-11-04', size: '980 KB', digitalized: true }
];

export const DocumentationView: React.FC<DocumentationViewProps> = ({
  manifests,
  cargoItems,
  scales,
  masterBLs,
  containers,
  activeSubSection,
  onUpdateManifest,
  onUpdateMasterBL
}) => {
  const [subTab, setSubTab] = useState<'manifiestos' | 'master_bl' | 'house_bl' | 'certificados' | 'archivo'>('master_bl');
  const [transmittingManifestId, setTransmittingManifestId] = useState<string | null>(null);
  const [selectedMasterBL, setSelectedMasterBL] = useState<MasterBLDetailed | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [archiveFiles, setArchiveFiles] = useState(ARCHIVE_DOCS);

  useEffect(() => {
    if (
      activeSubSection === 'manifiestos' ||
      activeSubSection === 'master_bl' ||
      activeSubSection === 'house_bl' ||
      activeSubSection === 'certificados' ||
      activeSubSection === 'archivo'
    ) {
      setSubTab(activeSubSection);
    }
  }, [activeSubSection]);

  const handleTransmitSunat = (manifest: Manifest) => {
    setTransmittingManifestId(manifest.id);
    setTimeout(() => {
      const updated: Manifest = {
        ...manifest,
        status: 'aceptado',
        sunatTicket: `SUNAT-RC-${Math.floor(1000000 + Math.random() * 9000000)}`,
        sunatAcceptanceDate: new Date().toISOString()
      };
      onUpdateManifest(updated);
      setTransmittingManifestId(null);
    }, 900);
  };

  const handleRegisterScan = () => {
    const idx = archiveFiles.length + 81;
    setArchiveFiles(prev => [
      {
        id: `ARC-2026-0${idx}`,
        code: `DOC-DIGITAL-${idx}-CALLAO.pdf`,
        category: 'Digitalización de Escala',
        scale: scales[0]?.scaleNumber || 'ESC-2026-CAL-088',
        date: new Date().toISOString().slice(0, 10),
        size: '1.1 MB',
        digitalized: true
      },
      ...prev
    ]);
  };

  const filteredMasterBLs = masterBLs.filter(m => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        m.masterBLNumber.toLowerCase().includes(q) ||
        m.consignee.name.toLowerCase().includes(q) ||
        m.consignee.ruc.includes(q) ||
        m.vesselName.toLowerCase().includes(q) ||
        m.voyageNumber.toLowerCase().includes(q) ||
        m.shippingLine.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-line">
        <div>
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span>04. Documentación</span>
            <span aria-hidden="true">·</span>
            <span>Manifiestos, Bill of Lading, Certificados y Archivo Documental</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-1 font-display">
            Manifiestos, Conocimientos BL, Certificados y Archivo
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-surface-alt border border-line rounded-lg self-start md:self-auto">
          {[
            { id: 'manifiestos', label: `Manifiestos (${manifests.length})` },
            { id: 'master_bl', label: `Master BL (${masterBLs.length})` },
            { id: 'house_bl', label: 'House BL' },
            { id: 'certificados', label: 'Certificados' },
            { id: 'archivo', label: 'Archivo Documental' }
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
      </div>

      {/* SUBTAB: MASTER BL */}
      {subTab === 'master_bl' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-surface border border-line text-xs text-ink-secondary flex items-start gap-3">
            <FileText className="w-4 h-4 text-accent-ink shrink-0 mt-0.5" />
            <div>
              <strong className="text-ink font-semibold">Bill of Lading — Master BL (Vista Detallada)</strong>
              <p className="text-ink-muted leading-relaxed text-[11px] mt-0.5">
                Revisa escala, viaje, puertos de origen, descarga y destino final, embarcador, consignatario, notificador, marcas, totales, fletes desglosados y contenedores con precintos.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                placeholder="Buscar por Master BL, naviera, consignatario RUC o nave..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-surface border border-line rounded-lg text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent"
              />
            </div>
            <div className="text-xs text-ink-muted">
              Mostrando <strong className="text-ink font-mono">{filteredMasterBLs.length}</strong> Master BLs
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredMasterBLs.map((mbl) => (
              <div key={mbl.id} className="p-4 sm:p-5 rounded-xl bg-surface border border-line hover:border-line-strong transition-colors space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono font-extrabold text-base text-accent-ink tracking-wider">{mbl.masterBLNumber}</span>
                      <span className="text-xs text-ink-muted font-mono">Master BL</span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                          mbl.status === 'emitido'
                            ? 'bg-ok-bg text-ok-ink border-ok-border'
                            : mbl.status === 'enmendado'
                            ? 'bg-info-bg text-info-ink border-info-border'
                            : 'bg-err-bg text-err-ink border-err-border'
                        }`}
                      >
                        {mbl.status}
                      </span>
                    </div>
                    <div className="text-xs text-ink-secondary mt-1">
                      Naviera: <strong className="text-ink">{mbl.shippingLine}</strong> · Buque: <span className="font-semibold text-ink">{mbl.vesselName}</span> (Viaje: {mbl.voyageNumber} · {mbl.scaleNumber})
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedMasterBL(mbl)}
                    className="px-3.5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto transition-colors whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Ver Master BL Detallado</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-line">
                  <div>
                    <span className="text-[11px] text-ink-muted block">Embarcador / Shipper</span>
                    <div className="font-semibold text-ink truncate mt-0.5">{mbl.shipper.name}</div>
                    <div className="text-[11px] text-ink-muted truncate">{mbl.shipper.country}</div>
                  </div>
                  <div>
                    <span className="text-[11px] text-ink-muted block">Consignatario / Consignee</span>
                    <div className="font-semibold text-ink truncate mt-0.5">{mbl.consignee.name}</div>
                    <div className="text-[11px] text-accent-ink font-mono">RUC: {mbl.consignee.ruc}</div>
                  </div>
                  <div>
                    <span className="text-[11px] text-ink-muted block">Ruta Marítima</span>
                    <div className="text-ink truncate mt-0.5">
                      {mbl.originPort} → <strong className="text-accent-ink">{mbl.dischargePort}</strong>
                    </div>
                    <div className="text-[11px] text-ink-muted">Destino final: {mbl.finalDestinationPort}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-inset border border-line p-2.5 rounded-lg">
                  <div>
                    <span className="text-[11px] text-ink-muted block">Bultos Declarados</span>
                    <span className="font-mono font-bold text-ink">{mbl.totalPackages} {mbl.packageType}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-ink-muted block">Peso Bruto & Volumen</span>
                    <span className="font-mono font-bold text-ink tabular-nums">
                      {(mbl.totalGrossWeightKg / 1000).toFixed(2)} TM · {mbl.totalVolumeCbm} CBM
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-ink-muted block">Contenedores</span>
                    <span className="font-mono font-bold text-accent-ink">{mbl.containers.length} equipos</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-ink-muted block">Fletes ({mbl.freightCharges.length} ítems)</span>
                    <span className="font-mono font-bold text-ok-ink">{mbl.freightPaymentTerm}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB: MANIFIESTOS */}
      {subTab === 'manifiestos' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-surface border border-line text-xs text-ink-secondary flex items-start gap-3">
            <FileCode className="w-4 h-4 text-accent-ink shrink-0 mt-0.5" />
            <div>
              <strong className="text-ink block font-semibold mb-0.5">Transmisión Telemática de Manifiesto de Carga ante SUNAT</strong>
              Procedimiento aduanero DESPA-PG.09: creación, consulta y envío telemático a autoridades portuarias y aduaneras.
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {manifests.map((m) => (
              <div key={m.id} className="p-4 rounded-xl bg-surface border border-line space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-base text-ink font-mono">{m.manifestNumber}</span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-accent-soft text-accent-ink border border-accent-border">
                        Manifiesto de {m.type}
                      </span>
                      <span className="text-xs text-ink-muted font-mono">Viaje: {m.voyageNumber}</span>
                    </div>
                    <div className="text-xs text-ink-muted mt-1">
                      Buque: <strong className="text-ink">{m.vesselName}</strong> · Aduana Marítima Callao (118)
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    {m.status === 'borrador' && (
                      <button
                        type="button"
                        disabled={transmittingManifestId === m.id}
                        onClick={() => handleTransmitSunat(m)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition-colors disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{transmittingManifestId === m.id ? 'Transmitiendo...' : 'Transmitir a SUNAT'}</span>
                      </button>
                    )}
                    {m.status === 'transmitido' && (
                      <span className="px-2.5 py-1 rounded-md bg-warn-bg border border-warn-border text-warn-ink text-xs font-medium flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> En Evaluación SUNAT
                      </span>
                    )}
                    {m.status === 'aceptado' && (
                      <span className="px-2.5 py-1 rounded-md bg-ok-bg border border-ok-border text-ok-ink text-xs font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Aceptado por SUNAT
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2 border-t border-line">
                  <div>
                    <span className="text-[11px] text-ink-muted block">Total BLs</span>
                    <span className="font-mono font-medium text-ink tabular-nums">{m.totalBLs} BLs</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-ink-muted block">Total Contenedores</span>
                    <span className="font-mono font-medium text-ink tabular-nums">{m.totalContainers} equipos</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-ink-muted block">Peso Bruto Total</span>
                    <span className="font-mono font-medium text-ink tabular-nums">{(m.totalWeightKg / 1000).toLocaleString()} TM</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-ink-muted block">Constancia / Ticket SUNAT</span>
                    <span className="font-mono font-medium text-accent-ink">{m.sunatTicket || 'En preparación'}</span>
                  </div>
                </div>

                {m.observationDetails && (
                  <div className="p-2.5 rounded-lg bg-warn-bg border border-warn-border text-xs text-warn-ink">
                    <strong>Observación:</strong> {m.observationDetails}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB: HOUSE BL */}
      {subTab === 'house_bl' && (
        <div className="divide-y divide-line rounded-xl bg-surface border border-line overflow-hidden">
          {cargoItems.map((c) => (
            <div key={c.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-ink text-sm">{c.blNumber}</span>
                  <span className="text-[11px] text-accent-ink font-mono">House BL</span>
                  <span className="text-ink-muted">· {c.type === 'importacion' ? 'Descarga Callao' : 'Embarque Callao'}</span>
                </div>
                <div className="text-ink font-medium mt-1">{c.consigneeOrShipper}</div>
                <div className="text-[11px] text-ink-muted">{c.goodsDescription}</div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-[11px] text-ink-muted font-mono tabular-nums">{c.packagesCount} bultos · {c.grossWeightKg.toLocaleString()} kg</div>
                  <div className="text-[11px] font-medium mt-0.5">
                    {c.commercialReleaseStatus === 'liberado' ? (
                      <span className="text-ok-ink">Liberado ({c.commercialReleaseType})</span>
                    ) : (
                      <span className="text-warn-ink">Flete / Documento Retenido</span>
                    )}
                  </div>
                </div>
                <button type="button" className="p-2 rounded-lg bg-surface-alt hover:bg-hover border border-line text-ink-secondary" title="Descargar copia PDF">
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBTAB: CERTIFICADOS */}
      {subTab === 'certificados' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              entity: 'SENASA · Certificado Sanitario',
              title: 'Certificado Fitosanitario de Exportación',
              code: 'SENASA-CL-2026-09418',
              status: 'Vigente',
              ok: true,
              desc: 'Ampara 108,000 kg de Palta Hass fresca de CAMPOSOL S.A. con destino Róterdam.',
              expiry: '28 Nov 2026',
              bl: 'MSCUPE7829201'
            },
            {
              entity: 'DIGESA · Certificado Sanitario',
              title: 'Autorización Sanitaria de Insumos',
              code: 'DIGESA-AUT-2026-8819',
              status: 'Inspección requerida',
              ok: false,
              desc: 'Sujeto a toma de muestras en depósito temporal para QUÍMICA SUIZA S.A.C. (Canal Rojo).',
              expiry: '15 Dic 2026',
              bl: 'MAEU481029481'
            },
            {
              entity: 'CCL · Certificado de Origen',
              title: 'Certificado de Origen TLC Unión Europea',
              code: 'CO-PE-EU-2026-44102',
              status: 'Emitido',
              ok: true,
              desc: 'Acredita origen preferencial peruano para exportación agroindustrial de DANPER TRUJILLO S.A.C.',
              expiry: '30 Dic 2026',
              bl: 'MSCUPE7829205'
            }
          ].map(cert => (
            <div key={cert.code} className="p-4 rounded-xl bg-surface border border-line space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-medium text-ink-muted">{cert.entity}</div>
                  <h3 className="font-bold text-ink text-sm mt-1">{cert.title}</h3>
                  <div className="text-xs font-mono text-accent-ink mt-0.5">{cert.code}</div>
                </div>
                <span className={`text-xs font-semibold shrink-0 ${cert.ok ? 'text-ok-ink' : 'text-warn-ink'}`}>
                  {cert.status}
                </span>
              </div>
              <p className="text-xs text-ink-secondary leading-relaxed">{cert.desc}</p>
              <div className="text-[11px] text-ink-muted pt-2 border-t border-line flex justify-between">
                <span>Vence: {cert.expiry}</span>
                <span className="text-accent-ink font-mono">BL: {cert.bl}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBTAB: ARCHIVO DOCUMENTAL (Nuevo según menu_844c3f0e.md) */}
      {subTab === 'archivo' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-surface border border-line text-xs">
            <div className="flex items-start gap-2.5">
              <Archive className="w-4 h-4 text-accent-ink shrink-0 mt-0.5" />
              <div>
                <strong className="text-ink block font-semibold">Archivo Documental y Digitalización Histórica</strong>
                <span className="text-ink-muted">Repositorio central de expedientes digitalizados por escala, manifiesto y conocimiento de embarque.</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRegisterScan}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Digitalizar Documento</span>
            </button>
          </div>

          <div className="rounded-xl bg-surface border border-line divide-y divide-line">
            {archiveFiles.map(doc => (
              <div key={doc.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-ink">{doc.code}</span>
                    <span className="text-ink-muted">· {doc.category}</span>
                  </div>
                  <div className="text-[11px] text-ink-muted mt-0.5">
                    Escala: <span className="font-mono text-accent-ink">{doc.scale}</span> · Digitalizado: {doc.date} · {doc.size}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-ok-ink font-medium">Indexado</span>
                  <button type="button" className="p-2 rounded-lg bg-surface-alt hover:bg-hover border border-line text-ink-secondary" title="Descargar expediente">
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <MasterBLViewModal
        masterBL={selectedMasterBL}
        scales={scales}
        containers={containers}
        onClose={() => setSelectedMasterBL(null)}
        onUpdateMasterBL={(updated) => {
          onUpdateMasterBL(updated);
          setSelectedMasterBL(updated);
        }}
      />
    </div>
  );
};
