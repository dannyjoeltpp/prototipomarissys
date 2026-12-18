import React, { useState, useEffect } from 'react';
import {
  Users,
  FileSignature,
  Clock,
  CalendarClock,
  Ship,
  Award,
  Search,
  Plus,
  CheckCircle2,
  X
} from 'lucide-react';
import { Scale } from '../types/maritime';

interface Employee {
  id: string;
  code: string;
  name: string;
  dni: string;
  role: string;
  area: 'Operaciones Marítimas' | 'Documentación' | 'Aduanas' | 'Portuarias' | 'Finanzas';
  branch: string;
  contractType: 'Indeterminado' | 'Plazo Fijo' | 'Servicios';
  contractEnd?: string;
  apnPassExpiry: string;
  sctrActive: boolean;
  attendanceStatus: 'Presente' | 'En Muelle' | 'Descanso' | 'Pendiente';
  checkInTime?: string;
  shift: 'Turno 1 (07:00 - 15:00)' | 'Turno 2 (15:00 - 23:00)' | 'Turno 3 (23:00 - 07:00)';
  assignedScale?: string;
  evaluationScore: number;
  lastEvaluation: string;
}

const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'emp-01',
    code: 'PER-0104',
    name: 'Carlos Mendoza Paredes',
    dni: '41289034',
    role: 'Jefe de Operaciones Marítimas',
    area: 'Operaciones Marítimas',
    branch: 'Callao (Sede Central)',
    contractType: 'Indeterminado',
    apnPassExpiry: '2027-06-30',
    sctrActive: true,
    attendanceStatus: 'Presente',
    checkInTime: '07:02',
    shift: 'Turno 1 (07:00 - 15:00)',
    assignedScale: 'ESC-2026-CAL-088',
    evaluationScore: 96,
    lastEvaluation: '2026-10-15'
  },
  {
    id: 'emp-02',
    code: 'PER-0118',
    name: 'Diego Alva Quispe',
    dni: '44901823',
    role: 'Boarding Officer / Procurador de Nave',
    area: 'Portuarias',
    branch: 'Callao (Sede Central)',
    contractType: 'Indeterminado',
    apnPassExpiry: '2027-03-15',
    sctrActive: true,
    attendanceStatus: 'En Muelle',
    checkInTime: '06:48',
    shift: 'Turno 1 (07:00 - 15:00)',
    assignedScale: 'ESC-2026-CAL-088',
    evaluationScore: 94,
    lastEvaluation: '2026-10-15'
  },
  {
    id: 'emp-03',
    code: 'PER-0122',
    name: 'Valeria Morales Ríos',
    dni: '45820194',
    role: 'Documentadora Senior BL / SUNAT',
    area: 'Documentación',
    branch: 'Callao (Sede Central)',
    contractType: 'Indeterminado',
    apnPassExpiry: '2027-08-20',
    sctrActive: true,
    attendanceStatus: 'Presente',
    checkInTime: '08:00',
    shift: 'Turno 1 (07:00 - 15:00)',
    assignedScale: 'ESC-2026-CAL-089',
    evaluationScore: 98,
    lastEvaluation: '2026-10-15'
  },
  {
    id: 'emp-04',
    code: 'PER-0131',
    name: 'Jorge Salazar Cueva',
    dni: '42719402',
    role: 'Coordinador Portuario de Guardia',
    area: 'Portuarias',
    branch: 'Callao (Sede Central)',
    contractType: 'Plazo Fijo',
    contractEnd: '2027-04-30',
    apnPassExpiry: '2026-12-28',
    sctrActive: true,
    attendanceStatus: 'En Muelle',
    checkInTime: '14:55',
    shift: 'Turno 2 (15:00 - 23:00)',
    assignedScale: 'ESC-2026-CAL-090',
    evaluationScore: 91,
    lastEvaluation: '2026-10-15'
  },
  {
    id: 'emp-05',
    code: 'PER-0139',
    name: 'Rosa Quintana Herrera',
    dni: '43601928',
    role: 'Analista de Aduanas y Regímenes DAM',
    area: 'Aduanas',
    branch: 'Callao (Sede Central)',
    contractType: 'Indeterminado',
    apnPassExpiry: '2027-05-10',
    sctrActive: true,
    attendanceStatus: 'Presente',
    checkInTime: '07:55',
    shift: 'Turno 1 (07:00 - 15:00)',
    assignedScale: 'ESC-2026-CAL-089',
    evaluationScore: 95,
    lastEvaluation: '2026-10-15'
  },
  {
    id: 'emp-06',
    code: 'PER-0145',
    name: 'Luis Alberto Chiroque',
    dni: '46129384',
    role: 'Supervisor Operativo Sucursal Paita',
    area: 'Operaciones Marítimas',
    branch: 'Paita (Piura)',
    contractType: 'Plazo Fijo',
    contractEnd: '2027-02-28',
    apnPassExpiry: '2027-02-15',
    sctrActive: true,
    attendanceStatus: 'Pendiente',
    shift: 'Turno 3 (23:00 - 07:00)',
    assignedScale: 'ESC-2026-PAI-031',
    evaluationScore: 89,
    lastEvaluation: '2026-10-15'
  }
];

interface HumanResourcesViewProps {
  scales: Scale[];
  activeSubSection?: string;
}

export const HumanResourcesView: React.FC<HumanResourcesViewProps> = ({
  scales,
  activeSubSection
}) => {
  const [section, setSection] = useState<'personal' | 'operaciones_rrhh'>('personal');
  const [personalTab, setPersonalTab] = useState<'empleados' | 'contratos' | 'asistencia'>('empleados');
  const [opsTab, setOpsTab] = useState<'turnos' | 'asignacion' | 'evaluaciones'>('turnos');
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [searchQuery, setSearchQuery] = useState('');
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  // New employee form state
  const [newName, setNewName] = useState('');
  const [newDni, setNewDni] = useState('');
  const [newRole, setNewRole] = useState('Operador de Agencia');
  const [newArea, setNewArea] = useState<Employee['area']>('Operaciones Marítimas');
  const [newBranch, setNewBranch] = useState('Callao (Sede Central)');

  useEffect(() => {
    if (activeSubSection === 'personal') setSection('personal');
    if (activeSubSection === 'operaciones_rrhh') setSection('operaciones_rrhh');
  }, [activeSubSection]);

  const filteredEmployees = employees.filter(e => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      e.name.toLowerCase().includes(q) ||
      e.dni.includes(q) ||
      e.role.toLowerCase().includes(q) ||
      e.branch.toLowerCase().includes(q) ||
      e.code.toLowerCase().includes(q)
    );
  });

  const handleToggleCheckIn = (empId: string) => {
    const nowTime = new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
    setEmployees(prev =>
      prev.map(emp => {
        if (emp.id !== empId) return emp;
        const nextStatus: Employee['attendanceStatus'] =
          emp.attendanceStatus === 'Pendiente'
            ? 'Presente'
            : emp.attendanceStatus === 'Presente'
            ? 'En Muelle'
            : 'Descanso';
        return {
          ...emp,
          attendanceStatus: nextStatus,
          checkInTime: emp.checkInTime || nowTime
        };
      })
    );
  };

  const handleAssignScale = (empId: string, scaleNumber: string) => {
    setEmployees(prev =>
      prev.map(emp => (emp.id === empId ? { ...emp, assignedScale: scaleNumber || undefined } : emp))
    );
  };

  const handleChangeShift = (empId: string, shift: Employee['shift']) => {
    setEmployees(prev => prev.map(emp => (emp.id === empId ? { ...emp, shift } : emp)));
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newDni.trim()) return;
    const nextCode = `PER-0${150 + employees.length}`;
    const created: Employee = {
      id: `emp-${Date.now()}`,
      code: nextCode,
      name: newName.trim(),
      dni: newDni.trim(),
      role: newRole.trim(),
      area: newArea,
      branch: newBranch,
      contractType: 'Plazo Fijo',
      contractEnd: '2027-12-31',
      apnPassExpiry: '2027-11-30',
      sctrActive: true,
      attendanceStatus: 'Presente',
      checkInTime: new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
      shift: 'Turno 1 (07:00 - 15:00)',
      evaluationScore: 90,
      lastEvaluation: new Date().toISOString().slice(0, 10)
    };
    setEmployees(prev => [created, ...prev]);
    setNewName('');
    setNewDni('');
    setIsNewModalOpen(false);
  };

  const onDutyCount = employees.filter(e => e.attendanceStatus === 'Presente' || e.attendanceStatus === 'En Muelle').length;
  const avgScore = (employees.reduce((sum, e) => sum + e.evaluationScore, 0) / employees.length).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-line">
        <div>
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span>12. Recursos Humanos</span>
            <span aria-hidden="true">·</span>
            <span>Personal Portuario, Guardias 24/7 y Evaluaciones PBIP</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-1 font-display">
            Gestión de Personal y Operaciones de Turno
          </h1>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <div className="flex items-center gap-1 p-1 bg-surface-alt border border-line rounded-lg">
            <button
              type="button"
              onClick={() => setSection('personal')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                section === 'personal' ? 'bg-accent text-white shadow-xs' : 'text-ink-muted hover:text-ink'
              }`}
            >
              Personal
            </button>
            <button
              type="button"
              onClick={() => setSection('operaciones_rrhh')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                section === 'operaciones_rrhh' ? 'bg-accent text-white shadow-xs' : 'text-ink-muted hover:text-ink'
              }`}
            >
              Operaciones y Turnos
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsNewModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nuevo Empleado</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-surface border border-line">
          <div className="text-xs text-ink-muted">Dotación Activa</div>
          <div className="text-2xl font-bold text-ink font-mono tabular-nums mt-1">{employees.length}</div>
          <div className="text-[11px] text-ok-ink mt-1">100% con SCTR y carné APN</div>
        </div>
        <div className="p-4 rounded-xl bg-surface border border-line">
          <div className="text-xs text-ink-muted">En Guardia / Muelle Hoy</div>
          <div className="text-2xl font-bold text-accent-ink font-mono tabular-nums mt-1">{onDutyCount}</div>
          <div className="text-[11px] text-ink-muted mt-1">Cobertura Callao y Paita</div>
        </div>
        <div className="p-4 rounded-xl bg-surface border border-line">
          <div className="text-xs text-ink-muted">Escalas con Personal Asignado</div>
          <div className="text-2xl font-bold text-ink font-mono tabular-nums mt-1">
            {new Set(employees.map(e => e.assignedScale).filter(Boolean)).size}
          </div>
          <div className="text-[11px] text-ink-muted mt-1">Boarding officers y documentadores</div>
        </div>
        <div className="p-4 rounded-xl bg-surface border border-line">
          <div className="text-xs text-ink-muted">Promedio Evaluación Operativa</div>
          <div className="text-2xl font-bold text-ok-ink font-mono tabular-nums mt-1">{avgScore} / 100</div>
          <div className="text-[11px] text-ink-muted mt-1">Último ciclo trimestral</div>
        </div>
      </div>

      {/* Sub-navigation + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {section === 'personal' ? (
          <div className="flex items-center gap-1 p-1 bg-surface-alt border border-line rounded-lg self-start">
            {[
              { id: 'empleados', label: 'Empleados', icon: Users },
              { id: 'contratos', label: 'Contratos', icon: FileSignature },
              { id: 'asistencia', label: 'Asistencia', icon: Clock }
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPersonalTab(t.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    personalTab === t.id ? 'bg-surface text-accent-ink border border-line shadow-xs' : 'text-ink-muted hover:text-ink border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-1 p-1 bg-surface-alt border border-line rounded-lg self-start">
            {[
              { id: 'turnos', label: 'Turnos', icon: CalendarClock },
              { id: 'asignacion', label: 'Asignación de Personal', icon: Ship },
              { id: 'evaluaciones', label: 'Evaluaciones', icon: Award }
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setOpsTab(t.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    opsTab === t.id ? 'bg-surface text-accent-ink border border-line shadow-xs' : 'text-ink-muted hover:text-ink border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar empleado, DNI, cargo, sucursal..."
            className="w-full pl-9 pr-3 py-1.5 bg-surface border border-line rounded-lg text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:border-accent"
          />
        </div>
      </div>

      {/* SECTION 1: PERSONAL */}
      {section === 'personal' && personalTab === 'empleados' && (
        <div className="rounded-xl bg-surface border border-line overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-alt border-b border-line text-ink-muted">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Código / Colaborador</th>
                  <th className="py-2.5 px-4 font-semibold">DNI</th>
                  <th className="py-2.5 px-4 font-semibold">Cargo y Área</th>
                  <th className="py-2.5 px-4 font-semibold">Sucursal</th>
                  <th className="py-2.5 px-4 font-semibold">Carné APN</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-hover transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-ink">{emp.name}</div>
                      <div className="font-mono text-[11px] text-accent-ink">{emp.code}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-ink-secondary tabular-nums">{emp.dni}</td>
                    <td className="py-3 px-4">
                      <div className="text-ink font-medium">{emp.role}</div>
                      <div className="text-[11px] text-ink-muted">{emp.area}</div>
                    </td>
                    <td className="py-3 px-4 text-ink-secondary">{emp.branch}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-ink-secondary tabular-nums">
                      Vence {emp.apnPassExpiry}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium border ${
                          emp.attendanceStatus === 'En Muelle'
                            ? 'bg-accent-soft text-accent-ink border-accent-border'
                            : emp.attendanceStatus === 'Presente'
                            ? 'bg-ok-bg text-ok-ink border-ok-border'
                            : 'bg-surface-alt text-ink-muted border-line'
                        }`}
                      >
                        {emp.attendanceStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === 'personal' && personalTab === 'contratos' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEmployees.map((emp) => (
            <div key={emp.id} className="p-4 rounded-xl bg-surface border border-line space-y-2.5 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-ink text-sm">{emp.name}</h3>
                  <div className="text-ink-muted">{emp.role} · DNI <span className="font-mono">{emp.dni}</span></div>
                </div>
                <span className="px-2 py-0.5 rounded bg-info-bg text-info-ink border border-info-border text-[11px] font-medium">
                  {emp.contractType}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-line text-[11px]">
                <div>
                  <span className="text-ink-muted block">Vigencia Contrato</span>
                  <span className="font-mono text-ink font-medium">{emp.contractEnd || 'Plazo Indeterminado'}</span>
                </div>
                <div>
                  <span className="text-ink-muted block">SCTR Salud y Pensión</span>
                  <span className="text-ok-ink font-medium">{emp.sctrActive ? 'Póliza Vigente' : 'Por renovar'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'personal' && personalTab === 'asistencia' && (
        <div className="rounded-xl bg-surface border border-line divide-y divide-line">
          {filteredEmployees.map((emp) => (
            <div key={emp.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-semibold text-ink text-sm">{emp.name}</div>
                <div className="text-ink-muted">
                  {emp.role} · {emp.shift}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right font-mono text-[11px]">
                  <div className="text-ink-muted">Marcación</div>
                  <div className="text-ink font-semibold tabular-nums">{emp.checkInTime || 'Sin marcar'}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleCheckIn(emp.id)}
                  className="px-3 py-1.5 rounded-lg bg-surface-alt hover:bg-hover border border-line text-ink font-medium transition-colors whitespace-nowrap"
                >
                  Cambiar estado ({emp.attendanceStatus})
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 2: OPERACIONES RRHH */}
      {section === 'operaciones_rrhh' && opsTab === 'turnos' && (
        <div className="rounded-xl bg-surface border border-line divide-y divide-line">
          {filteredEmployees.map((emp) => (
            <div key={emp.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-semibold text-ink text-sm">{emp.name}</div>
                <div className="text-ink-muted">{emp.role} · {emp.branch}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-ink-muted">Turno asignado:</span>
                <select
                  value={emp.shift}
                  onChange={(e) => handleChangeShift(emp.id, e.target.value as Employee['shift'])}
                  className="px-2.5 py-1.5 rounded-lg bg-inset border border-line text-ink text-xs focus:outline-none focus:border-accent"
                >
                  <option value="Turno 1 (07:00 - 15:00)">Turno 1 (07:00 - 15:00)</option>
                  <option value="Turno 2 (15:00 - 23:00)">Turno 2 (15:00 - 23:00)</option>
                  <option value="Turno 3 (23:00 - 07:00)">Turno 3 (23:00 - 07:00)</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'operaciones_rrhh' && opsTab === 'asignacion' && (
        <div className="rounded-xl bg-surface border border-line divide-y divide-line">
          {filteredEmployees.map((emp) => (
            <div key={emp.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-semibold text-ink text-sm">{emp.name}</div>
                <div className="text-ink-muted">{emp.role} · {emp.area}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-ink-muted">Escala asignada:</span>
                <select
                  value={emp.assignedScale || ''}
                  onChange={(e) => handleAssignScale(emp.id, e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-inset border border-line text-ink text-xs font-mono focus:outline-none focus:border-accent"
                >
                  <option value="">Sin asignación directa</option>
                  {scales.map(sc => (
                    <option key={sc.id} value={sc.scaleNumber}>
                      {sc.scaleNumber} — {sc.vesselName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'operaciones_rrhh' && opsTab === 'evaluaciones' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEmployees.map((emp) => (
            <div key={emp.id} className="p-4 rounded-xl bg-surface border border-line space-y-3 text-xs">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-ink text-sm">{emp.name}</h3>
                  <div className="text-ink-muted">{emp.role}</div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-lg font-bold text-accent-ink tabular-nums">{emp.evaluationScore}/100</div>
                  <div className="text-[10px] text-ink-muted">Eval. {emp.lastEvaluation}</div>
                </div>
              </div>
              <div className="w-full h-2 rounded-full bg-surface-alt overflow-hidden">
                <div
                  className="h-full bg-accent rounded-full"
                  style={{ width: `${emp.evaluationScore}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-ink-muted pt-1">
                <span>Cumplimiento PBIP / Seguridad Portuaria</span>
                <span className="text-ok-ink font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Calificado
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Nuevo Empleado */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 bg-backdrop backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface border border-line rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="font-bold text-ink text-base font-display">Registrar Colaborador</h3>
              <button type="button" onClick={() => setIsNewModalOpen(false)} className="text-ink-muted hover:text-ink">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddEmployee} className="space-y-3 text-xs">
              <div>
                <label className="text-ink-muted block mb-1">Nombre Completo</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ej. Andrea Torres Delgado"
                  className="w-full px-3 py-2 bg-inset border border-line rounded-lg text-ink focus:outline-none focus:border-accent"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-ink-muted block mb-1">DNI</label>
                  <input
                    type="text"
                    required
                    maxLength={8}
                    value={newDni}
                    onChange={(e) => setNewDni(e.target.value)}
                    placeholder="45812093"
                    className="w-full px-3 py-2 bg-inset border border-line rounded-lg text-ink font-mono focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="text-ink-muted block mb-1">Área</label>
                  <select
                    value={newArea}
                    onChange={(e) => setNewArea(e.target.value as Employee['area'])}
                    className="w-full px-3 py-2 bg-inset border border-line rounded-lg text-ink focus:outline-none focus:border-accent"
                  >
                    <option value="Operaciones Marítimas">Operaciones Marítimas</option>
                    <option value="Portuarias">Portuarias</option>
                    <option value="Documentación">Documentación</option>
                    <option value="Aduanas">Aduanas</option>
                    <option value="Finanzas">Finanzas</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-ink-muted block mb-1">Cargo</label>
                  <input
                    type="text"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="w-full px-3 py-2 bg-inset border border-line rounded-lg text-ink focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="text-ink-muted block mb-1">Sucursal</label>
                  <select
                    value={newBranch}
                    onChange={(e) => setNewBranch(e.target.value)}
                    className="w-full px-3 py-2 bg-inset border border-line rounded-lg text-ink focus:outline-none focus:border-accent"
                  >
                    <option value="Callao (Sede Central)">Callao (Sede Central)</option>
                    <option value="Paita (Piura)">Paita (Piura)</option>
                    <option value="Matarani (Arequipa)">Matarani (Arequipa)</option>
                    <option value="Salaverry (La Libertad)">Salaverry (La Libertad)</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-ink-muted hover:text-ink"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold"
                >
                  Guardar Colaborador
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
