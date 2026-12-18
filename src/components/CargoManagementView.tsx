import React, { useState, useEffect } from 'react';
import {
  Thermometer,
  Flame,
  Truck,
  Search,
  CheckCircle2,
  Clock,
  FileCheck,
  Snowflake
} from 'lucide-react';
import { CargoItem, Container, Scale } from '../types/maritime';

interface CargoManagementViewProps {
  cargoItems: CargoItem[];
  containers: Container[];
  scales: Scale[];
  activeSubSection?: string;
  onUpdateCargoItem: (updated: CargoItem) => void;
  onUpdateContainer: (updated: Container) => void;
}

export const CargoManagementView: React.FC<CargoManagementViewProps> = ({
  cargoItems,
  containers,
  activeSubSection,
  onUpdateCargoItem
}) => {
  const [activeCategory, setActiveCategory] = useState<'importaciones' | 'exportaciones' | 'contenedores' | 'especial'>('importaciones');
  const [searchQuery, setSearchQuery] = useState('');
  const [releasingCargo, setReleasingCargo] = useState<CargoItem | null>(null);
  const [releaseType, setReleaseType] = useState<'Original BL' | 'Telex Release' | 'Sea Waybill'>('Telex Release');

  useEffect(() => {
    if (activeSubSection === 'importaciones' || activeSubSection === 'exportaciones' || activeSubSection === 'contenedores' || activeSubSection === 'especial') {
      setActiveCategory(activeSubSection);
    }
  }, [activeSubSection]);

  const filteredCargo = cargoItems.filter(item => {
    if (activeCategory === 'importaciones' && item.type !== 'importacion') return false;
    if (activeCategory === 'exportaciones' && item.type !== 'exportacion') return false;
    if (activeCategory === 'especial' && !item.isReefer && !item.isDangerous && !item.isOversized) return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        item.blNumber.toLowerCase().includes(q) ||
        item.consigneeOrShipper.toLowerCase().includes(q) ||
        item.consigneeRuc.includes(q) ||
        item.goodsDescription.toLowerCase().includes(q) ||
        (item.containerNumbers && item.containerNumbers.some(c => c.toLowerCase().includes(q)))
      );
    }
    return true;
  });

  const filteredContainers = containers.filter(c => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        c.number.toLowerCase().includes(q) ||
        c.blNumber.toLowerCase().includes(q) ||
        c.sealNumber.toLowerCase().includes(q) ||
        c.currentLocation.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleConfirmRelease = () => {
    if (!releasingCargo) return;
    const updated: CargoItem = {
      ...releasingCargo,
      commercialReleaseStatus: 'liberado',
      commercialReleaseType: releaseType,
      commercialReleaseDate: new Date().toISOString()
    };
    onUpdateCargoItem(updated);
    setReleasingCargo(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-line">
        <div>
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span>03. Gestión de Carga</span>
            <span aria-hidden="true">·</span>
            <span>Importaciones, Exportaciones, Contenedores y Carga Especial</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-1 font-display">
            Control de Mercancías, Contenedores y Cargas Especiales
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-surface-alt border border-line rounded-lg self-start md:self-auto">
          {[
            { id: 'importaciones', label: 'Importaciones' },
            { id: 'exportaciones', label: 'Exportaciones' },
            { id: 'contenedores', label: 'Contenedores' },
            { id: 'especial', label: 'Carga Especial' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCategory(tab.id as any)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeCategory === tab.id ? 'bg-accent text-white shadow-xs' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            placeholder="Buscar por BL, RUC, cliente, contenedor o mercancía..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-surface border border-line rounded-lg text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent"
          />
        </div>

        <div className="text-xs text-ink-muted">
          Mostrando <strong className="text-ink font-mono tabular-nums">{activeCategory === 'contenedores' ? filteredContainers.length : filteredCargo.length}</strong> registros
        </div>
      </div>

      {/* Cargo List or Container Tracking */}
      {activeCategory !== 'contenedores' ? (
        <div className="grid grid-cols-1 gap-4">
          {filteredCargo.map((item) => {
            const isReleasedCommercial = item.commercialReleaseStatus === 'liberado';
            const hasLevante = item.damLevante;
            const canExitTerminal = isReleasedCommercial && hasLevante;

            return (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-surface border border-line hover:border-line-strong transition-colors space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-ink text-base font-display">{item.consigneeOrShipper}</span>
                      <span className="text-xs font-mono text-accent-ink">RUC {item.consigneeRuc}</span>
                      <span
                        className={`text-[10px] uppercase font-mono px-1.5 py-0.5 rounded border ${
                          item.type === 'importacion'
                            ? 'bg-info-bg border-info-border text-info-ink'
                            : 'bg-ok-bg border-ok-border text-ok-ink'
                        }`}
                      >
                        {item.type}
                      </span>
                    </div>
                    <div className="text-xs text-ink-secondary mt-1">{item.goodsDescription}</div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    {item.type === 'importacion' && !isReleasedCommercial && (
                      <button
                        type="button"
                        onClick={() => setReleasingCargo(item)}
                        className="px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition-colors"
                      >
                        Liberar BL Comercial
                      </button>
                    )}
                    {isReleasedCommercial && (
                      <span className="px-2.5 py-1 rounded-md bg-ok-bg border border-ok-border text-ok-ink text-xs font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {item.commercialReleaseType || 'Liberado'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2 border-t border-line">
                  <div>
                    <span className="text-[11px] text-ink-muted block">Conocimiento / BL</span>
                    <span className="font-mono font-medium text-ink">{item.blNumber}</span>
                  </div>

                  <div>
                    <span className="text-[11px] text-ink-muted block">Bultos / Peso Bruto</span>
                    <span className="font-mono text-ink tabular-nums">
                      {item.packagesCount.toLocaleString()} bultos · {item.grossWeightKg.toLocaleString()} kg
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] text-ink-muted block">DAM Aduanera SUNAT</span>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="font-mono text-ink">{item.damNumber || 'Pendiente'}</span>
                      {item.damChannel && (
                        <span
                          className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${
                            item.damChannel === 'verde'
                              ? 'bg-ok-bg text-ok-ink border-ok-border'
                              : item.damChannel === 'naranja'
                              ? 'bg-warn-bg text-warn-ink border-warn-border'
                              : 'bg-err-bg text-err-ink border-err-border'
                          }`}
                        >
                          {item.damChannel}
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] text-ink-muted block">Salida Terminal (Gate Out)</span>
                    <div className="mt-0.5">
                      {canExitTerminal ? (
                        <span className="text-ok-ink font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Habilitado con Levante
                        </span>
                      ) : (
                        <span className="text-warn-ink font-medium flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Bloqueado (Falta levante o BL)
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {(item.isReefer || item.isDangerous || item.isOversized) && (
                  <div className="pt-2 border-t border-line flex flex-wrap items-center gap-2 text-xs">
                    {item.isReefer && (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-accent-soft border border-accent-border text-accent-ink text-[11px] font-mono">
                        <Snowflake className="w-3 h-3" />
                        Reefer: {item.reeferTempC}°C (Cadena Frío SENASA)
                      </span>
                    )}
                    {item.isDangerous && (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-err-bg border border-err-border text-err-ink text-[11px] font-mono">
                        <Flame className="w-3 h-3" />
                        IMO Peligrosa: {item.imoClass} · {item.unNumber}
                      </span>
                    )}
                    {item.isOversized && (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-warn-bg border border-warn-border text-warn-ink text-[11px] font-mono">
                        <Truck className="w-3 h-3" />
                        Sobredimensionada · Permiso {item.mtcPermitNumber}
                      </span>
                    )}
                  </div>
                )}

                {item.containerNumbers && item.containerNumbers.length > 0 && (
                  <div className="text-[11px] text-ink-muted flex flex-wrap items-center gap-1.5">
                    <span>Contenedores asociados:</span>
                    {item.containerNumbers.map(cn => (
                      <span key={cn} className="font-mono px-1.5 py-0.5 bg-surface-alt border border-line text-ink rounded">
                        {cn}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredContainers.map((c) => (
            <div key={c.number} className="p-4 rounded-xl bg-surface border border-line space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-ink text-base font-mono">{c.number}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-accent-soft text-accent-ink border border-accent-border font-mono">
                      {c.type}
                    </span>
                    <span className="text-xs text-ink-muted">{c.condition}</span>
                  </div>
                  <div className="text-xs text-ink-muted mt-0.5">
                    BL: <span className="font-mono text-ink-secondary">{c.blNumber}</span> · Precinto: <span className="font-mono text-ink-secondary">{c.sealNumber}</span>
                  </div>
                </div>

                <span className="text-xs font-semibold px-2 py-1 rounded bg-surface-alt text-accent-ink border border-line">
                  {c.currentLocation}
                </span>
              </div>

              {c.type === '40RF' && (
                <div className="p-2.5 rounded-lg bg-accent-soft border border-accent-border text-xs flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-accent-ink">
                    <Thermometer className="w-4 h-4" />
                    <span>Temperatura Actual: <strong className="font-mono">{c.temperatureC}°C</strong></span>
                  </div>
                  <div className="text-ink-secondary">
                    Set Point: <span className="font-mono text-ink">{c.setPointC}°C</span> · {c.powerStatus}
                  </div>
                </div>
              )}

              <div className="space-y-2 pt-2 border-t border-line text-xs">
                <div className="text-[11px] font-semibold text-ink-muted">Trazabilidad de Movimientos</div>
                {c.movementHistory.map((m, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs">
                    <span className="font-mono text-[10px] text-accent-ink mt-0.5 shrink-0">{idx + 1}.</span>
                    <div>
                      <div className="font-medium text-ink">{m.action}</div>
                      <div className="text-[11px] text-ink-muted">
                        {m.location} · {m.operator} · <span className="font-mono">{new Date(m.time).toLocaleString('es-PE')}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL: LIBERACIÓN COMERCIAL DE BL */}
      {releasingCargo && (
        <div className="fixed inset-0 z-50 bg-backdrop backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface border border-line rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-accent-ink font-bold font-display text-base">
              <FileCheck className="w-5 h-5" />
              <span>Liberación Comercial de Mercancía / BL</span>
            </div>

            <p className="text-xs text-ink-secondary">
              Registra la liberación comercial del conocimiento <strong className="text-ink">{releasingCargo.blNumber}</strong> a nombre de <strong className="text-ink">{releasingCargo.consigneeOrShipper}</strong>.
            </p>

            <div className="p-3 rounded-lg bg-inset border border-line text-xs space-y-1">
              <div className="text-ink-muted font-medium">Regla de Comercio Exterior Peruano:</div>
              <p className="text-ink-secondary text-[11px]">
                La liberación comercial autoriza la entrega frente a la nave y al terminal. Para el retiro físico (gate out) se requiere además el levante aduanero SUNAT.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-ink-muted block mb-1">Modalidad de Liberación</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Telex Release', 'Original BL', 'Sea Waybill'] as const).map(mod => (
                    <button
                      key={mod}
                      type="button"
                      onClick={() => setReleaseType(mod)}
                      className={`py-2 text-center rounded-lg border font-medium ${
                        releaseType === mod ? 'bg-accent-soft border-accent-border text-accent-ink' : 'bg-inset border-line text-ink-muted'
                      }`}
                    >
                      {mod}
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-ok-ink text-xs font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Flete prepaid / acreditado ante la línea naviera</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setReleasingCargo(null)}
                className="px-3 py-1.5 rounded-lg text-ink-muted hover:text-ink text-xs"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmRelease}
                className="px-4 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold"
              >
                Confirmar Liberación
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
