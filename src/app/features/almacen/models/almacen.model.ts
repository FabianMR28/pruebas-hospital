import { AlmacenSubAreaId } from '../../../core/auth/roles.model';

export type EstadoStock = 'disponible' | 'bajo' | 'critico' | 'por-vencer' | 'vencido' | 'inactivo';
export type SeveridadAlerta = 'critica' | 'alta' | 'media';
export type TipoAlerta = 'vencido' | 'por-vencer' | 'stock-critico' | 'stock-bajo';

export type EstadoLote = 'activo' | 'cuarentena' | 'vencido';

export interface LoteProducto {
  id: string;
  numeroLote: string;
  fechaVencimiento: string; // YYYY-MM-DD
  cantidad: number;
  fechaIngreso: string; // YYYY-MM-DD
  proveedor: string;
  registroSanitario: string;
  documentoIngreso: string;
  estado: EstadoLote;
}

export interface AlertaAlmacen {
  id: string;
  tipo: TipoAlerta;
  severidad: SeveridadAlerta;
  itemId: string;
  itemCodigo: string;
  itemNombre: string;
  loteId?: string;
  numeroLote?: string;
  fechaVencimiento?: string;
  diasParaVencer?: number;
  stockActual?: number;
  stockMinimo?: number;
  mensaje: string;
}

export type TipoMovimientoAlmacen =
  | 'ingreso-compra'
  | 'ingreso-pecosa'
  | 'ingreso-transferencia'
  | 'ingreso-externo'
  | 'ingreso-lote'
  | 'salida-dispensacion'
  | 'salida-oncologia'
  | 'salida-operaciones'
  | 'devolucion-vencimiento'
  | 'reingreso-sobrante'
  | 'salida-laboratorio'
  | 'modificacion-producto'
  | 'cambio-estado';

export type DireccionMovimiento = 'ingreso' | 'salida' | 'neutro';

export interface OpcionTipoMovimiento {
  tipo: TipoMovimientoAlmacen;
  etiqueta: string;
  direccion: DireccionMovimiento;
  prefijoDoc: string;
  descripcion: string;
  afectaStock: boolean;
}

export interface CambioCampo {
  campo: string;
  anterior: string;
  nuevo: string;
}

export interface ItemInventario {
  id: string;
  codigo: string;
  subAreaId: AlmacenSubAreaId;
  nombre: string;
  presentacion: string;
  lote: string; // Lote principal / próximo a vencer (FEFO)
  vencimiento: string; // Fecha del lote FEFO YYYY-MM-DD
  lotes: LoteProducto[];
  stock: number; // Suma de lotes activos
  stockMinimo: number;
  consumoMensual: number;
  precioUnitario: number;
  ubicacion: string;
  fuente: string;
  activo: boolean;
  motivoInactivo?: string;
  fechaCambioEstado?: string;
  observacion?: string;
}

export interface MovimientoAlmacen {
  id: string;
  codigoDocumento: string;
  fechaHora: string; // ISO string
  subAreaId: AlmacenSubAreaId;
  tipo: TipoMovimientoAlmacen;
  tipoEtiqueta: string;
  direccion: DireccionMovimiento;
  itemId: string;
  itemCodigo: string;
  itemNombre: string;
  numeroLote?: string;
  fechaVencimientoLote?: string;
  cantidad: number;
  costoUnitario: number;
  stockAnterior?: number;
  stockPosterior?: number;
  cambios?: CambioCampo[];
  origen: string;
  destino: string;
  documentoReferencia: string;
  observaciones: string;
  usuarioNombre: string;
  usuarioRol: string;
}

export interface FilaKardex {
  movimientoId: string;
  codigoDocumento: string;
  fechaHora: string;
  tipoEtiqueta: string;
  direccion: DireccionMovimiento;
  detalle: string;
  numeroLote: string;
  fechaVencimiento: string;
  documentoReferencia: string;
  entradaCantidad: number;
  entradaCostoUnitario: number;
  entradaTotal: number;
  salidaCantidad: number;
  salidaCostoUnitario: number;
  salidaTotal: number;
  saldoCantidad: number;
  saldoCostoUnitario: number;
  saldoTotal: number;
  usuarioNombre: string;
  usuarioRol: string;
}

export type EstadoRequerimiento = 'borrador' | 'aprobado' | 'ejecutado';

export interface RequerimientoProgramacion {
  id: string;
  codigo: string;
  fecha: string; // YYYY-MM-DD
  subAreaDestino: 'material-medico' | 'medicamentos';
  itemNombre: string;
  presentacion: string;
  stockActual: number;
  consumoMensual: number;
  mesesCobertura: number; // Hasta 3 meses según documento
  cantidadSugerida: number;
  precioUnitario: number;
  montoEstimado: number;
  estado: EstadoRequerimiento;
  creadoPor: string;
  usuarioRol: string;
  observaciones: string;
}

export interface SubAreaConfig {
  id: AlmacenSubAreaId;
  titulo: string;
  subtitulo: string;
  funcionDocumento: string;
  flujoDiagrama: string;
  notaEspecial?: string;
  tiposMovimiento: OpcionTipoMovimiento[];
  origenesSugeridos: string[];
  destinosSugeridos: string[];
}

export interface ResultadoOperacion<T = undefined> {
  ok: boolean;
  codigoEstado: 200 | 400 | 403 | 404;
  mensaje: string;
  data?: T;
}

export const OPCIONES_TIPO_MOVIMIENTO: Record<TipoMovimientoAlmacen, OpcionTipoMovimiento> = {
  'ingreso-compra': {
    tipo: 'ingreso-compra',
    etiqueta: 'Ingreso por Orden de Compra',
    direccion: 'ingreso',
    prefijoDoc: 'OC',
    descripcion: 'Adquisición ejecutada por el área de Programación.',
    afectaStock: true,
  },
  'ingreso-pecosa': {
    tipo: 'ingreso-pecosa',
    etiqueta: 'Ingreso CENARES (PECOSA)',
    direccion: 'ingreso',
    prefijoDoc: 'PEC',
    descripcion: 'Envío proveniente de CENARES mediante PECOSA.',
    afectaStock: true,
  },
  'ingreso-transferencia': {
    tipo: 'ingreso-transferencia',
    etiqueta: 'Transferencia de otro Hospital',
    direccion: 'ingreso',
    prefijoDoc: 'TRF',
    descripcion: 'Abastecimiento adicional recibido por transferencia externa.',
    afectaStock: true,
  },
  'ingreso-externo': {
    tipo: 'ingreso-externo',
    etiqueta: 'Ingreso de Procedencia Externa',
    direccion: 'ingreso',
    prefijoDoc: 'EXT',
    descripcion: 'Ingreso directo de material de alto costo de origen externo.',
    afectaStock: true,
  },
  'ingreso-lote': {
    tipo: 'ingreso-lote',
    etiqueta: 'Ingreso de Nuevo Lote',
    direccion: 'ingreso',
    prefijoDoc: 'LOT',
    descripcion: 'Registro formal de un nuevo lote con su vencimiento y documento de respaldo.',
    afectaStock: true,
  },
  'salida-dispensacion': {
    tipo: 'salida-dispensacion',
    etiqueta: 'Salida a Farmacia Central / Dispensación',
    direccion: 'salida',
    prefijoDoc: 'SAL',
    descripcion: 'Abastecimiento hacia las farmacias de dispensación.',
    afectaStock: true,
  },
  'salida-oncologia': {
    tipo: 'salida-oncologia',
    etiqueta: 'Salida a Mezclas Oncológicas (Seguridad)',
    direccion: 'salida',
    prefijoDoc: 'SEG',
    descripcion: 'Abastecimiento de material de seguridad hacia UMO.',
    afectaStock: true,
  },
  'salida-operaciones': {
    tipo: 'salida-operaciones',
    etiqueta: 'Abastecimiento a Sala de Operaciones',
    direccion: 'salida',
    prefijoDoc: 'SOP',
    descripcion: 'Abastecimiento exclusivo hacia Farmacia de Sala de Operaciones.',
    afectaStock: true,
  },
  'devolucion-vencimiento': {
    tipo: 'devolucion-vencimiento',
    etiqueta: 'Devolución por Vencimiento',
    direccion: 'ingreso',
    prefijoDoc: 'DEV',
    descripcion: 'Recepción de productos devueltos por próximo vencimiento desde Dispensación.',
    afectaStock: true,
  },
  'reingreso-sobrante': {
    tipo: 'reingreso-sobrante',
    etiqueta: 'Reingreso por Devolución / Sobrante',
    direccion: 'ingreso',
    prefijoDoc: 'REI',
    descripcion:
      'Reingreso trazable de sobrantes devueltos por Medicina o sub-farmacias (reemplaza ajuste genérico).',
    afectaStock: true,
  },
  'salida-laboratorio': {
    tipo: 'salida-laboratorio',
    etiqueta: 'Consumo / Salida Interna de Laboratorio',
    direccion: 'salida',
    prefijoDoc: 'LAB',
    descripcion: 'Registro interno para elaboración del ICI independiente de Laboratorio.',
    afectaStock: true,
  },
  'modificacion-producto': {
    tipo: 'modificacion-producto',
    etiqueta: 'Acta de Modificación de Ficha',
    direccion: 'neutro',
    prefijoDoc: 'MOD',
    descripcion: 'Registro documentado de edición de datos maestros del producto.',
    afectaStock: false,
  },
  'cambio-estado': {
    tipo: 'cambio-estado',
    etiqueta: 'Acta de Cambio de Estado (Activo / Inactivo)',
    direccion: 'neutro',
    prefijoDoc: 'EST',
    descripcion: 'Registro documentado de baja temporal o reactivación del producto.',
    afectaStock: false,
  },
};

export const CONFIG_SUBAREAS: Record<AlmacenSubAreaId, SubAreaConfig> = {
  programacion: {
    id: 'programacion',
    titulo: 'Programación',
    subtitulo: 'Planificación de compras, lotes críticos, stock bajo y presupuesto',
    funcionDocumento:
      'Gestión de compras de medicamentos y material médico. Revisa el stock actual para identificar productos próximos a agotarse y evalúa el presupuesto disponible de Farmacia. Si existe disponibilidad presupuestal, genera el requerimiento y realiza la compra con una proyección de cobertura de hasta 3 meses.',
    flujoDiagrama:
      'Consulta stock transversal de Medicamentos y Material Médico para emitir requerimientos y órdenes de compra.',
    tiposMovimiento: [
      OPCIONES_TIPO_MOVIMIENTO['ingreso-compra'],
      OPCIONES_TIPO_MOVIMIENTO['ingreso-pecosa'],
    ],
    origenesSugeridos: ['Presupuesto Farmacia', 'Proveedores Externos'],
    destinosSugeridos: ['Material Médico', 'Medicamentos'],
  },
  'material-medico': {
    id: 'material-medico',
    titulo: 'Material Médico',
    subtitulo: 'Control por lotes, ingresos, salidas, órdenes de compra y PECOSA',
    funcionDocumento:
      'Gestión exclusiva de ingresos y salidas de material médico. Registra en el sistema las adquisiciones realizadas por Programación (generando la orden de compra correspondiente) y los envíos provenientes de CENARES mediante PECOSA.',
    flujoDiagrama:
      'Abastece a Farmacia Central y provee material de seguridad a la Unidad de Mezclas Oncológicas (UMO).',
    tiposMovimiento: [
      OPCIONES_TIPO_MOVIMIENTO['ingreso-compra'],
      OPCIONES_TIPO_MOVIMIENTO['ingreso-pecosa'],
      OPCIONES_TIPO_MOVIMIENTO['salida-dispensacion'],
      OPCIONES_TIPO_MOVIMIENTO['salida-oncologia'],
    ],
    origenesSugeridos: ['Programación (OC)', 'CENARES (PECOSA)'],
    destinosSugeridos: [
      'Farmacia Central (consultorio externo)',
      'Unidad de Mezclas Oncológicas (UMO)',
      'Farmacia de Emergencia',
      'Farmacia de Hospitalización',
    ],
  },
  medicamentos: {
    id: 'medicamentos',
    titulo: 'Medicamentos',
    subtitulo: 'Control por lotes (FEFO), CENARES y devoluciones por vencimiento',
    funcionDocumento:
      'Gestión exclusiva de ingresos y salidas de medicamentos. Registra en el sistema las compras ejecutadas por Programación y los abastecimientos enviados por CENARES mediante PECOSA.',
    flujoDiagrama:
      'Abastece a Farmacia Central (Dispensación) y recibe devoluciones por vencimiento.',
    tiposMovimiento: [
      OPCIONES_TIPO_MOVIMIENTO['ingreso-compra'],
      OPCIONES_TIPO_MOVIMIENTO['ingreso-pecosa'],
      OPCIONES_TIPO_MOVIMIENTO['salida-dispensacion'],
      OPCIONES_TIPO_MOVIMIENTO['devolucion-vencimiento'],
    ],
    origenesSugeridos: ['Programación (OC)', 'CENARES (PECOSA)', 'Farmacia Central'],
    destinosSugeridos: [
      'Farmacia Central (consultorio externo)',
      'Farmacia de Emergencia',
      'Farmacia de Hospitalización',
      'Zona de Cuarentena / Baja',
    ],
  },
  estrategias: {
    id: 'estrategias',
    titulo: 'Estrategias Sanitarias',
    subtitulo: 'Control por lotes fuera de Programación, CENARES y transferencias',
    funcionDocumento:
      'Gestión exclusiva de ingresos y salidas de medicamentos de estrategias sanitarias (fuera del flujo de Programación). Registra los ingresos enviados por CENARES mediante PECOSA y las transferencias recibidas de otros hospitales cuando se requiere abastecimiento adicional.',
    flujoDiagrama:
      'Abastece a Farmacia Central dentro del bloque de suministros de estrategias (registro en Galen).',
    notaEspecial: 'Opera fuera del flujo de compras de Programación.',
    tiposMovimiento: [
      OPCIONES_TIPO_MOVIMIENTO['ingreso-pecosa'],
      OPCIONES_TIPO_MOVIMIENTO['ingreso-transferencia'],
      OPCIONES_TIPO_MOVIMIENTO['salida-dispensacion'],
      OPCIONES_TIPO_MOVIMIENTO['devolucion-vencimiento'],
    ],
    origenesSugeridos: ['CENARES (PECOSA)', 'Transferencia Hospital Regional', 'DIRESA'],
    destinosSugeridos: ['Farmacia Central (Estrategia)', 'Consultorio TB / VIH / Inmunizaciones'],
  },
  'material-alto-costo': {
    id: 'material-alto-costo',
    titulo: 'Material de Alto Costo',
    subtitulo: 'Control por lotes externos, Sala de Operaciones y reingresos trazables',
    funcionDocumento:
      'Registro de ingresos de material de alto costo (de procedencia externa) y abastecimiento exclusivo hacia la Farmacia de Sala de Operaciones. Asimismo, gestiona la recepción y reingreso de medicamentos o insumos sobrantes devueltos por servicios como Medicina o por las distintas sub-farmacias.',
    flujoDiagrama: 'Abastece directamente y de forma exclusiva a Farmacia de Sala de Operaciones.',
    notaEspecial:
      'Mejora aplicada: los sobrantes se registran como "Reingreso por Devolución" trazable en lugar de ajuste genérico de inventario.',
    tiposMovimiento: [
      OPCIONES_TIPO_MOVIMIENTO['ingreso-externo'],
      OPCIONES_TIPO_MOVIMIENTO['salida-operaciones'],
      OPCIONES_TIPO_MOVIMIENTO['reingreso-sobrante'],
    ],
    origenesSugeridos: [
      'Proveedor Externo / Compra Directa',
      'Servicio de Medicina (Sobrante)',
      'Farmacia de Hospitalización (Devolución)',
      'Farmacia de Sala de Operaciones (Devolución)',
    ],
    destinosSugeridos: ['Farmacia de Sala de Operaciones'],
  },
  laboratorio: {
    id: 'laboratorio',
    titulo: 'Laboratorio',
    subtitulo: 'Autoabastecimiento por lotes integrado e ICI independiente',
    funcionDocumento:
      'Operaba de manera autónoma al no estar integrado al sistema. Ahora administra sus propios ingresos y salidas desde su rol, elaborando su Informe de Consumo Integrado (ICI) independiente para su posterior consolidación con el ICI general de Almacén.',
    flujoDiagrama: 'Se abastece a sí mismo y consolida su ICI con el área de Almacén.',
    notaEspecial: 'Integrado en este prototipo para cerrar la brecha señalada en el diagrama.',
    tiposMovimiento: [
      OPCIONES_TIPO_MOVIMIENTO['ingreso-compra'],
      OPCIONES_TIPO_MOVIMIENTO['ingreso-externo'],
      OPCIONES_TIPO_MOVIMIENTO['salida-laboratorio'],
    ],
    origenesSugeridos: ['Proveedor Reactivos / Diagnóstico', 'Compra Directa Laboratorio'],
    destinosSugeridos: ['Área Hematología', 'Área Bioquímica', 'Área Microbiología / Inmunología'],
  },
};
