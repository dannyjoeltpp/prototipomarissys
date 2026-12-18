export type ActiveTab =
  | 'dashboard'
  | 'operaciones'
  | 'carga'
  | 'documentacion'
  | 'portuarias'
  | 'clientes'
  | 'logistica'
  | 'aduanas'
  | 'finanzas'
  | 'reportes'
  | 'alertas'
  | 'rrhh'
  | 'administracion'
  | 'portal_cliente'
  | 'historias_usuario';

export interface MenuSubOption {
  id: string;
  label: string;
  items?: string[];
}

export interface MenuModuleConfig {
  id: ActiveTab;
  indexNumber: number;
  label: string;
  group: 'operacion' | 'comercial' | 'gestion' | 'sistema';
  subOptions: MenuSubOption[];
}

/**
 * Estructura funcional y menú de opciones oficial v2.0 (Diciembre 2026)
 * Fuente: Documento de Estructura Funcional y Menú de Opciones — Agencia Marítima Perú
 */
export const MENU_MODULES_V2: MenuModuleConfig[] = [
  {
    id: 'dashboard',
    indexNumber: 1,
    label: 'Dashboard',
    group: 'operacion',
    subOptions: [
      { id: 'resumen', label: 'Resumen de operaciones' },
      { id: 'buques_puerto', label: 'Buques en puerto' },
      { id: 'llegadas', label: 'Llegadas programadas' },
      { id: 'zarpes', label: 'Zarpes programados' },
      { id: 'indicadores', label: 'Indicadores operativos' },
      { id: 'alertas', label: 'Alertas y notificaciones' }
    ]
  },
  {
    id: 'operaciones',
    indexNumber: 2,
    label: 'Operaciones Marítimas',
    group: 'operacion',
    subOptions: [
      {
        id: 'buques',
        label: 'Buques',
        items: ['Registro de Buques', 'Consulta de Buques', 'Estado de Buques', 'Historial de Escalas']
      },
      {
        id: 'arribos',
        label: 'Arribos',
        items: ['Programación de Arribos', 'Confirmación de Arribo', 'Control de Arribos']
      },
      {
        id: 'zarpes',
        label: 'Zarpes',
        items: ['Programación de Zarpe', 'Autorizaciones', 'Confirmación de Zarpe']
      },
      {
        id: 'escalas',
        label: 'Escalas',
        items: ['Escalas Programadas', 'Escalas Históricas', 'Control de Operaciones']
      }
    ]
  },
  {
    id: 'carga',
    indexNumber: 3,
    label: 'Gestión de Carga',
    group: 'operacion',
    subOptions: [
      {
        id: 'importaciones',
        label: 'Importaciones',
        items: ['Registro de Importaciones', 'Seguimiento de Cargas', 'Liberación de Mercancías']
      },
      {
        id: 'exportaciones',
        label: 'Exportaciones',
        items: ['Registro de Exportaciones', 'Control de Embarques', 'Seguimiento de Exportaciones']
      },
      {
        id: 'contenedores',
        label: 'Contenedores',
        items: ['Registro de Contenedores', 'Tracking de Contenedores', 'Control de Movimientos']
      },
      {
        id: 'especial',
        label: 'Carga Especial',
        items: ['Carga Refrigerada', 'Carga Peligrosa', 'Carga Sobredimensionada']
      }
    ]
  },
  {
    id: 'documentacion',
    indexNumber: 4,
    label: 'Documentación',
    group: 'operacion',
    subOptions: [
      {
        id: 'manifiestos',
        label: 'Manifiestos',
        items: ['Crear Manifiesto', 'Consulta de Manifiestos', 'Envío a Autoridades']
      },
      {
        id: 'master_bl',
        label: 'Bill of Lading (BL)',
        items: ['Master BL', 'House BL', 'Liberación de BL']
      },
      {
        id: 'certificados',
        label: 'Certificados',
        items: ['Certificados de Origen', 'Certificados Sanitarios', 'Certificados Especiales']
      },
      {
        id: 'archivo',
        label: 'Archivo Documental',
        items: ['Gestión Documental', 'Digitalización', 'Consulta Histórica']
      }
    ]
  },
  {
    id: 'portuarias',
    indexNumber: 5,
    label: 'Operaciones Portuarias',
    group: 'operacion',
    subOptions: [
      {
        id: 'atencion',
        label: 'Atención de Naves',
        items: ['Programación de Atención', 'Asignación de Recursos', 'Seguimiento Operativo']
      },
      {
        id: 'atraques',
        label: 'Atraques',
        items: ['Solicitudes de Atraque', 'Control de Muelles', 'Disponibilidad de Espacios']
      },
      {
        id: 'servicios',
        label: 'Servicios Portuarios',
        items: ['Practicaje', 'Remolcadores', 'Amarradores', 'Servicios Especiales']
      },
      {
        id: 'estiba',
        label: 'Estiba y Desestiba',
        items: ['Planificación', 'Seguimiento', 'Control de Costos']
      }
    ]
  },
  {
    id: 'clientes',
    indexNumber: 6,
    label: 'Clientes y Representadas',
    group: 'comercial',
    subOptions: [
      {
        id: 'clientes',
        label: 'Clientes',
        items: ['Importadores', 'Exportadores', 'Consignatarios']
      },
      {
        id: 'navieras',
        label: 'Navieras',
        items: ['Registro de Navieras', 'Contratos', 'Tarifarios']
      },
      {
        id: 'agentes',
        label: 'Agentes Internacionales',
        items: ['Registro', 'Convenios', 'Contactos']
      },
      {
        id: 'proveedores',
        label: 'Proveedores',
        items: ['Registro de Proveedores', 'Servicios Contratados', 'Evaluación de Proveedores']
      }
    ]
  },
  {
    id: 'logistica',
    indexNumber: 7,
    label: 'Logística y Transporte',
    group: 'operacion',
    subOptions: [
      {
        id: 'transporte',
        label: 'Transporte Terrestre',
        items: ['Programación de Viajes', 'Control de Vehículos', 'Seguimiento GPS']
      },
      {
        id: 'despachos',
        label: 'Despachos',
        items: ['Programación', 'Control de Entregas', 'Confirmación de Recepción']
      },
      {
        id: 'almacenes',
        label: 'Almacenes',
        items: ['Ingresos', 'Salidas', 'Inventario de Carga']
      }
    ]
  },
  {
    id: 'aduanas',
    indexNumber: 8,
    label: 'Aduanas',
    group: 'operacion',
    subOptions: [
      {
        id: 'dam',
        label: 'DAM',
        items: ['Registro DAM', 'Consulta DAM', 'Seguimiento']
      },
      {
        id: 'despachos_aduaneros',
        label: 'Despachos Aduaneros',
        items: ['Levante Aduanero', 'Aforos', 'Reconocimientos']
      },
      {
        id: 'fiscalizaciones',
        label: 'Fiscalizaciones',
        items: ['SUNAT', 'SENASA', 'DIGESA', 'Otras Entidades']
      }
    ]
  },
  {
    id: 'finanzas',
    indexNumber: 9,
    label: 'Facturación y Finanzas',
    group: 'comercial',
    subOptions: [
      {
        id: 'comercial',
        label: 'Comercial',
        items: ['Cotizaciones', 'Tarifarios', 'Contratos']
      },
      {
        id: 'facturacion',
        label: 'Facturación',
        items: ['Emisión de Facturas', 'Notas de Crédito', 'Notas de Débito']
      },
      {
        id: 'cxc',
        label: 'Cuentas por Cobrar',
        items: ['Estado de Cuenta', 'Cobranza', 'Reportes']
      },
      {
        id: 'cxp',
        label: 'Cuentas por Pagar',
        items: ['Proveedores', 'Obligaciones', 'Pagos']
      },
      {
        id: 'liquidaciones',
        label: 'Liquidación de Buques',
        items: ['Gastos Portuarios', 'Servicios Prestados', 'Liquidación Final']
      }
    ]
  },
  {
    id: 'reportes',
    indexNumber: 10,
    label: 'Reportes',
    group: 'comercial',
    subOptions: [
      {
        id: 'operativos',
        label: 'Operativos',
        items: ['Movimientos por Buque', 'Escalas Atendidas', 'Tiempos Operativos']
      },
      {
        id: 'comerciales',
        label: 'Comerciales',
        items: ['Clientes Activos', 'Facturación', 'Rentabilidad']
      },
      {
        id: 'aduaneros',
        label: 'Aduaneros',
        items: ['Importaciones', 'Exportaciones', 'Estadísticas']
      },
      {
        id: 'gerenciales',
        label: 'Gerenciales',
        items: ['KPIs', 'Indicadores', 'Dashboard Ejecutivo']
      }
    ]
  },
  {
    id: 'alertas',
    indexNumber: 11,
    label: 'Alertas y Notificaciones',
    group: 'gestion',
    subOptions: [
      { id: 'arribos', label: 'Próximos Arribos' },
      { id: 'zarpes', label: 'Próximos Zarpes' },
      { id: 'documentos', label: 'Documentos por Vencer' },
      { id: 'pagos', label: 'Pagos Pendientes' },
      { id: 'incidencias', label: 'Incidencias Operativas' },
      { id: 'aduanas', label: 'Alertas Aduaneras' }
    ]
  },
  {
    id: 'rrhh',
    indexNumber: 12,
    label: 'Recursos Humanos',
    group: 'gestion',
    subOptions: [
      {
        id: 'personal',
        label: 'Personal',
        items: ['Empleados', 'Contratos', 'Asistencia']
      },
      {
        id: 'operaciones_rrhh',
        label: 'Operaciones',
        items: ['Turnos', 'Asignación de Personal', 'Evaluaciones']
      }
    ]
  },
  {
    id: 'administracion',
    indexNumber: 13,
    label: 'Administración',
    group: 'gestion',
    subOptions: [
      {
        id: 'seguridad',
        label: 'Seguridad',
        items: ['Usuarios', 'Roles', 'Permisos']
      },
      {
        id: 'configuracion',
        label: 'Configuración',
        items: ['Empresas', 'Sucursales', 'Países', 'Puertos', 'Parámetros del Sistema']
      },
      {
        id: 'auditoria',
        label: 'Auditoría',
        items: ['Log de Accesos', 'Auditoría de Cambios', 'Trazabilidad']
      }
    ]
  },
  {
    id: 'portal_cliente',
    indexNumber: 14,
    label: 'Portal de Clientes',
    group: 'sistema',
    subOptions: [
      {
        id: 'consultas',
        label: 'Consultas',
        items: ['Estado de Carga', 'Estado Documentario', 'Estado de Facturación']
      },
      {
        id: 'servicios',
        label: 'Servicios',
        items: ['Solicitud de Servicios', 'Seguimiento de Operaciones', 'Descarga de Documentos']
      },
      {
        id: 'comunicaciones',
        label: 'Comunicaciones',
        items: ['Mensajes', 'Notificaciones', 'Soporte']
      }
    ]
  }
];
