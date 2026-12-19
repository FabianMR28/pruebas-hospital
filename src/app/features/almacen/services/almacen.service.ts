import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthRolesService } from '../../../core/auth/auth-roles.service';
import { AlmacenSubAreaId, NOMBRES_SUBAREAS } from '../../../core/auth/roles.model';
import {
  CONFIG_SUBAREAS,
  EstadoRequerimiento,
  EstadoStock,
  ItemInventario,
  MovimientoAlmacen,
  OPCIONES_TIPO_MOVIMIENTO,
  RequerimientoProgramacion,
  ResultadoOperacion,
  SubAreaConfig,
  TipoMovimientoAlmacen,
} from '../models/almacen.model';

const STORAGE_ITEMS_KEY = 'goysis_almacen_items_v1';
const STORAGE_MOVS_KEY = 'goysis_almacen_movs_v1';
const STORAGE_REQS_KEY = 'goysis_almacen_reqs_v1';

const PRESUPUESTO_ANUAL_FARMACIA = 185000;

const ITEMS_SEED: ItemInventario[] = [
  // Material Médico
  {
    id: 'mm-1',
    codigo: 'MM-0104',
    subAreaId: 'material-medico',
    nombre: 'Jeringa descartable 10 mL con aguja 21G',
    presentacion: 'Caja x 100 unid.',
    lote: 'JR-2026-A1',
    vencimiento: '2028-04-15',
    stock: 420,
    stockMinimo: 200,
    consumoMensual: 180,
    precioUnitario: 24.5,
    ubicacion: 'Estante A-02',
    fuente: 'Programación (OC)',
  },
  {
    id: 'mm-2',
    codigo: 'MM-0118',
    subAreaId: 'material-medico',
    nombre: 'Guantes quirúrgicos estériles N° 7.5',
    presentacion: 'Caja x 50 pares',
    lote: 'GQ-2025-88',
    vencimiento: '2027-02-28',
    stock: 85,
    stockMinimo: 120,
    consumoMensual: 95,
    precioUnitario: 38.0,
    ubicacion: 'Estante A-05',
    fuente: 'CENARES (PECOSA)',
  },
  {
    id: 'mm-3',
    codigo: 'MM-0203',
    subAreaId: 'material-medico',
    nombre: 'Equipo de venoclisis microgotero',
    presentacion: 'Paquete x 25 unid.',
    lote: 'VN-2026-14',
    vencimiento: '2027-11-30',
    stock: 260,
    stockMinimo: 150,
    consumoMensual: 110,
    precioUnitario: 31.2,
    ubicacion: 'Estante B-01',
    fuente: 'CENARES (PECOSA)',
  },
  {
    id: 'mm-4',
    codigo: 'MM-0309',
    subAreaId: 'material-medico',
    nombre: 'Respirador N95 / Kit EPP seguridad oncológica',
    presentacion: 'Caja x 20 unid.',
    lote: 'EP-2026-C2',
    vencimiento: '2027-09-10',
    stock: 44,
    stockMinimo: 60,
    consumoMensual: 40,
    precioUnitario: 62.0,
    ubicacion: 'Zona Seguridad S-01',
    fuente: 'Programación (OC)',
    observacion: 'Material de seguridad abastecido a Mezclas Oncológicas (UMO).',
  },
  // Medicamentos
  {
    id: 'med-1',
    codigo: 'MED-0410',
    subAreaId: 'medicamentos',
    nombre: 'Ceftriaxona 1 g polvo para inyección',
    presentacion: 'Frasco ampolla',
    lote: 'CF-2026-09',
    vencimiento: '2027-06-30',
    stock: 1150,
    stockMinimo: 500,
    consumoMensual: 460,
    precioUnitario: 4.8,
    ubicacion: 'Estante M-04',
    fuente: 'Programación (OC)',
  },
  {
    id: 'med-2',
    codigo: 'MED-0452',
    subAreaId: 'medicamentos',
    nombre: 'Omeprazol 40 mg inyectable',
    presentacion: 'Frasco ampolla',
    lote: 'OM-2025-51',
    vencimiento: '2027-01-20',
    stock: 180,
    stockMinimo: 250,
    consumoMensual: 220,
    precioUnitario: 6.2,
    ubicacion: 'Estante M-07',
    fuente: 'CENARES (PECOSA)',
    observacion: 'Próximo a vencer; coordinar rotación con Farmacia Central.',
  },
  {
    id: 'med-3',
    codigo: 'MED-0501',
    subAreaId: 'medicamentos',
    nombre: 'Paracetamol 500 mg tableta',
    presentacion: 'Blíster x 100 tab.',
    lote: 'PC-2026-22',
    vencimiento: '2028-08-12',
    stock: 740,
    stockMinimo: 300,
    consumoMensual: 290,
    precioUnitario: 7.5,
    ubicacion: 'Estante M-01',
    fuente: 'CENARES (PECOSA)',
  },
  {
    id: 'med-4',
    codigo: 'MED-0615',
    subAreaId: 'medicamentos',
    nombre: 'Meropenem 1 g polvo para solución IV',
    presentacion: 'Frasco ampolla',
    lote: 'MR-2026-03',
    vencimiento: '2027-10-05',
    stock: 92,
    stockMinimo: 140,
    consumoMensual: 115,
    precioUnitario: 18.9,
    ubicacion: 'Zona Controlados C-02',
    fuente: 'Programación (OC)',
  },
  // Estrategias Sanitarias
  {
    id: 'est-1',
    codigo: 'EST-0012',
    subAreaId: 'estrategias',
    nombre: 'Isoniazida + Rifampicina 150/300 mg (TB)',
    presentacion: 'Caja tratamiento x 60 tab.',
    lote: 'TB-2026-17',
    vencimiento: '2027-12-31',
    stock: 160,
    stockMinimo: 80,
    consumoMensual: 55,
    precioUnitario: 0,
    ubicacion: 'Estrategia TB-01',
    fuente: 'CENARES (PECOSA)',
    observacion: 'Distribución gratuita — fuera de Programación.',
  },
  {
    id: 'est-2',
    codigo: 'EST-0028',
    subAreaId: 'estrategias',
    nombre: 'Tenofovir / Emtricitabina / Efavirenz (VIH)',
    presentacion: 'Frasco x 30 tab.',
    lote: 'VH-2026-04',
    vencimiento: '2027-07-18',
    stock: 72,
    stockMinimo: 90,
    consumoMensual: 65,
    precioUnitario: 0,
    ubicacion: 'Estrategia VIH-02',
    fuente: 'Transferencia Hospital Regional',
  },
  {
    id: 'est-3',
    codigo: 'EST-0041',
    subAreaId: 'estrategias',
    nombre: 'Vacuna Influenza Adulto estacional',
    presentacion: 'Vial multidosis (10 dosis)',
    lote: 'IN-2026-F3',
    vencimiento: '2027-01-30',
    stock: 38,
    stockMinimo: 30,
    consumoMensual: 25,
    precioUnitario: 0,
    ubicacion: 'Cadena de Frío CF-01',
    fuente: 'CENARES (PECOSA)',
  },
  // Material de Alto Costo
  {
    id: 'ac-1',
    codigo: 'AC-0901',
    subAreaId: 'material-alto-costo',
    nombre: 'Stent coronario liberador de everolimus 3.0x18 mm',
    presentacion: 'Unidad estéril',
    lote: 'ST-2026-77',
    vencimiento: '2028-02-20',
    stock: 11,
    stockMinimo: 6,
    consumoMensual: 5,
    precioUnitario: 2450.0,
    ubicacion: 'Bóveda Alto Costo B-01',
    fuente: 'Proveedor Externo',
  },
  {
    id: 'ac-2',
    codigo: 'AC-0914',
    subAreaId: 'material-alto-costo',
    nombre: 'Prótesis total de cadera cementada titanio',
    presentacion: 'Set completo',
    lote: 'PC-2026-12',
    vencimiento: '2029-05-01',
    stock: 4,
    stockMinimo: 5,
    consumoMensual: 3,
    precioUnitario: 4800.0,
    ubicacion: 'Bóveda Alto Costo B-03',
    fuente: 'Proveedor Externo',
  },
  {
    id: 'ac-3',
    codigo: 'AC-0922',
    subAreaId: 'material-alto-costo',
    nombre: 'Malla quirúrgica de polipropileno 30x30 cm',
    presentacion: 'Unidad estéril',
    lote: 'MQ-2026-39',
    vencimiento: '2028-06-15',
    stock: 19,
    stockMinimo: 10,
    consumoMensual: 8,
    precioUnitario: 390.0,
    ubicacion: 'Bóveda Alto Costo B-02',
    fuente: 'Reingreso Sala de Operaciones',
  },
  // Laboratorio
  {
    id: 'lab-1',
    codigo: 'LAB-0102',
    subAreaId: 'laboratorio',
    nombre: 'Reactivo diluyente para hemograma automatizado',
    presentacion: 'Galón x 20 L',
    lote: 'RH-2026-11',
    vencimiento: '2027-08-22',
    stock: 18,
    stockMinimo: 10,
    consumoMensual: 7,
    precioUnitario: 215.0,
    ubicacion: 'Almacén Lab L-01',
    fuente: 'Compra Directa Laboratorio',
  },
  {
    id: 'lab-2',
    codigo: 'LAB-0148',
    subAreaId: 'laboratorio',
    nombre: 'Tubos al vacío con EDTA K3 tapa lila 4 mL',
    presentacion: 'Gradilla x 100 unid.',
    lote: 'TB-2026-64',
    vencimiento: '2027-12-01',
    stock: 34,
    stockMinimo: 40,
    consumoMensual: 32,
    precioUnitario: 42.0,
    ubicacion: 'Almacén Lab L-03',
    fuente: 'Compra Directa Laboratorio',
  },
  {
    id: 'lab-3',
    codigo: 'LAB-0210',
    subAreaId: 'laboratorio',
    nombre: 'Kit prueba rápida Dengue NS1 / IgG / IgM',
    presentacion: 'Caja x 25 pruebas',
    lote: 'DG-2026-08',
    vencimiento: '2027-03-14',
    stock: 22,
    stockMinimo: 15,
    consumoMensual: 12,
    precioUnitario: 145.0,
    ubicacion: 'Almacén Lab L-05',
    fuente: 'Compra Directa Laboratorio',
  },
];

const MOVS_SEED: MovimientoAlmacen[] = [
  {
    id: 'mov-1',
    codigoDocumento: 'PEC-2026-0041',
    fechaHora: '2026-12-16T09:20:00',
    subAreaId: 'material-medico',
    tipo: 'ingreso-pecosa',
    tipoEtiqueta: 'Ingreso CENARES (PECOSA)',
    direccion: 'ingreso',
    itemId: 'mm-3',
    itemCodigo: 'MM-0203',
    itemNombre: 'Equipo de venoclisis microgotero',
    cantidad: 120,
    origen: 'CENARES (PECOSA)',
    destino: 'Almacén Material Médico',
    documentoReferencia: 'PECOSA N° 0041-2026-CENARES',
    observaciones: 'Recepción conforme con acta de verificación.',
    usuarioNombre: 'QF. Lucía Mendoza',
    usuarioRol: 'Encargado de Material Médico',
  },
  {
    id: 'mov-2',
    codigoDocumento: 'SEG-2026-0014',
    fechaHora: '2026-12-17T11:05:00',
    subAreaId: 'material-medico',
    tipo: 'salida-oncologia',
    tipoEtiqueta: 'Salida a Mezclas Oncológicas (Seguridad)',
    direccion: 'salida',
    itemId: 'mm-4',
    itemCodigo: 'MM-0309',
    itemNombre: 'Respirador N95 / Kit EPP seguridad oncológica',
    cantidad: 16,
    origen: 'Almacén Material Médico',
    destino: 'Unidad de Mezclas Oncológicas (UMO)',
    documentoReferencia: 'REQ-UMO-019',
    observaciones: 'Dotación semanal de material de bioseguridad.',
    usuarioNombre: 'QF. Lucía Mendoza',
    usuarioRol: 'Encargado de Material Médico',
  },
  {
    id: 'mov-3',
    codigoDocumento: 'OC-2026-0028',
    fechaHora: '2026-12-15T14:40:00',
    subAreaId: 'medicamentos',
    tipo: 'ingreso-compra',
    tipoEtiqueta: 'Ingreso por Orden de Compra',
    direccion: 'ingreso',
    itemId: 'med-1',
    itemCodigo: 'MED-0410',
    itemNombre: 'Ceftriaxona 1 g polvo para inyección',
    cantidad: 500,
    origen: 'Programación (OC)',
    destino: 'Almacén Medicamentos',
    documentoReferencia: 'O.C. N° 0028-2026',
    observaciones: 'Compra trimestral ejecutada desde Programación.',
    usuarioNombre: 'QF. Raúl Herrera',
    usuarioRol: 'Encargado de Medicamentos',
  },
  {
    id: 'mov-4',
    codigoDocumento: 'DEV-2026-0007',
    fechaHora: '2026-12-17T16:15:00',
    subAreaId: 'medicamentos',
    tipo: 'devolucion-vencimiento',
    tipoEtiqueta: 'Devolución por Vencimiento',
    direccion: 'ingreso',
    itemId: 'med-2',
    itemCodigo: 'MED-0452',
    itemNombre: 'Omeprazol 40 mg inyectable',
    cantidad: 25,
    origen: 'Farmacia Central',
    destino: 'Zona de Cuarentena / Almacén',
    documentoReferencia: 'ACTA-DEV-007',
    observaciones: 'Lote próximo a vencer devuelto para gestión de canje.',
    usuarioNombre: 'QF. Raúl Herrera',
    usuarioRol: 'Encargado de Medicamentos',
  },
  {
    id: 'mov-5',
    codigoDocumento: 'TRF-2026-0011',
    fechaHora: '2026-12-14T10:00:00',
    subAreaId: 'estrategias',
    tipo: 'ingreso-transferencia',
    tipoEtiqueta: 'Transferencia de otro Hospital',
    direccion: 'ingreso',
    itemId: 'est-2',
    itemCodigo: 'EST-0028',
    itemNombre: 'Tenofovir / Emtricitabina / Efavirenz (VIH)',
    cantidad: 30,
    origen: 'Transferencia Hospital Regional',
    destino: 'Estrategia VIH-02',
    documentoReferencia: 'GUIA-TRF-088',
    observaciones: 'Abastecimiento adicional fuera de Programación.',
    usuarioNombre: 'QF. Valeria Torres',
    usuarioRol: 'Encargado de Estrategias Sanitarias',
  },
  {
    id: 'mov-6',
    codigoDocumento: 'SOP-2026-0033',
    fechaHora: '2026-12-17T08:15:00',
    subAreaId: 'material-alto-costo',
    tipo: 'salida-operaciones',
    tipoEtiqueta: 'Abastecimiento a Sala de Operaciones',
    direccion: 'salida',
    itemId: 'ac-1',
    itemCodigo: 'AC-0901',
    itemNombre: 'Stent coronario liberador de everolimus 3.0x18 mm',
    cantidad: 2,
    origen: 'Bóveda Alto Costo',
    destino: 'Farmacia de Sala de Operaciones',
    documentoReferencia: 'PROG-QX-405',
    observaciones: 'Entrega exclusiva a personal asistencial de quirófano.',
    usuarioNombre: 'QF. Marco Salazar',
    usuarioRol: 'Encargado de Material de Alto Costo',
  },
  {
    id: 'mov-7',
    codigoDocumento: 'REI-2026-0009',
    fechaHora: '2026-12-17T17:30:00',
    subAreaId: 'material-alto-costo',
    tipo: 'reingreso-sobrante',
    tipoEtiqueta: 'Reingreso por Devolución / Sobrante',
    direccion: 'ingreso',
    itemId: 'ac-3',
    itemCodigo: 'AC-0922',
    itemNombre: 'Malla quirúrgica de polipropileno 30x30 cm',
    cantidad: 2,
    origen: 'Servicio de Medicina (Sobrante)',
    destino: 'Bóveda Alto Costo B-02',
    documentoReferencia: 'DEV-MED-012',
    observaciones: 'Empaque sellado e íntegro; reingresado con trazabilidad.',
    usuarioNombre: 'QF. Marco Salazar',
    usuarioRol: 'Encargado de Material de Alto Costo',
  },
  {
    id: 'mov-8',
    codigoDocumento: 'LAB-2026-0019',
    fechaHora: '2026-12-16T15:05:00',
    subAreaId: 'laboratorio',
    tipo: 'salida-laboratorio',
    tipoEtiqueta: 'Consumo / Salida Interna de Laboratorio',
    direccion: 'salida',
    itemId: 'lab-1',
    itemCodigo: 'LAB-0102',
    itemNombre: 'Reactivo diluyente para hemograma automatizado',
    cantidad: 3,
    origen: 'Almacén Lab L-01',
    destino: 'Área Hematología',
    documentoReferencia: 'ICI-LAB-DIC',
    observaciones: 'Consumo registrado para consolidación del ICI general.',
    usuarioNombre: 'TM. Elena Vargas',
    usuarioRol: 'Encargado de Laboratorio',
  },
];

const REQS_SEED: RequerimientoProgramacion[] = [
  {
    id: 'req-1',
    codigo: 'REQ-2026-0012',
    fecha: '2026-12-15',
    subAreaDestino: 'material-medico',
    itemNombre: 'Guantes quirúrgicos estériles N° 7.5',
    presentacion: 'Caja x 50 pares',
    stockActual: 85,
    consumoMensual: 95,
    mesesCobertura: 3,
    cantidadSugerida: 200,
    precioUnitario: 38.0,
    montoEstimado: 7600,
    estado: 'aprobado',
    creadoPor: 'Lic. Diego Paredes',
    usuarioRol: 'Encargado de Programación',
    observaciones: 'Cobertura proyectada a 3 meses dentro de techo presupuestal.',
  },
  {
    id: 'req-2',
    codigo: 'REQ-2026-0013',
    fecha: '2026-12-16',
    subAreaDestino: 'medicamentos',
    itemNombre: 'Meropenem 1 g polvo para solución IV',
    presentacion: 'Frasco ampolla',
    stockActual: 92,
    consumoMensual: 115,
    mesesCobertura: 3,
    cantidadSugerida: 253,
    precioUnitario: 18.9,
    montoEstimado: 4781.7,
    estado: 'borrador',
    creadoPor: 'Lic. Diego Paredes',
    usuarioRol: 'Encargado de Programación',
    observaciones: 'Stock debajo del mínimo de seguridad; pendiente validar presupuesto.',
  },
  {
    id: 'req-3',
    codigo: 'REQ-2026-0014',
    fecha: '2026-12-17',
    subAreaDestino: 'medicamentos',
    itemNombre: 'Omeprazol 40 mg inyectable',
    presentacion: 'Frasco ampolla',
    stockActual: 180,
    consumoMensual: 220,
    mesesCobertura: 2,
    cantidadSugerida: 260,
    precioUnitario: 6.2,
    montoEstimado: 1612.0,
    estado: 'ejecutado',
    creadoPor: 'Lic. Diego Paredes',
    usuarioRol: 'Encargado de Programación',
    observaciones: 'Orden de compra enviada a Almacén de Medicamentos.',
  },
];

@Injectable({
  providedIn: 'root',
})
export class AlmacenService {
  private readonly authRoles = inject(AuthRolesService);

  private readonly _items = signal<ItemInventario[]>(
    this.cargarStorage<ItemInventario[]>(STORAGE_ITEMS_KEY, ITEMS_SEED),
  );
  private readonly _movimientos = signal<MovimientoAlmacen[]>(
    this.cargarStorage<MovimientoAlmacen[]>(STORAGE_MOVS_KEY, MOVS_SEED),
  );
  private readonly _requerimientos = signal<RequerimientoProgramacion[]>(
    this.cargarStorage<RequerimientoProgramacion[]>(STORAGE_REQS_KEY, REQS_SEED),
  );

  readonly items = this._items.asReadonly();
  readonly movimientos = this._movimientos.asReadonly();
  readonly requerimientos = this._requerimientos.asReadonly();
  readonly presupuestoAnual = PRESUPUESTO_ANUAL_FARMACIA;

  readonly montoComprometidoProgramacion = computed<number>(() =>
    this._requerimientos().reduce((acc, r) => acc + r.montoEstimado, 0),
  );

  readonly presupuestoDisponible = computed<number>(() =>
    Math.max(0, this.presupuestoAnual - this.montoComprometidoProgramacion()),
  );

  obtenerConfigSubArea(subAreaId: AlmacenSubAreaId): SubAreaConfig {
    return CONFIG_SUBAREAS[subAreaId];
  }

  obtenerItemsPorSubArea(subAreaId: AlmacenSubAreaId): ItemInventario[] {
    if (subAreaId === 'programacion') {
      // Programación revisa el stock de Medicamentos y Material Médico para planificar compras.
      return this._items().filter(
        (i) => i.subAreaId === 'material-medico' || i.subAreaId === 'medicamentos',
      );
    }
    return this._items().filter((i) => i.subAreaId === subAreaId);
  }

  obtenerMovimientosPorSubArea(subAreaId: AlmacenSubAreaId): MovimientoAlmacen[] {
    const lista =
      subAreaId === 'programacion'
        ? this._movimientos().filter(
            (m) => m.tipo === 'ingreso-compra' || m.tipo === 'ingreso-pecosa',
          )
        : this._movimientos().filter((m) => m.subAreaId === subAreaId);
    return [...lista].sort((a, b) => b.fechaHora.localeCompare(a.fechaHora));
  }

  evaluarEstadoStock(item: ItemInventario): EstadoStock {
    const diasParaVencer = this.calcularDiasParaVencer(item.vencimiento);
    if (diasParaVencer <= 60) return 'por-vencer';
    if (item.stock <= Math.floor(item.stockMinimo * 0.6)) return 'critico';
    if (item.stock < item.stockMinimo) return 'bajo';
    return 'disponible';
  }

  etiquetaEstadoStock(estado: EstadoStock): string {
    switch (estado) {
      case 'disponible':
        return 'Disponible';
      case 'bajo':
        return 'Stock bajo';
      case 'critico':
        return 'Crítico';
      case 'por-vencer':
        return 'Por vencer';
    }
  }

  private calcularDiasParaVencer(fechaIso: string): number {
    const hoy = new Date('2026-12-18T00:00:00');
    const vence = new Date(`${fechaIso}T00:00:00`);
    const diffMs = vence.getTime() - hoy.getTime();
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  }

  private validarPermisoEdicion<T>(subAreaId: AlmacenSubAreaId): ResultadoOperacion<T> | null {
    if (this.authRoles.puedeEditarSubArea(subAreaId)) {
      return null;
    }
    const rol = this.authRoles.rolActivo();
    const area = NOMBRES_SUBAREAS[subAreaId];
    return {
      ok: false,
      codigoEstado: 403,
      mensaje: `Acceso denegado (403): tu rol "${rol.nombre}" tiene permiso solo de lectura en ${area}.`,
    };
  }

  agregarItem(
    subAreaId: AlmacenSubAreaId,
    payload: Omit<ItemInventario, 'id' | 'subAreaId'>,
  ): ResultadoOperacion<ItemInventario> {
    const denegado = this.validarPermisoEdicion<ItemInventario>(subAreaId);
    if (denegado) return denegado;

    if (!payload.nombre.trim() || !payload.codigo.trim()) {
      return {
        ok: false,
        codigoEstado: 400,
        mensaje: 'El código y el nombre del producto son obligatorios.',
      };
    }

    const nuevo: ItemInventario = {
      ...payload,
      id: `item-${Date.now()}`,
      subAreaId,
      codigo: payload.codigo.trim().toUpperCase(),
      nombre: payload.nombre.trim(),
      presentacion: payload.presentacion.trim() || 'Unidad',
      lote: payload.lote.trim().toUpperCase() || 'SIN-LOTE',
      ubicacion: payload.ubicacion.trim() || 'Por asignar',
      fuente: payload.fuente.trim() || 'Registro manual',
      stock: Math.max(0, Number(payload.stock) || 0),
      stockMinimo: Math.max(0, Number(payload.stockMinimo) || 0),
      consumoMensual: Math.max(0, Number(payload.consumoMensual) || 0),
      precioUnitario: Math.max(0, Number(payload.precioUnitario) || 0),
    };

    const actualizados = [nuevo, ...this._items()];
    this._items.set(actualizados);
    this.guardarStorage(STORAGE_ITEMS_KEY, actualizados);

    return {
      ok: true,
      codigoEstado: 200,
      mensaje: `Producto "${nuevo.nombre}" registrado en ${NOMBRES_SUBAREAS[subAreaId]}.`,
      data: nuevo,
    };
  }

  editarItem(
    subAreaId: AlmacenSubAreaId,
    itemId: string,
    cambios: Partial<Omit<ItemInventario, 'id' | 'subAreaId'>>,
  ): ResultadoOperacion<ItemInventario> {
    const denegado = this.validarPermisoEdicion<ItemInventario>(subAreaId);
    if (denegado) return denegado;

    const actual = this._items();
    const existente = actual.find((i) => i.id === itemId && i.subAreaId === subAreaId);
    if (!existente) {
      return {
        ok: false,
        codigoEstado: 404,
        mensaje: 'No se encontró el producto en esta sub-área.',
      };
    }

    const editado: ItemInventario = {
      ...existente,
      ...cambios,
      stock: cambios.stock !== undefined ? Math.max(0, Number(cambios.stock) || 0) : existente.stock,
      stockMinimo:
        cambios.stockMinimo !== undefined
          ? Math.max(0, Number(cambios.stockMinimo) || 0)
          : existente.stockMinimo,
      consumoMensual:
        cambios.consumoMensual !== undefined
          ? Math.max(0, Number(cambios.consumoMensual) || 0)
          : existente.consumoMensual,
      precioUnitario:
        cambios.precioUnitario !== undefined
          ? Math.max(0, Number(cambios.precioUnitario) || 0)
          : existente.precioUnitario,
    };

    const actualizados = actual.map((i) => (i.id === itemId ? editado : i));
    this._items.set(actualizados);
    this.guardarStorage(STORAGE_ITEMS_KEY, actualizados);

    return {
      ok: true,
      codigoEstado: 200,
      mensaje: `Producto "${editado.nombre}" actualizado correctamente.`,
      data: editado,
    };
  }

  registrarMovimiento(payload: {
    subAreaId: AlmacenSubAreaId;
    itemId: string;
    tipo: TipoMovimientoAlmacen;
    cantidad: number;
    origen: string;
    destino: string;
    documentoReferencia: string;
    observaciones: string;
  }): ResultadoOperacion<MovimientoAlmacen> {
    const denegado = this.validarPermisoEdicion<MovimientoAlmacen>(payload.subAreaId);
    if (denegado) return denegado;

    const cantidad = Math.floor(Number(payload.cantidad) || 0);
    if (cantidad <= 0) {
      return {
        ok: false,
        codigoEstado: 400,
        mensaje: 'La cantidad debe ser un número entero mayor a 0.',
      };
    }

    const item = this._items().find((i) => i.id === payload.itemId);
    if (!item) {
      return {
        ok: false,
        codigoEstado: 404,
        mensaje: 'El producto seleccionado no existe.',
      };
    }

    if (payload.subAreaId !== 'programacion' && item.subAreaId !== payload.subAreaId) {
      return {
        ok: false,
        codigoEstado: 403,
        mensaje: `Acceso denegado (403): el producto pertenece a ${NOMBRES_SUBAREAS[item.subAreaId]}, no a ${NOMBRES_SUBAREAS[payload.subAreaId]}.`,
      };
    }

    const opcion = OPCIONES_TIPO_MOVIMIENTO[payload.tipo];
    if (opcion.direccion === 'salida' && item.stock < cantidad) {
      return {
        ok: false,
        codigoEstado: 400,
        mensaje: `Stock insuficiente. Disponible: ${item.stock} unid., solicitado: ${cantidad} unid.`,
      };
    }

    const nuevoStock =
      opcion.direccion === 'ingreso' ? item.stock + cantidad : item.stock - cantidad;

    const itemsActualizados = this._items().map((i) =>
      i.id === item.id ? { ...i, stock: nuevoStock } : i,
    );
    this._items.set(itemsActualizados);
    this.guardarStorage(STORAGE_ITEMS_KEY, itemsActualizados);

    const rol = this.authRoles.rolActivo();
    const correlativo = String(this._movimientos().length + 1).padStart(4, '0');
    const movimiento: MovimientoAlmacen = {
      id: `mov-${Date.now()}`,
      codigoDocumento: `${opcion.prefijoDoc}-2026-${correlativo}`,
      fechaHora: new Date().toISOString(),
      subAreaId: payload.subAreaId,
      tipo: payload.tipo,
      tipoEtiqueta: opcion.etiqueta,
      direccion: opcion.direccion,
      itemId: item.id,
      itemCodigo: item.codigo,
      itemNombre: item.nombre,
      cantidad,
      origen: payload.origen.trim() || NOMBRES_SUBAREAS[payload.subAreaId],
      destino: payload.destino.trim() || NOMBRES_SUBAREAS[payload.subAreaId],
      documentoReferencia: payload.documentoReferencia.trim() || 'Sin referencia externa',
      observaciones: payload.observaciones.trim() || 'Registrado desde módulo de Almacén.',
      usuarioNombre: rol.usuarioEjemplo,
      usuarioRol: rol.nombre,
    };

    const movsActualizados = [movimiento, ...this._movimientos()];
    this._movimientos.set(movsActualizados);
    this.guardarStorage(STORAGE_MOVS_KEY, movsActualizados);

    return {
      ok: true,
      codigoEstado: 200,
      mensaje: `Movimiento registrado. Documento generado: ${movimiento.codigoDocumento}.`,
      data: movimiento,
    };
  }

  crearRequerimiento(payload: {
    subAreaDestino: 'material-medico' | 'medicamentos';
    itemNombre: string;
    presentacion: string;
    stockActual: number;
    consumoMensual: number;
    mesesCobertura: number;
    precioUnitario: number;
    observaciones: string;
  }): ResultadoOperacion<RequerimientoProgramacion> {
    const denegado = this.validarPermisoEdicion<RequerimientoProgramacion>('programacion');
    if (denegado) return denegado;

    const meses = Math.min(3, Math.max(1, Math.floor(Number(payload.mesesCobertura) || 1)));
    const stockActual = Math.max(0, Math.floor(Number(payload.stockActual) || 0));
    const consumoMensual = Math.max(1, Math.floor(Number(payload.consumoMensual) || 1));
    const precioUnitario = Math.max(0, Number(payload.precioUnitario) || 0);
    const cantidadSugerida = Math.max(0, consumoMensual * meses - stockActual);
    const montoEstimado = Number((cantidadSugerida * precioUnitario).toFixed(2));

    if (!payload.itemNombre.trim()) {
      return {
        ok: false,
        codigoEstado: 400,
        mensaje: 'Ingresa el nombre del producto requerido.',
      };
    }

    if (montoEstimado > this.presupuestoDisponible()) {
      return {
        ok: false,
        codigoEstado: 400,
        mensaje: `El monto estimado (S/ ${montoEstimado.toFixed(2)}) supera el presupuesto disponible (S/ ${this.presupuestoDisponible().toFixed(2)}).`,
      };
    }

    const rol = this.authRoles.rolActivo();
    const correlativo = String(this._requerimientos().length + 12).padStart(4, '0');
    const nuevo: RequerimientoProgramacion = {
      id: `req-${Date.now()}`,
      codigo: `REQ-2026-${correlativo}`,
      fecha: new Date().toISOString().slice(0, 10),
      subAreaDestino: payload.subAreaDestino,
      itemNombre: payload.itemNombre.trim(),
      presentacion: payload.presentacion.trim() || 'Unidad',
      stockActual,
      consumoMensual,
      mesesCobertura: meses,
      cantidadSugerida,
      precioUnitario,
      montoEstimado,
      estado: 'borrador',
      creadoPor: rol.usuarioEjemplo,
      usuarioRol: rol.nombre,
      observaciones:
        payload.observaciones.trim() || `Proyección de compra con cobertura de ${meses} mes(es).`,
    };

    const actualizados = [nuevo, ...this._requerimientos()];
    this._requerimientos.set(actualizados);
    this.guardarStorage(STORAGE_REQS_KEY, actualizados);

    return {
      ok: true,
      codigoEstado: 200,
      mensaje: `Requerimiento ${nuevo.codigo} generado (cobertura ${meses} mes/es).`,
      data: nuevo,
    };
  }

  cambiarEstadoRequerimiento(
    reqId: string,
    estado: EstadoRequerimiento,
  ): ResultadoOperacion<RequerimientoProgramacion> {
    const denegado = this.validarPermisoEdicion<RequerimientoProgramacion>('programacion');
    if (denegado) return denegado;

    const existe = this._requerimientos().find((r) => r.id === reqId);
    if (!existe) {
      return { ok: false, codigoEstado: 404, mensaje: 'Requerimiento no encontrado.' };
    }

    const editado: RequerimientoProgramacion = { ...existe, estado };
    const actualizados = this._requerimientos().map((r) => (r.id === reqId ? editado : r));
    this._requerimientos.set(actualizados);
    this.guardarStorage(STORAGE_REQS_KEY, actualizados);

    return {
      ok: true,
      codigoEstado: 200,
      mensaje: `Requerimiento ${editado.codigo} actualizado a "${estado.toUpperCase()}".`,
      data: editado,
    };
  }

  exportarInventarioCsv(subAreaId: AlmacenSubAreaId): void {
    const items = this.obtenerItemsPorSubArea(subAreaId);
    const encabezado = [
      'Código',
      'Sub-área',
      'Producto',
      'Presentación',
      'Lote',
      'Vencimiento',
      'Stock Actual',
      'Stock Mínimo',
      'Consumo Mensual',
      'Precio Unit. (S/)',
      'Estado',
      'Ubicación',
      'Fuente',
    ];
    const filas = items.map((i) => [
      i.codigo,
      NOMBRES_SUBAREAS[i.subAreaId],
      i.nombre,
      i.presentacion,
      i.lote,
      i.vencimiento,
      String(i.stock),
      String(i.stockMinimo),
      String(i.consumoMensual),
      i.precioUnitario.toFixed(2),
      this.etiquetaEstadoStock(this.evaluarEstadoStock(i)),
      i.ubicacion,
      i.fuente,
    ]);
    this.descargarCsv(`inventario_${subAreaId}.csv`, encabezado, filas);
  }

  exportarMovimientosCsv(subAreaId: AlmacenSubAreaId | 'consolidado'): void {
    const movs =
      subAreaId === 'consolidado'
        ? [...this._movimientos()].sort((a, b) => b.fechaHora.localeCompare(a.fechaHora))
        : this.obtenerMovimientosPorSubArea(subAreaId);
    const encabezado = [
      'Documento',
      'Fecha y Hora',
      'Sub-área',
      'Tipo de Movimiento',
      'Dirección',
      'Código Producto',
      'Producto',
      'Cantidad',
      'Origen',
      'Destino',
      'Referencia',
      'Responsable',
      'Rol',
      'Observaciones',
    ];
    const filas = movs.map((m) => [
      m.codigoDocumento,
      m.fechaHora,
      NOMBRES_SUBAREAS[m.subAreaId],
      m.tipoEtiqueta,
      m.direccion.toUpperCase(),
      m.itemCodigo,
      m.itemNombre,
      String(m.cantidad),
      m.origen,
      m.destino,
      m.documentoReferencia,
      m.usuarioNombre,
      m.usuarioRol,
      m.observaciones,
    ]);
    const nombre =
      subAreaId === 'consolidado'
        ? 'ICI_general_almacen_consolidado.csv'
        : `movimientos_ICI_${subAreaId}.csv`;
    this.descargarCsv(nombre, encabezado, filas);
  }

  imprimirDocumentoMovimiento(mov: MovimientoAlmacen): void {
    const fecha = this.formatearFechaHora(mov.fechaHora);
    const html = `
      <div class="doc">
        <header>
          <div>
            <div class="brand">GoySIS · Servicio de Farmacia</div>
            <h1>Comprobante de Movimiento de Almacén</h1>
            <p class="sub">${this.escaparHtml(NOMBRES_SUBAREAS[mov.subAreaId])}</p>
          </div>
          <div class="code-box">
            <span>N° DOCUMENTO</span>
            <strong>${this.escaparHtml(mov.codigoDocumento)}</strong>
          </div>
        </header>
        <section class="grid">
          <div><label>Tipo de operación</label><p>${this.escaparHtml(mov.tipoEtiqueta)}</p></div>
          <div><label>Dirección</label><p>${mov.direccion === 'ingreso' ? 'INGRESO' : 'SALIDA'}</p></div>
          <div><label>Fecha y hora</label><p>${this.escaparHtml(fecha)}</p></div>
          <div><label>Doc. de referencia</label><p>${this.escaparHtml(mov.documentoReferencia)}</p></div>
          <div><label>Origen</label><p>${this.escaparHtml(mov.origen)}</p></div>
          <div><label>Destino</label><p>${this.escaparHtml(mov.destino)}</p></div>
        </section>
        <table>
          <thead><tr><th>Código</th><th>Descripción del Producto</th><th>Cantidad</th></tr></thead>
          <tbody>
            <tr>
              <td>${this.escaparHtml(mov.itemCodigo)}</td>
              <td>${this.escaparHtml(mov.itemNombre)}</td>
              <td><strong>${mov.cantidad}</strong></td>
            </tr>
          </tbody>
        </table>
        <div class="obs">
          <label>Observaciones</label>
          <p>${this.escaparHtml(mov.observaciones)}</p>
        </div>
        <div class="audit">
          <p><strong>Registrado por:</strong> ${this.escaparHtml(mov.usuarioNombre)} (${this.escaparHtml(mov.usuarioRol)})</p>
        </div>
        <footer>
          <div class="sig">Firma Responsable de Almacén</div>
          <div class="sig">Firma Recepción / Conformidad</div>
        </footer>
      </div>
    `;
    this.abrirVentanaImpresion(mov.codigoDocumento, html);
  }

  imprimirRequerimiento(req: RequerimientoProgramacion): void {
    const html = `
      <div class="doc">
        <header>
          <div>
            <div class="brand">GoySIS · Servicio de Farmacia</div>
            <h1>Requerimiento de Compra (Programación)</h1>
            <p class="sub">Destino: ${this.escaparHtml(NOMBRES_SUBAREAS[req.subAreaDestino])}</p>
          </div>
          <div class="code-box">
            <span>N° REQUERIMIENTO</span>
            <strong>${this.escaparHtml(req.codigo)}</strong>
          </div>
        </header>
        <section class="grid">
          <div><label>Fecha</label><p>${this.escaparHtml(req.fecha)}</p></div>
          <div><label>Estado</label><p>${this.escaparHtml(req.estado.toUpperCase())}</p></div>
          <div><label>Cobertura proyectada</label><p>${req.mesesCobertura} mes(es)</p></div>
          <div><label>Monto estimado</label><p>S/ ${req.montoEstimado.toFixed(2)}</p></div>
        </section>
        <table>
          <thead><tr><th>Producto</th><th>Stock Actual</th><th>Consumo Mensual</th><th>Cant. Sugerida</th><th>P. Unitario</th></tr></thead>
          <tbody>
            <tr>
              <td>${this.escaparHtml(req.itemNombre)}<br><small>${this.escaparHtml(req.presentacion)}</small></td>
              <td>${req.stockActual}</td>
              <td>${req.consumoMensual}</td>
              <td><strong>${req.cantidadSugerida}</strong></td>
              <td>S/ ${req.precioUnitario.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>
        <div class="obs">
          <label>Observaciones</label>
          <p>${this.escaparHtml(req.observaciones)}</p>
        </div>
        <div class="audit">
          <p><strong>Elaborado por:</strong> ${this.escaparHtml(req.creadoPor)} (${this.escaparHtml(req.usuarioRol)})</p>
        </div>
        <footer>
          <div class="sig">Firma Programación</div>
          <div class="sig">V° B° Jefatura de Farmacia</div>
        </footer>
      </div>
    `;
    this.abrirVentanaImpresion(req.codigo, html);
  }

  formatearFechaHora(iso: string): string {
    const fecha = new Date(iso);
    if (Number.isNaN(fecha.getTime())) return iso;
    return fecha.toLocaleString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  restablecerDatosDemo(): void {
    this._items.set(ITEMS_SEED);
    this._movimientos.set(MOVS_SEED);
    this._requerimientos.set(REQS_SEED);
    this.guardarStorage(STORAGE_ITEMS_KEY, ITEMS_SEED);
    this.guardarStorage(STORAGE_MOVS_KEY, MOVS_SEED);
    this.guardarStorage(STORAGE_REQS_KEY, REQS_SEED);
  }

  private descargarCsv(nombreArchivo: string, encabezado: string[], filas: string[][]): void {
    const escaparCelda = (val: string): string => `"${String(val).replaceAll('"', '""')}"`;
    const lineas = [encabezado, ...filas].map((fila) => fila.map(escaparCelda).join(';'));
    const contenido = `\uFEFF${lineas.join('\r\n')}`;
    const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = nombreArchivo;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  private abrirVentanaImpresion(titulo: string, cuerpoHtml: string): void {
    const win = window.open('', '_blank', 'width=860,height=720');
    if (!win) return;
    win.document.open();
    win.document.write(`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${this.escaparHtml(titulo)} - GoySIS</title>
  <style>
    * { box-sizing: border-box; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
    body { margin: 0; padding: 32px; color: #0f172a; background: #fff; }
    .doc { max-width: 780px; margin: 0 auto; border: 1px solid #cbd5e1; border-radius: 12px; padding: 28px; }
    header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #8c1d3d; padding-bottom: 16px; margin-bottom: 20px; }
    .brand { font-size: 12px; font-weight: 700; color: #8c1d3d; text-transform: uppercase; letter-spacing: 0.08em; }
    h1 { font-size: 20px; margin: 4px 0; }
    .sub { margin: 0; font-size: 13px; color: #475569; }
    .code-box { border: 1px solid #f4a9ba; background: #fdf2f4; padding: 10px 14px; border-radius: 8px; text-align: right; }
    .code-box span { display: block; font-size: 10px; font-weight: 700; color: #8c1d3d; letter-spacing: 0.06em; }
    .code-box strong { font-size: 15px; color: #62172e; }
    .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px 20px; margin-bottom: 20px; }
    label { display: block; font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 2px; }
    .grid p { margin: 0; font-size: 13px; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
    th { text-align: left; background: #f8fafc; border-bottom: 2px solid #e2e8f0; padding: 10px; font-size: 11px; text-transform: uppercase; color: #475569; }
    td { padding: 12px 10px; border-bottom: 1px solid #e2e8f0; }
    .obs { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin-bottom: 16px; }
    .obs p { margin: 4px 0 0; font-size: 13px; }
    .audit { font-size: 12px; color: #475569; margin-bottom: 48px; }
    footer { display: grid; grid-template-columns: repeat(2, 1fr); gap: 40px; padding-top: 12px; }
    .sig { border-top: 1px solid #334155; padding-top: 8px; font-size: 12px; text-align: center; color: #334155; }
    .no-print { text-align: center; margin-top: 20px; }
    .no-print button { background: #8c1d3d; color: #fff; border: 0; padding: 10px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; }
    @media print { .no-print { display: none; } .doc { border: 0; padding: 0; } body { padding: 0; } }
  </style>
</head>
<body>
  ${cuerpoHtml}
  <div class="no-print">
    <button onclick="window.print()">Imprimir / Guardar como PDF</button>
  </div>
</body>
</html>`);
    win.document.close();
  }

  private escaparHtml(texto: string): string {
    return String(texto)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  private cargarStorage<T>(clave: string, fallback: T): T {
    if (typeof localStorage === 'undefined') return fallback;
    try {
      const raw = localStorage.getItem(clave);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  private guardarStorage<T>(clave: string, valor: T): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch {
      // Ignorar si localStorage no está disponible.
    }
  }
}
