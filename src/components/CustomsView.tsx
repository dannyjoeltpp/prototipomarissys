import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Search,
  ShieldCheck
} from 'lucide-react';
import { DamRecord, AduanaChannel } from '../types/maritime';

interface CustomsViewProps {
  damRecords: DamRecord[];
  activeSubSection?: string;
  onUpdateDamRecord: (updated: DamRecord) => void;
}

export const CustomsView: React.FC<CustomsViewProps> = ({
  damRecords,
  activeSubSection,
  onUpdateDamRecord
}) => {
  const [subTab, setSubTab] = useState<'dam' | 'despachos_aduaneros' | 'fiscalizaciones'>('dam');
  const [filterChannel, setFilterChannel] = useState<'all' | AduanaChannel>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (activeSubSection === 'dam' || activeSubSection === 'despachos_aduaneros' || activeSubSection === 'fiscalizaciones') {
      setSubTab(activeSubSection);
    }
  }, [activeSubSection]);

  const filteredDams = damRecords.filter(d => {
    if (filterChannel !== 'all' && d.channel !== filterChannel) return false;
    if (subTab === 'despachos_aduaneros' && d.levante) return false;
    if (subTab === 'fiscalizaciones' && !d.sanitaryEntity && d.channel === 'verde') return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        d.damNumber.toLowerCase().includes(q) ||
        d.consigneeName.toLowerCase().includes(q) ||
        d.consigneeRuc.includes(q) ||
        d.blNumber.toLowerCase().includes(q) ||
        d.customsBrokerAgency.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleGrantLevante = (dam: DamRecord) => {
    const updated: DamRecord = {
      ...dam,
      levante: true,
      levanteDate: new Date().toISOString(),
      status: 'Con Levante'
    };
    onUpdateDamRecord(updated);
  };

  const handleChangeChannel = (dam: DamRecord, newChannel: AduanaChannel) => {
    const updated: DamRecord = {
      ...dam,
      channel: newChannel,
      status: newChannel === 'verde' ? 'Con Levante' : newChannel === 'naranja' ? 'En Aforo' : 'En Reconocimiento Físico',
      levante: newChannel === 'verde' ? true : dam.levante
    };
    onUpdateDamRecord(updated);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-line">
        <div>
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span>08. Aduanas</span>
            <span aria-hidden="true">·</span>
            <span>DAM, Despachos Aduaneros y Fiscalizaciones (SUNAT / SENASA / DIGESA)</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-1 font-display">
            Declaración Aduanera de Mercancías (DAM) y Fiscalizaciones
          </h1>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-surface-alt border border-line rounded-lg self-start md:self-auto">
          {[
            { id: 'dam', label: 'DAM' },
            { id: 'despachos_aduaneros', label: 'Despachos Aduaneros' },
            { id: 'fiscalizaciones', label: 'Fiscalizaciones' }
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

      {/* Channel Filter + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            placeholder="Buscar por N° DAM, RUC, cliente, BL o agencia de aduana..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-surface border border-line rounded-lg text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-surface-alt border border-line rounded-lg self-start sm:self-auto">
          {[
            { id: 'all', label: `Todos (${damRecords.length})` },
            { id: 'verde', label: `Verde (${damRecords.filter(d => d.channel === 'verde').length})` },
            { id: 'naranja', label: `Naranja (${damRecords.filter(d => d.channel === 'naranja').length})` },
            { id: 'rojo', label: `Rojo (${damRecords.filter(d => d.channel === 'rojo').length})` }
          ].map(ch => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setFilterChannel(ch.id as any)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filterChannel === ch.id ? 'bg-surface text-accent-ink border border-line shadow-xs' : 'text-ink-muted hover:text-ink border border-transparent'
              }`}
            >
              {ch.label}
            </button>
          ))}
        </div>
      </div>

      {/* Fiscalizaciones Entity Summary when active */}
      {subTab === 'fiscalizaciones' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          {[
            { entity: 'SUNAT Aduanas', detail: 'Aforos documentarios y reconocimientos físicos', active: damRecords.filter(d => d.channel !== 'verde').length },
            { entity: 'SENASA', detail: 'Inspecciones fitosanitarias agroexportación', active: damRecords.filter(d => d.sanitaryEntity === 'SENASA').length },
            { entity: 'DIGESA / Otras', detail: 'Autorizaciones sanitarias e insumos químicos', active: damRecords.filter(d => d.sanitaryEntity === 'DIGESA').length }
          ].map(ent => (
            <div key={ent.entity} className="p-4 rounded-xl bg-surface border border-line space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-ink flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-accent-ink" /> {ent.entity}</span>
                <span className="font-mono font-bold text-accent-ink">{ent.active}</span>
              </div>
              <div className="text-ink-muted">{ent.detail}</div>
            </div>
          ))}
        </div>
      )}

      {/* DAM Records */}
      <div className="grid grid-cols-1 gap-4">
        {filteredDams.length === 0 ? (
          <div className="p-8 rounded-xl bg-surface border border-line text-center text-xs text-ink-muted">
            No se encontraron declaraciones aduaneras para el filtro actual.
          </div>
        ) : (
          filteredDams.map((dam) => {
            const isGreen = dam.channel === 'verde';
            const isOrange = dam.channel === 'naranja';

            return (
              <div key={dam.id} className="p-4 rounded-xl bg-surface border border-line hover:border-line-strong transition-colors space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-base text-ink">{dam.damNumber}</span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                          isGreen
                            ? 'bg-ok-bg text-ok-ink border-ok-border'
                            : isOrange
                            ? 'bg-warn-bg text-warn-ink border-warn-border'
                            : 'bg-err-bg text-err-ink border-err-border'
                        }`}
                      >
                        Canal {dam.channel}
                      </span>
                      <span className="text-xs text-ink-muted">{dam.regime}</span>
                    </div>
                    <div className="text-xs text-ink-secondary mt-1">
                      Consignatario: <strong className="text-ink">{dam.consigneeName}</strong> (RUC: {dam.consigneeRuc})
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    {!dam.levante ? (
                      <button
                        type="button"
                        onClick={() => handleGrantLevante(dam)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Registrar Levante SUNAT</span>
                      </button>
                    ) : (
                      <span className="px-3 py-1.5 rounded-lg bg-ok-bg border border-ok-border text-ok-ink text-xs font-semibold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Con Levante ({new Date(dam.levanteDate || '').toLocaleDateString('es-PE')})</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2 border-t border-line">
                  <div>
                    <span className="text-[11px] text-ink-muted block">Agencia de Aduana</span>
                    <span className="font-medium text-ink truncate block">{dam.customsBrokerAgency}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-ink-muted block">Conocimiento (BL)</span>
                    <span className="font-mono font-medium text-accent-ink">{dam.blNumber}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-ink-muted block">Fecha Numeración</span>
                    <span className="font-mono text-ink tabular-nums">{new Date(dam.numberedDate).toLocaleDateString('es-PE')}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-ink-muted block">Intendencia</span>
                    <span className="text-ink">{dam.customsOffice}</span>
                  </div>
                </div>

                {dam.sanitaryEntity && (
                  <div className="p-2.5 rounded-lg bg-inset border border-line text-xs flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-info-bg text-info-ink border border-info-border font-mono">
                        {dam.sanitaryEntity}
                      </span>
                      <span className="text-ink-secondary">Certificado: <strong className="font-mono text-accent-ink">{dam.sanitaryCertNumber}</strong></span>
                    </div>
                    <span className={`text-[11px] font-medium ${dam.sanitaryStatus === 'Conforme' ? 'text-ok-ink' : 'text-warn-ink'}`}>
                      {dam.sanitaryStatus}
                    </span>
                  </div>
                )}

                <div className="pt-2 border-t border-line flex items-center justify-between text-[11px] text-ink-muted">
                  <span>Simular cambio de canal SUNAT:</span>
                  <div className="flex items-center gap-1.5">
                    {(['verde', 'naranja', 'rojo'] as AduanaChannel[]).map(ch => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => handleChangeChannel(dam, ch)}
                        className="px-2 py-0.5 rounded bg-surface-alt hover:bg-hover border border-line text-ink-secondary font-medium capitalize"
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
