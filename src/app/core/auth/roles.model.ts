export type AlmacenSubAreaId =
  | 'programacion'
  | 'material-medico'
  | 'medicamentos'
  | 'estrategias'
  | 'material-alto-costo'
  | 'laboratorio';

export type RolId =
  | 'jefe-almacen'
  | 'encargado-programacion'
  | 'encargado-material-medico'
  | 'encargado-medicamentos'
  | 'encargado-estrategias'
  | 'encargado-alto-costo'
  | 'encargado-laboratorio'
  | 'consulta-externa';

export type NivelPermiso = 'editar' | 'ver';

export interface PerfilRol {
  id: RolId;
  nombre: string;
  nombreCorto: string;
  usuarioEjemplo: string;
  iniciales: string;
  correo: string;
  areaPrincipal: string;
  descripcion: string;
  subAreasEditablesBase: AlmacenSubAreaId[];
  puedeConsolidarIci: boolean;
  puedeGestionarRoles: boolean;
}

export const SUBAREAS_ALMACEN_IDS: AlmacenSubAreaId[] = [
  'programacion',
  'material-medico',
  'medicamentos',
  'estrategias',
  'material-alto-costo',
  'laboratorio',
];

export const PERFILES_ROLES: PerfilRol[] = [
  {
    id: 'jefe-almacen',
    nombre: 'Jefe de Almacén',
    nombreCorto: 'Jefe Almacén',
    usuarioEjemplo: 'Dra. Carmen Quispe',
    iniciales: 'CQ',
    correo: 'jefe.almacen@goysis.local',
    areaPrincipal: 'Supervisión General de Almacén',
    descripcion:
      'Supervisa y gestiona las 6 sub-áreas de Almacén, administra permisos por rol y consolida el ICI general.',
    subAreasEditablesBase: [
      'programacion',
      'material-medico',
      'medicamentos',
      'estrategias',
      'material-alto-costo',
      'laboratorio',
    ],
    puedeConsolidarIci: true,
    puedeGestionarRoles: true,
  },
  {
    id: 'encargado-programacion',
    nombre: 'Encargado de Programación',
    nombreCorto: 'Programación',
    usuarioEjemplo: 'Lic. Diego Paredes',
    iniciales: 'DP',
    correo: 'programacion@goysis.local',
    areaPrincipal: 'Programación',
    descripcion:
      'Gestiona compras y requerimientos con proyección de hasta 3 meses. Consulta en solo lectura el stock de las demás sub-áreas.',
    subAreasEditablesBase: ['programacion'],
    puedeConsolidarIci: false,
    puedeGestionarRoles: false,
  },
  {
    id: 'encargado-material-medico',
    nombre: 'Encargado de Material Médico',
    nombreCorto: 'Material Médico',
    usuarioEjemplo: 'QF. Lucía Mendoza',
    iniciales: 'LM',
    correo: 'material.medico@goysis.local',
    areaPrincipal: 'Material Médico',
    descripcion:
      'Gestiona exclusivamente ingresos y salidas de material médico (OC y PECOSA CENARES). Visualiza las demás áreas en solo lectura.',
    subAreasEditablesBase: ['material-medico'],
    puedeConsolidarIci: false,
    puedeGestionarRoles: false,
  },
  {
    id: 'encargado-medicamentos',
    nombre: 'Encargado de Medicamentos',
    nombreCorto: 'Medicamentos',
    usuarioEjemplo: 'QF. Raúl Herrera',
    iniciales: 'RH',
    correo: 'medicamentos@goysis.local',
    areaPrincipal: 'Medicamentos',
    descripcion:
      'Gestiona exclusivamente ingresos y salidas de medicamentos (compras de Programación, PECOSA y devoluciones por vencimiento).',
    subAreasEditablesBase: ['medicamentos'],
    puedeConsolidarIci: false,
    puedeGestionarRoles: false,
  },
  {
    id: 'encargado-estrategias',
    nombre: 'Encargado de Estrategias Sanitarias',
    nombreCorto: 'Estrategias',
    usuarioEjemplo: 'QF. Valeria Torres',
    iniciales: 'VT',
    correo: 'estrategias@goysis.local',
    areaPrincipal: 'Estrategias Sanitarias',
    descripcion:
      'Gestiona medicamentos de estrategias sanitarias fuera de Programación (PECOSA CENARES y transferencias de otros hospitales).',
    subAreasEditablesBase: ['estrategias'],
    puedeConsolidarIci: false,
    puedeGestionarRoles: false,
  },
  {
    id: 'encargado-alto-costo',
    nombre: 'Encargado de Material de Alto Costo',
    nombreCorto: 'Alto Costo',
    usuarioEjemplo: 'QF. Marco Salazar',
    iniciales: 'MS',
    correo: 'alto.costo@goysis.local',
    areaPrincipal: 'Material de Alto Costo',
    descripcion:
      'Registra ingresos externos, abastece exclusivamente a Sala de Operaciones y gestiona reingresos/devoluciones de sobrantes.',
    subAreasEditablesBase: ['material-alto-costo'],
    puedeConsolidarIci: false,
    puedeGestionarRoles: false,
  },
  {
    id: 'encargado-laboratorio',
    nombre: 'Encargado de Laboratorio',
    nombreCorto: 'Laboratorio',
    usuarioEjemplo: 'TM. Elena Vargas',
    iniciales: 'EV',
    correo: 'laboratorio@goysis.local',
    areaPrincipal: 'Laboratorio',
    descripcion:
      'Integra el control autónomo de ingresos y salidas de laboratorio y genera su ICI independiente para consolidación.',
    subAreasEditablesBase: ['laboratorio'],
    puedeConsolidarIci: false,
    puedeGestionarRoles: false,
  },
  {
    id: 'consulta-externa',
    nombre: 'Farmacia Clínica / Consulta',
    nombreCorto: 'Solo Consulta',
    usuarioEjemplo: 'QF. Sofía Ramos',
    iniciales: 'SR',
    correo: 'clinica@goysis.local',
    areaPrincipal: 'Consulta de Stock',
    descripcion:
      'Acceso transversal de solo lectura al stock disponible de todas las sub-áreas de Almacén sin capacidad de modificación.',
    subAreasEditablesBase: [],
    puedeConsolidarIci: false,
    puedeGestionarRoles: false,
  },
];

export const NOMBRES_SUBAREAS: Record<AlmacenSubAreaId, string> = {
  programacion: 'Programación',
  'material-medico': 'Material Médico',
  medicamentos: 'Medicamentos',
  estrategias: 'Estrategias',
  'material-alto-costo': 'Material de Alto Costo',
  laboratorio: 'Laboratorio',
};

export function esSubAreaAlmacen(id: string): id is AlmacenSubAreaId {
  return SUBAREAS_ALMACEN_IDS.includes(id as AlmacenSubAreaId);
}
