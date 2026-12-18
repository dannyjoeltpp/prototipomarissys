import React, { useState, useEffect } from 'react';
import {
  Users,
  Phone,
  Mail,
  Globe,
  Star
} from 'lucide-react';

interface ClientsViewProps {
  activeSubSection?: string;
}

export const ClientsView: React.FC<ClientsViewProps> = ({ activeSubSection }) => {
  const [subTab, setSubTab] = useState<'clientes' | 'navieras' | 'agentes' | 'proveedores'>('clientes');
  const [clientFilter, setClientFilter] = useState<'importadores' | 'exportadores' | 'consignatarios'>('importadores');

  useEffect(() => {
    if (activeSubSection === 'clientes' || activeSubSection === 'navieras' || activeSubSection === 'agentes' || activeSubSection === 'proveedores') {
      setSubTab(activeSubSection);
    }
  }, [activeSubSection]);

  const importadores = [
    { ruc: '20100055237', name: 'ALICORP S.A.A.', contact: 'Gerencia de Comercio Exterior', email: 'comex@alicorp.com.pe', phone: '(01) 315-0800', port: 'Callao', portalAccess: true },
    { ruc: '20370146994', name: 'CORPORACIÓN ACEROS AREQUIPA S.A.', contact: 'Logística de Importaciones', email: 'import@acerosarequipa.com', phone: '(01) 517-1800', port: 'Callao / Pisco', portalAccess: true },
    { ruc: '20100155967', name: 'QUÍMICA SUIZA S.A.C.', contact: 'Comercio Exterior y Aduanas', email: 'aduanas@quimicasuiza.com.pe', phone: '(01) 211-4000', port: 'Callao', portalAccess: true },
    { ruc: '20100190797', name: 'GLORIA S.A.', contact: 'Aprovisionamiento Internacional', email: 'importaciones@gloria.com.pe', phone: '(01) 470-7170', port: 'Callao / Matarani', portalAccess: true }
  ];

  const exportadores = [
    { ruc: '20340584237', name: 'CAMPOSOL S.A.', contact: 'Operaciones Logísticas de Exportación', email: 'export@camposol.com.pe', sector: 'Agroexportación (Palta, Arándano, Mango)', port: 'Callao / Paita' },
    { ruc: '20170040938', name: 'DANPER TRUJILLO S.A.C.', contact: 'Jefatura de Embarques Marítimos', email: 'logistica@danper.com', sector: 'Agroindustria congelados y conservas', port: 'Salaverry / Callao' },
    { ruc: '20453744820', name: 'SOCIEDAD MINERA CERRO VERDE S.A.A.', contact: 'Despacho de Concentrados', email: 'logistics@cerroverde.pe', sector: 'Minería (Cobre a granel)', port: 'Matarani' }
  ];

  const consignatarios = [
    { ruc: '20504819201', name: 'SUPERMERCADOS PERUANOS S.A.', contact: 'Importaciones Cadena Frío', email: 'comex@spsa.pe', port: 'Callao', status: 'Crédito 30 días' },
    { ruc: '20100070970', name: 'UNIÓN DE CERVECERÍAS PERUANAS BACKUS', contact: 'Abastecimiento Marítimo', email: 'import@backus.sabmiller.com', port: 'Callao / Paita', status: 'Crédito 45 días' }
  ];

  const navieras = [
    { code: 'MSC', name: 'Mediterranean Shipping Company S.A.', country: 'Suiza', ports: 'Callao, Paita', agencyFeeUsd: 2500, contract: 'CTR-MSC-2026', contact: 'line-ops@msc.com' },
    { code: 'MAERSK', name: 'A.P. Møller - Mærsk A/S', country: 'Dinamarca', ports: 'Callao, Paita', agencyFeeUsd: 2400, contract: 'CTR-MAE-2026', contact: 'peru.ops@maersk.com' },
    { code: 'ONE', name: 'Ocean Network Express Pte. Ltd.', country: 'Singapur / Japón', ports: 'Callao', agencyFeeUsd: 2300, contract: 'CTR-ONE-2026', contact: 'operations.pe@one-line.com' },
    { code: 'HAPAG', name: 'Hapag-Lloyd AG', country: 'Alemania', ports: 'Callao, Paita', agencyFeeUsd: 2350, contract: 'CTR-HPL-2026', contact: 'callao@hlag.com' }
  ];

  const agentesInternacionales = [
    { code: 'AGT-CL', name: 'Broom Logistics Chile S.A.', country: 'Valparaíso / San Antonio, Chile', agreement: 'Convenio Recíproco WCSA', contact: 'ops.wcsa@broom.cl', status: 'Vigente' },
    { code: 'AGT-PA', name: 'Norton Lilly Panama Inc.', country: 'Balboa / Cristóbal, Panamá', agreement: 'Agenciamiento Tránsito Canal', contact: 'panama@nortonlilly.com', status: 'Vigente' },
    { code: 'AGT-NL', name: 'Rotterdam Maritime Agencies B.V.', country: 'Róterdam, Países Bajos', agreement: 'Corresponsalía Reefer Europa', contact: 'reefer@rma-nl.eu', status: 'Vigente' },
    { code: 'AGT-CN', name: 'Sinotrans Marine Agency Shanghai', country: 'Shanghái, China', agreement: 'Consolidación Asia - Callao', contact: 'sha-ops@sinotrans.cn', status: 'Vigente' }
  ];

  const proveedores = [
    { ruc: '20501289412', name: 'Prácticos del Callao S.A.C.', service: 'Practicaje marítimo 24/7', score: 4.9, status: 'Homologado APN' },
    { ruc: '20491028491', name: 'SAAM Towage Perú S.A.', service: 'Remolcadores de puerto y escolta', score: 4.8, status: 'Homologado APN' },
    { ruc: '20381920491', name: 'Servicios de Amarraje Callao S.R.L.', service: 'Cuadrillas de amarre y desamarre', score: 4.7, status: 'Homologado APN' },
    { ruc: '20591029482', name: 'Ecológica Marítima del Perú S.A.C.', service: 'Recolección residuos MARPOL', score: 4.6, status: 'Autorizado DICAPI' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-line">
        <div>
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span>06. Clientes y Representadas</span>
            <span aria-hidden="true">·</span>
            <span>Clientes, Navieras, Agentes Internacionales y Proveedores</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-1 font-display">
            Directorio de Clientes, Navieras, Agentes y Proveedores
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-surface-alt border border-line rounded-lg self-start md:self-auto">
          {[
            { id: 'clientes', label: 'Clientes' },
            { id: 'navieras', label: `Navieras (${navieras.length})` },
            { id: 'agentes', label: `Agentes Int. (${agentesInternacionales.length})` },
            { id: 'proveedores', label: `Proveedores (${proveedores.length})` }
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

      {/* SUBTAB 1: CLIENTES (Importadores / Exportadores / Consignatarios) */}
      {subTab === 'clientes' && (
        <div className="space-y-4">
          <div className="flex items-center gap-1 p-1 bg-surface-alt border border-line rounded-lg w-fit">
            {[
              { id: 'importadores', label: `Importadores (${importadores.length})` },
              { id: 'exportadores', label: `Exportadores (${exportadores.length})` },
              { id: 'consignatarios', label: `Consignatarios (${consignatarios.length})` }
            ].map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => setClientFilter(c.id as any)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  clientFilter === c.id ? 'bg-surface text-accent-ink border border-line shadow-xs' : 'text-ink-muted hover:text-ink border border-transparent'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {clientFilter === 'importadores' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {importadores.map((imp) => (
                <div key={imp.ruc} className="p-4 rounded-xl bg-surface border border-line space-y-2.5 text-xs">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-ink text-sm font-display">{imp.name}</h3>
                      <div className="font-mono text-accent-ink text-xs">RUC: {imp.ruc}</div>
                    </div>
                    {imp.portalAccess && (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-accent-soft text-accent-ink border border-accent-border">
                        Portal Habilitado
                      </span>
                    )}
                  </div>
                  <div className="space-y-1 text-ink-secondary">
                    <div className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-ink-muted" /><span>{imp.contact}</span></div>
                    <div className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-ink-muted" /><span>{imp.email}</span></div>
                    <div className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-ink-muted" /><span>{imp.phone}</span></div>
                  </div>
                  <div className="pt-2 border-t border-line flex justify-between text-[11px] text-ink-muted">
                    <span>Puertos: <strong className="text-ink">{imp.port}</strong></span>
                    <span className="text-ok-ink font-medium">Habido SUNAT</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {clientFilter === 'exportadores' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {exportadores.map((exp) => (
                <div key={exp.ruc} className="p-4 rounded-xl bg-surface border border-line space-y-2.5 text-xs">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-ink text-sm font-display">{exp.name}</h3>
                      <div className="font-mono text-accent-ink text-xs">RUC: {exp.ruc}</div>
                    </div>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-ok-bg text-ok-ink border border-ok-border">
                      Exportador Activo
                    </span>
                  </div>
                  <div className="text-ink font-medium">{exp.sector}</div>
                  <div className="space-y-0.5 text-ink-muted">
                    <div>Contacto: {exp.contact}</div>
                    <div>Correo: {exp.email}</div>
                  </div>
                  <div className="pt-2 border-t border-line flex justify-between text-[11px] text-ink-muted">
                    <span>Embarque: <strong className="text-ink">{exp.port}</strong></span>
                    <span className="text-accent-ink font-medium">Certificado SENASA</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {clientFilter === 'consignatarios' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {consignatarios.map((con) => (
                <div key={con.ruc} className="p-4 rounded-xl bg-surface border border-line space-y-2.5 text-xs">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-ink text-sm font-display">{con.name}</h3>
                      <div className="font-mono text-accent-ink text-xs">RUC: {con.ruc}</div>
                    </div>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-info-bg text-info-ink border border-info-border">
                      {con.status}
                    </span>
                  </div>
                  <div className="text-ink-muted">{con.contact} · {con.email}</div>
                  <div className="pt-2 border-t border-line flex justify-between text-[11px] text-ink-muted">
                    <span>Puertos: <strong className="text-ink">{con.port}</strong></span>
                    <span className="text-ok-ink font-medium">Consignatario Verificado</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 2: NAVIERAS */}
      {subTab === 'navieras' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {navieras.map((nav) => (
            <div key={nav.code} className="p-4 rounded-xl bg-surface border border-line space-y-3 text-xs">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-accent-ink">{nav.code} · {nav.contract}</span>
                  <h3 className="font-bold text-ink text-sm font-display mt-0.5">{nav.name}</h3>
                </div>
                <span className="text-ink-muted font-mono text-xs">{nav.country}</span>
              </div>
              <div className="space-y-1 text-ink-secondary">
                <div className="flex justify-between">
                  <span className="text-ink-muted">Puertos con contrato:</span>
                  <span className="text-ink font-medium">{nav.ports}</span>
                </div>
                <div className="flex justify-between font-mono tabular-nums">
                  <span className="text-ink-muted font-sans">Tarifario Agency Fee:</span>
                  <span className="text-accent-ink font-bold">USD ${nav.agencyFeeUsd}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Contacto operativo:</span>
                  <span className="text-ink-secondary">{nav.contact}</span>
                </div>
              </div>
              <div className="pt-2 border-t border-line text-[11px] text-ink-muted flex justify-between">
                <span>Representación Marítima APN</span>
                <span className="text-ok-ink font-medium">Contrato Vigente</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBTAB 3: AGENTES INTERNACIONALES */}
      {subTab === 'agentes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {agentesInternacionales.map((agt) => (
            <div key={agt.code} className="p-4 rounded-xl bg-surface border border-line space-y-2.5 text-xs">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-accent-ink shrink-0" />
                  <div>
                    <h3 className="font-bold text-ink text-sm font-display">{agt.name}</h3>
                    <div className="text-ink-muted">{agt.country}</div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-ok-bg text-ok-ink border border-ok-border text-[10px] font-medium">
                  {agt.status}
                </span>
              </div>
              <div className="text-ink-secondary pt-2 border-t border-line space-y-1">
                <div>Convenio: <strong className="text-ink">{agt.agreement}</strong></div>
                <div>Contacto: <span className="font-mono text-accent-ink">{agt.contact}</span></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBTAB 4: PROVEEDORES */}
      {subTab === 'proveedores' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {proveedores.map((prov) => (
            <div key={prov.ruc} className="p-4 rounded-xl bg-surface border border-line space-y-2.5 text-xs">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-ink text-sm font-display">{prov.name}</h3>
                  <div className="font-mono text-accent-ink">RUC: {prov.ruc}</div>
                </div>
                <div className="flex items-center gap-1 font-mono font-bold text-warn-ink">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>{prov.score.toFixed(1)}</span>
                </div>
              </div>
              <div className="text-ink-secondary">{prov.service}</div>
              <div className="pt-2 border-t border-line flex justify-between text-[11px] text-ink-muted">
                <span>Evaluación de Proveedor</span>
                <span className="text-ok-ink font-medium">{prov.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
