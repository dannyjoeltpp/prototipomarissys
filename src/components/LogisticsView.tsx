import React, { useState, useEffect } from 'react';
import {
  MapPin,
  CheckCircle2,
  Truck,
  PackageCheck
} from 'lucide-react';

interface TransportTrip {
  id: string;
  greNumber: string;
  plateNumber: string;
  driverName: string;
  driverDni: string;
  carrierName: string;
  origin: string;
  destination: string;
  cargoDescription: string;
  containerNumber: string;
  departureTime: string;
  status: 'en_ruta' | 'entregado' | 'programado';
  lastGpsUpdate: string;
  currentRoad: string;
}

interface LogisticsViewProps {
  activeSubSection?: string;
}

export const LogisticsView: React.FC<LogisticsViewProps> = ({ activeSubSection }) => {
  const [subTab, setSubTab] = useState<'transporte' | 'despachos' | 'almacenes'>('transporte');
  const [trips, setTrips] = useState<TransportTrip[]>([
    {
      id: 'viaje-01',
      greNumber: 'GRE T001-000491',
      plateNumber: 'D3E-892',
      driverName: 'José Quispe Huamán',
      driverDni: '44819201',
      carrierName: 'Transportes Marítimos del Pacífico S.A.C.',
      origin: 'DP World Callao (Puerta 2)',
      destination: 'Planta ALICORP Frecuencia (Callao)',
      cargoDescription: 'Aceite de soya refinado flexitanque (24 TM)',
      containerNumber: 'MSCU8921045',
      departureTime: '2026-11-04T11:15:00',
      status: 'en_ruta',
      lastGpsUpdate: 'Hace 4 min',
      currentRoad: 'Av. Néstor Gambetta Km 6.5 (42 km/h)'
    },
    {
      id: 'viaje-02',
      greNumber: 'GRE T001-000492',
      plateNumber: 'B8K-710',
      driverName: 'Marcos Fernández Vega',
      driverDni: '41920412',
      carrierName: 'Logística Terrestre del Sur S.R.L.',
      origin: 'APM Terminals Callao',
      destination: 'Almacén Central Aceros Arequipa (Pisco)',
      cargoDescription: 'Bobina de acero laminado (Permiso MTC)',
      containerNumber: 'MSCU4829102',
      departureTime: '2026-11-04T09:30:00',
      status: 'en_ruta',
      lastGpsUpdate: 'Hace 8 min',
      currentRoad: 'Panamericana Sur Km 142 (Cañete)'
    },
    {
      id: 'viaje-03',
      greNumber: 'GRE T001-000488',
      plateNumber: 'A1M-902',
      driverName: 'Carlos Ramírez Soto',
      driverDni: '40192841',
      carrierName: 'Transportes Transpesa S.A.',
      origin: 'Planta CAMPOSOL Chao (La Libertad)',
      destination: 'DP World Callao Patio Reefer',
      cargoDescription: 'Palta Hass exportación (40RF conectado)',
      containerNumber: 'MSCU9901482',
      departureTime: '2026-11-03T18:00:00',
      status: 'entregado',
      lastGpsUpdate: '2026-11-03 23:05',
      currentRoad: 'Entregado en balanza portuaria'
    }
  ]);

  useEffect(() => {
    if (activeSubSection === 'transporte' || activeSubSection === 'despachos' || activeSubSection === 'almacenes') {
      setSubTab(activeSubSection);
    }
  }, [activeSubSection]);

  const handleConfirmDelivery = (tripId: string) => {
    setTrips(prev =>
      prev.map(t =>
        t.id === tripId
          ? { ...t, status: 'entregado', currentRoad: 'Recepción confirmada por consignatario', lastGpsUpdate: 'Ahora' }
          : t
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-line">
        <div>
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span>07. Logística y Transporte</span>
            <span aria-hidden="true">·</span>
            <span>Transporte Terrestre, Despachos y Almacenes (MTC / GRE SUNAT)</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-1 font-display">
            Transporte Terrestre, Despachos y Control de Almacenes
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-surface-alt border border-line rounded-lg self-start md:self-auto">
          {[
            { id: 'transporte', label: 'Transporte Terrestre' },
            { id: 'despachos', label: 'Despachos y Entregas' },
            { id: 'almacenes', label: 'Almacenes' }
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

      {/* SUBTAB 1: TRANSPORTE TERRESTRE (Viajes + Vehículos + GPS) */}
      {subTab === 'transporte' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            {trips.map((trip) => (
              <div key={trip.id} className="p-4 rounded-xl bg-surface border border-line space-y-3 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold font-mono text-ink text-base">{trip.greNumber}</span>
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-surface-alt border border-line text-accent-ink">
                        Placa: {trip.plateNumber}
                      </span>
                      <span className="text-ink-muted font-mono">Contenedor: {trip.containerNumber}</span>
                    </div>
                    <div className="text-ink-secondary mt-1">
                      Conductor: <strong className="text-ink">{trip.driverName}</strong> (DNI: {trip.driverDni}) · {trip.carrierName}
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold border self-start sm:self-auto ${
                      trip.status === 'en_ruta'
                        ? 'bg-accent-soft text-accent-ink border-accent-border'
                        : 'bg-ok-bg text-ok-ink border-ok-border'
                    }`}
                  >
                    {trip.status === 'en_ruta' ? 'En Ruta GPS' : 'Entregado Conforme'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-lg bg-inset border border-line">
                  <div>
                    <span className="text-[11px] text-ink-muted block">Origen y Destino</span>
                    <div className="font-medium text-ink mt-0.5">{trip.origin}</div>
                    <div className="text-ink-muted mt-0.5">
                      Hacia: <span className="text-accent-ink font-semibold">{trip.destination}</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[11px] text-ink-muted block">Seguimiento Satelital GPS</span>
                    <div className="font-medium text-ok-ink mt-0.5 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{trip.currentRoad}</span>
                    </div>
                    <div className="text-[11px] text-ink-muted mt-0.5 font-mono">Última señal: {trip.lastGpsUpdate}</div>
                  </div>
                </div>

                <div className="text-[11px] text-ink-muted flex justify-between items-center pt-1">
                  <span>Mercancía: {trip.cargoDescription}</span>
                  <span className="font-mono tabular-nums">Salida: {new Date(trip.departureTime).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-bold text-ink font-display flex items-center gap-2">
              <Truck className="w-4 h-4 text-accent-ink" />
              <span>Control de Vehículos Habilitados MTC</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {[
                { plate: 'D3E-892', status: 'En Ruta', model: 'Tractocamión Volvo FH 460 6x4', cert: 'Revisión Técnica vigente Sep 2027', mtc: '1502941-LIMA' },
                { plate: 'B8K-710', status: 'En Ruta', model: 'Semirremolque Plataforma 3 Ejes', cert: 'Permiso Especial Sobredimensionado', mtc: '1849102-CALLAO' },
                { plate: 'A1M-902', status: 'Disponible', model: 'Tractocamión Scania R500 Genset Reefer', cert: 'Habilitación Sanitaria SENASA', mtc: '1948102-LIMA' }
              ].map(v => (
                <div key={v.plate} className="p-4 rounded-xl bg-surface border border-line space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-mono font-bold text-ink text-base">{v.plate}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded border font-medium ${
                      v.status === 'Disponible' ? 'bg-ok-bg text-ok-ink border-ok-border' : 'bg-accent-soft text-accent-ink border-accent-border'
                    }`}>
                      {v.status}
                    </span>
                  </div>
                  <div className="text-ink font-medium">{v.model}</div>
                  <div className="text-ink-muted">{v.cert}</div>
                  <div className="text-ink-muted font-mono text-[11px]">Tarjeta MTC: {v.mtc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: DESPACHOS (Programación, Control de Entregas, Confirmación de Recepción) */}
      {subTab === 'despachos' && (
        <div className="rounded-xl bg-surface border border-line divide-y divide-line">
          {trips.map(t => (
            <div key={t.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <PackageCheck className="w-4 h-4 text-accent-ink" />
                  <span className="font-bold text-ink">{t.destination}</span>
                  <span className="font-mono text-ink-muted">{t.greNumber}</span>
                </div>
                <div className="text-ink-muted mt-1">
                  Contenedor <span className="font-mono text-ink">{t.containerNumber}</span> · {t.cargoDescription}
                </div>
              </div>
              <div>
                {t.status === 'entregado' ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ok-bg border border-ok-border text-ok-ink font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Recepción Confirmada
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleConfirmDelivery(t.id)}
                    className="px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold transition-colors"
                  >
                    Confirmar Recepción
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBTAB 3: ALMACENES (Ingresos, Salidas, Inventario de Carga) */}
      {subTab === 'almacenes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {[
            { name: 'Depósito Temporal Alconsa Callao', addr: 'Av. Néstor Gambetta 1240, Callao · Cód. Aduanero 3041', cap: 'Capacidad: 1,800 TEUs · Racks Reefer: 120 tomas activas', stock: 42, inToday: 14, outToday: 9 },
            { name: 'Almacén Aduanero Ransa Gambetta', addr: 'Av. Gambetta Km 3.8, Callao · Cód. Aduanero 2810', cap: 'Cámara frigorífica certificada SENASA y DIGESA', stock: 18, inToday: 6, outToday: 4 }
          ].map(w => (
            <div key={w.name} className="p-4 rounded-xl bg-surface border border-line space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-ink text-sm">{w.name}</h3>
                  <div className="text-ink-muted mt-0.5">{w.addr}</div>
                </div>
                <span className="text-ok-ink font-medium text-[11px]">Autorizado SUNAT</span>
              </div>
              <div className="text-ink-secondary">{w.cap}</div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-line text-center font-mono">
                <div className="p-2 rounded-lg bg-inset border border-line">
                  <div className="text-[10px] text-ink-muted font-sans">Ingresos hoy</div>
                  <div className="font-bold text-ok-ink">+{w.inToday}</div>
                </div>
                <div className="p-2 rounded-lg bg-inset border border-line">
                  <div className="text-[10px] text-ink-muted font-sans">Salidas hoy</div>
                  <div className="font-bold text-warn-ink">-{w.outToday}</div>
                </div>
                <div className="p-2 rounded-lg bg-inset border border-line">
                  <div className="text-[10px] text-ink-muted font-sans">Inventario</div>
                  <div className="font-bold text-accent-ink">{w.stock} ctrs</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
