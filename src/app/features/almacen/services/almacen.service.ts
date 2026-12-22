import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthRolesService } from '../../../core/auth/auth-roles.service';
import { AlmacenSubAreaId, NOMBRES_SUBAREAS } from '../../../core/auth/roles.model';
import {
  AlertaAlmacen,
  CONFIG_SUBAREAS,
  CambioCampo,
  EstadoLote,
  EstadoRequerimiento,
  EstadoStock,
  FilaKardex,
  ItemInventario,
  LoteProducto,
  MovimientoAlmacen,
  OPCIONES_TIPO_MOVIMIENTO,
  RequerimientoProgramacion,
  ResultadoOperacion,
  SubAreaConfig,
  TipoMovimientoAlmacen,
} from '../models/almacen.model';

const STORAGE_ITEMS_KEY = 'goysis_almacen_items_v2';
const STORAGE_MOVS_KEY = 'goysis_almacen_movs_v2';
const STORAGE_REQS_KEY = 'goysis_almacen_reqs_v2';

const PRESUPUESTO_ANUAL_FARMACIA = 185000;

const ITEMS_SEED: ItemInventario[] = [
  // Material Médico
  {
    id: 'mm-1',
    codigo: 'MM-0104',
    subAreaId: 'material-medico',
    nombre: 'Jeringa descartable 10 mL con aguja 21G',
    presentacion: 'Caja x 100 unid.',
    lote: 'JR-2027-A1',
    vencimiento: '2027-08-15',
    stock: 420,
    stockMinimo: 200,
    consumoMensual: 180,
    precioUnitario: 24.5,
    ubicacion: 'Estante A-02',
    fuente: 'Programación (OC)',
    activo: true,
    lotes: [
      {
        id: 'lot-mm1-a',
        numeroLote: 'JR-2027-A1',
        fechaVencimiento: '2027-08-15',
        cantidad: 180,
        fechaIngreso: '2026-09-10',
        proveedor: 'Medisuministros Perú SAC',
        registroSanitario: 'DM-14201-E',
        documentoIngreso: 'OC-2026-0011',
        estado: 'activo',
      },
      {
        id: 'lot-mm1-b',
        numeroLote: 'JR-2028-B4',
        fechaVencimiento: '2028-04-15',
        cantidad: 240,
        fechaIngreso: '2026-11-28',
        proveedor: 'Medisuministros Perú SAC',
        registroSanitario: 'DM-14201-E',
        documentoIngreso: 'OC-2026-0021',
        estado: 'activo',
      },
    ],
  },
  {
    id: 'mm-2',
    codigo: 'MM-0118',
    subAreaId: 'material-medico',
    nombre: 'Guantes quirúrgicos estériles N° 7.5',
    presentacion: 'Caja x 50 pares',
    lote: 'GQ-2025-88',
    vencimiento: '2027-02-20',
    stock: 85,
    stockMinimo: 120,
    consumoMensual: 95,
    precioUnitario: 38.0,
    ubicacion: 'Estante A-05',
    fuente: 'CENARES (PECOSA)',
    activo: true,
    lotes: [
      {
        id: 'lot-mm2-a',
        numeroLote: 'GQ-2025-88',
        fechaVencimiento: '2027-02-20',
        cantidad: 85,
        fechaIngreso: '2026-07-04',
        proveedor: 'CENARES',
        registroSanitario: 'DM-09812-E',
        documentoIngreso: 'PEC-2026-0029',
        estado: 'activo',
      },
    ],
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
    activo: true,
    lotes: [
      {
        id: 'lot-mm3-a',
        numeroLote: 'VN-2026-14',
        fechaVencimiento: '2027-11-30',
        cantidad: 140,
        fechaIngreso: '2026-08-19',
        proveedor: 'CENARES',
        registroSanitario: 'DM-11022-E',
        documentoIngreso: 'PEC-2026-0032',
        estado: 'activo',
      },
      {
        id: 'lot-mm3-b',
        numeroLote: 'VN-2026-19',
        fechaVencimiento: '2028-03-10',
        cantidad: 120,
        fechaIngreso: '2026-12-16',
        proveedor: 'CENARES',
        registroSanitario: 'DM-11022-E',
        documentoIngreso: 'PEC-2026-0041',
        estado: 'activo',
      },
    ],
  },
  {
    id: 'mm-4',
    codigo: 'MM-0309',
    subAreaId: 'material-medico',
    nombre: 'Respirador N95 / Kit EPP seguridad oncológica',
    presentacion: 'Caja x 20 unid.',
    lote: 'EP-2026-C2',
    vencimiento: '2027-01-12',
    stock: 44,
    stockMinimo: 60,
    consumoMensual: 40,
    precioUnitario: 62.0,
    ubicacion: 'Zona Seguridad S-01',
    fuente: 'Programación (OC)',
    activo: true,
    observacion: 'Material de seguridad abastecido a Mezclas Oncológicas (UMO).',
    lotes: [
      {
        id: 'lot-mm4-a',
        numeroLote: 'EP-2026-C2',
        fechaVencimiento: '2027-01-12',
        cantidad: 44,
        fechaIngreso: '2026-06-15',
        proveedor: 'BioSeguridad Médica SAC',
        registroSanitario: 'DM-17804-E',
        documentoIngreso: 'OC-2026-0014',
        estado: 'activo',
      },
    ],
  },
  {
    id: 'mm-5',
    codigo: 'MM-0499',
    subAreaId: 'material-medico',
    nombre: 'Catéter venoso periférico N° 22G (modelo descontinuado)',
    presentacion: 'Caja x 50 unid.',
    lote: 'CV-2025-09',
    vencimiento: '2027-05-30',
    stock: 0,
    stockMinimo: 40,
    consumoMensual: 0,
    precioUnitario: 29.0,
    ubicacion: 'Archivo / Estante Z-01',
    fuente: 'Programación (OC)',
    activo: false,
    motivoInactivo: 'Reemplazado por catéter con dispositivo de bioseguridad en catálogo 2026.',
    fechaCambioEstado: '2026-11-10',
    lotes: [],
  },
  // Medicamentos
  {
    id: 'med-1',
    codigo: 'MED-0410',
    subAreaId: 'medicamentos',
    nombre: 'Ceftriaxona 1 g polvo para inyección',
    presentacion: 'Frasco ampolla',
    lote: 'CF-2026-04',
    vencimiento: '2027-06-30',
    stock: 1150,
    stockMinimo: 500,
    consumoMensual: 460,
    precioUnitario: 4.8,
    ubicacion: 'Estante M-04',
    fuente: 'Programación (OC)',
    activo: true,
    lotes: [
      {
        id: 'lot-med1-a',
        numeroLote: 'CF-2026-04',
        fechaVencimiento: '2027-06-30',
        cantidad: 650,
        fechaIngreso: '2026-10-05',
        proveedor: 'Laboratorios Portugal',
        registroSanitario: 'EE-04512',
        documentoIngreso: 'OC-2026-0019',
        estado: 'activo',
      },
      {
        id: 'lot-med1-b',
        numeroLote: 'CF-2026-09',
        fechaVencimiento: '2028-01-20',
        cantidad: 500,
        fechaIngreso: '2026-12-15',
        proveedor: 'Laboratorios Portugal',
        registroSanitario: 'EE-04512',
        documentoIngreso: 'OC-2026-0028',
        estado: 'activo',
      },
    ],
  },
  {
    id: 'med-2',
    codigo: 'MED-0452',
    subAreaId: 'medicamentos',
    nombre: 'Omeprazol 40 mg inyectable',
    presentacion: 'Frasco ampolla',
    lote: 'OM-2025-51',
    vencimiento: '2027-01-10',
    stock: 180,
    stockMinimo: 250,
    consumoMensual: 220,
    precioUnitario: 6.2,
    ubicacion: 'Estante M-07',
    fuente: 'CENARES (PECOSA)',
    activo: true,
    observacion: 'Lote próximo a vencer; priorizar salida FEFO o coordinar devolución.',
    lotes: [
      {
        id: 'lot-med2-a',
        numeroLote: 'OM-2025-51',
        fechaVencimiento: '2027-01-10',
        cantidad: 155,
        fechaIngreso: '2026-06-02',
        proveedor: 'CENARES',
        registroSanitario: 'EE-06110',
        documentoIngreso: 'PEC-2026-0022',
        estado: 'activo',
      },
      {
        id: 'lot-med2-b',
        numeroLote: 'OM-2025-40',
        fechaVencimiento: '2026-12-10',
        cantidad: 25,
        fechaIngreso: '2026-04-12',
        proveedor: 'Farmacia Central (Devolución)',
        registroSanitario: 'EE-06110',
        documentoIngreso: 'DEV-2026-0007',
        estado: 'vencido',
      },
    ],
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
    activo: true,
    lotes: [
      {
        id: 'lot-med3-a',
        numeroLote: 'PC-2026-22',
        fechaVencimiento: '2028-08-12',
        cantidad: 740,
        fechaIngreso: '2026-10-18',
        proveedor: 'CENARES',
        registroSanitario: 'EN-03321',
        documentoIngreso: 'PEC-2026-0035',
        estado: 'activo',
      },
    ],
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
    activo: true,
    lotes: [
      {
        id: 'lot-med4-a',
        numeroLote: 'MR-2026-03',
        fechaVencimiento: '2027-10-05',
        cantidad: 92,
        fechaIngreso: '2026-11-02',
        proveedor: 'Farmindustria SA',
        registroSanitario: 'EE-08914',
        documentoIngreso: 'OC-2026-0024',
        estado: 'activo',
      },
    ],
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
    activo: true,
    observacion: 'Distribución gratuita — fuera de Programación.',
    lotes: [
      {
        id: 'lot-est1-a',
        numeroLote: 'TB-2026-17',
        fechaVencimiento: '2027-12-31',
        cantidad: 160,
        fechaIngreso: '2026-09-25',
        proveedor: 'CENARES',
        registroSanitario: 'EE-02210',
        documentoIngreso: 'PEC-2026-0030',
        estado: 'activo',
      },
    ],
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
    activo: true,
    lotes: [
      {
        id: 'lot-est2-a',
        numeroLote: 'VH-2026-04',
        fechaVencimiento: '2027-07-18',
        cantidad: 42,
        fechaIngreso: '2026-09-12',
        proveedor: 'CENARES',
        registroSanitario: 'EE-07190',
        documentoIngreso: 'PEC-2026-0031',
        estado: 'activo',
      },
      {
        id: 'lot-est2-b',
        numeroLote: 'VH-2026-08',
        fechaVencimiento: '2027-11-05',
        cantidad: 30,
        fechaIngreso: '2026-12-14',
        proveedor: 'Hospital Regional (Transferencia)',
        registroSanitario: 'EE-07190',
        documentoIngreso: 'TRF-2026-0011',
        estado: 'activo',
      },
    ],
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
    activo: true,
    lotes: [
      {
        id: 'lot-est3-a',
        numeroLote: 'IN-2026-F3',
        fechaVencimiento: '2027-01-30',
        cantidad: 38,
        fechaIngreso: '2026-08-05',
        proveedor: 'CENARES',
        registroSanitario: 'BE-00912',
        documentoIngreso: 'PEC-2026-0026',
        estado: 'activo',
      },
    ],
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
    activo: true,
    lotes: [
      {
        id: 'lot-ac1-a',
        numeroLote: 'ST-2026-77',
        fechaVencimiento: '2028-02-20',
        cantidad: 11,
        fechaIngreso: '2026-10-01',
        proveedor: 'CardioMed Importaciones',
        registroSanitario: 'DM-20118-E',
        documentoIngreso: 'EXT-2026-0018',
        estado: 'activo',
      },
    ],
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
    activo: true,
    lotes: [
      {
        id: 'lot-ac2-a',
        numeroLote: 'PC-2026-12',
        fechaVencimiento: '2029-05-01',
        cantidad: 4,
        fechaIngreso: '2026-09-14',
        proveedor: 'OrtoImplantes Perú',
        registroSanitario: 'DM-19881-E',
        documentoIngreso: 'EXT-2026-0015',
        estado: 'activo',
      },
    ],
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
    activo: true,
    lotes: [
      {
        id: 'lot-ac3-a',
        numeroLote: 'MQ-2026-39',
        fechaVencimiento: '2028-06-15',
        cantidad: 19,
        fechaIngreso: '2026-11-08',
        proveedor: 'Quirúrgica Andina SAC',
        registroSanitario: 'DM-16402-E',
        documentoIngreso: 'EXT-2026-0021',
        estado: 'activo',
      },
    ],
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
    activo: true,
    lotes: [
      {
        id: 'lot-lab1-a',
        numeroLote: 'RH-2026-11',
        fechaVencimiento: '2027-08-22',
        cantidad: 18,
        fechaIngreso: '2026-11-12',
        proveedor: 'Diagnostika Perú',
        registroSanitario: 'RD-05412-E',
        documentoIngreso: 'OC-2026-0025',
        estado: 'activo',
      },
    ],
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
    activo: true,
    lotes: [
      {
        id: 'lot-lab2-a',
        numeroLote: 'TB-2026-64',
        fechaVencimiento: '2027-12-01',
        cantidad: 34,
        fechaIngreso: '2026-10-20',
        proveedor: 'Diagnostika Perú',
        registroSanitario: 'DM-15199-E',
        documentoIngreso: 'OC-2026-0020',
        estado: 'activo',
      },
    ],
  },
  {
    id: 'lab-3',
    codigo: 'LAB-0210',
    subAreaId: 'laboratorio',
    nombre: 'Kit prueba rápida Dengue NS1 / IgG / IgM',
    presentacion: 'Caja x 25 pruebas',
    lote: 'DG-2026-08',
    vencimiento: '2027-03-04',
    stock: 22,
    stockMinimo: 15,
    consumoMensual: 12,
    precioUnitario: 145.0,
    ubicacion: 'Almacén Lab L-05',
    fuente: 'Compra Directa Laboratorio',
    activo: true,
    lotes: [
      {
        id: 'lot-lab3-a',
        numeroLote: 'DG-2026-08',
        fechaVencimiento: '2027-03-04',
        cantidad: 22,
        fechaIngreso: '2026-08-29',
        proveedor: 'BioTest SAC',
        registroSanitario: 'RD-06020-E',
        documentoIngreso: 'EXT-2026-0014',
        estado: 'activo',
      },
    ],
  },
];

const MOVS_SEED: MovimientoAlmacen[] = [
  {
    id: 'mov-0a',
    codigoDocumento: 'PEC-2026-0032',
    fechaHora: '2026-12-02T08:40:00',
    subAreaId: 'material-medico',
    tipo: 'ingreso-pecosa',
    tipoEtiqueta: 'Ingreso CENARES (PECOSA)',
    direccion: 'ingreso',
    itemId: 'mm-3',
    itemCodigo: 'MM-0203',
    itemNombre: 'Equipo de venoclisis microgotero',
    numeroLote: 'VN-2026-14',
    fechaVencimientoLote: '2027-11-30',
    cantidad: 140,
    costoUnitario: 31.2,
    stockAnterior: 0,
    stockPosterior: 140,
    origen: 'CENARES (PECOSA)',
    destino: 'Almacén Material Médico',
    documentoReferencia: 'PECOSA N° 0032-2026-CENARES',
    observaciones: 'Lote inicial ingresado por abastecimiento regular.',
    usuarioNombre: 'QF. Lucía Mendoza',
    usuarioRol: 'Encargado de Material Médico',
  },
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
    numeroLote: 'VN-2026-19',
    fechaVencimientoLote: '2028-03-10',
    cantidad: 120,
    costoUnitario: 31.2,
    stockAnterior: 140,
    stockPosterior: 260,
    origen: 'CENARES (PECOSA)',
    destino: 'Almacén Material Médico',
    documentoReferencia: 'PECOSA N° 0041-2026-CENARES',
    observaciones: 'Recepción conforme con acta de verificación.',
    usuarioNombre: 'QF. Lucía Mendoza',
    usuarioRol: 'Encargado de Material Médico',
  },
  {
    id: 'mov-2a',
    codigoDocumento: 'OC-2026-0014',
    fechaHora: '2026-12-01T10:00:00',
    subAreaId: 'material-medico',
    tipo: 'ingreso-compra',
    tipoEtiqueta: 'Ingreso por Orden de Compra',
    direccion: 'ingreso',
    itemId: 'mm-4',
    itemCodigo: 'MM-0309',
    itemNombre: 'Respirador N95 / Kit EPP seguridad oncológica',
    numeroLote: 'EP-2026-C2',
    fechaVencimientoLote: '2027-01-12',
    cantidad: 60,
    costoUnitario: 62.0,
    stockAnterior: 0,
    stockPosterior: 60,
    origen: 'Programación (OC)',
    destino: 'Almacén Material Médico',
    documentoReferencia: 'O.C. N° 0014-2026',
    observaciones: 'Ingreso de dotación mensual para bioseguridad.',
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
    numeroLote: 'EP-2026-C2',
    fechaVencimientoLote: '2027-01-12',
    cantidad: 16,
    costoUnitario: 62.0,
    stockAnterior: 60,
    stockPosterior: 44,
    origen: 'Almacén Material Médico',
    destino: 'Unidad de Mezclas Oncológicas (UMO)',
    documentoReferencia: 'REQ-UMO-019',
    observaciones: 'Dotación semanal de material de bioseguridad.',
    usuarioNombre: 'QF. Lucía Mendoza',
    usuarioRol: 'Encargado de Material Médico',
  },
  {
    id: 'mov-3a',
    codigoDocumento: 'OC-2026-0019',
    fechaHora: '2026-12-03T13:10:00',
    subAreaId: 'medicamentos',
    tipo: 'ingreso-compra',
    tipoEtiqueta: 'Ingreso por Orden de Compra',
    direccion: 'ingreso',
    itemId: 'med-1',
    itemCodigo: 'MED-0410',
    itemNombre: 'Ceftriaxona 1 g polvo para inyección',
    numeroLote: 'CF-2026-04',
    fechaVencimientoLote: '2027-06-30',
    cantidad: 650,
    costoUnitario: 4.8,
    stockAnterior: 0,
    stockPosterior: 650,
    origen: 'Programación (OC)',
    destino: 'Almacén Medicamentos',
    documentoReferencia: 'O.C. N° 0019-2026',
    observaciones: 'Ingreso de primer lote.',
    usuarioNombre: 'QF. Raúl Herrera',
    usuarioRol: 'Encargado de Medicamentos',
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
    numeroLote: 'CF-2026-09',
    fechaVencimientoLote: '2028-01-20',
    cantidad: 500,
    costoUnitario: 4.8,
    stockAnterior: 650,
    stockPosterior: 1150,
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
    numeroLote: 'OM-2025-40',
    fechaVencimientoLote: '2026-12-10',
    cantidad: 25,
    costoUnitario: 6.2,
    stockAnterior: 155,
    stockPosterior: 180,
    origen: 'Farmacia Central',
    destino: 'Zona de Cuarentena / Almacén',
    documentoReferencia: 'ACTA-DEV-007',
    observaciones: 'Lote vencido devuelto para gestión de baja/canje.',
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
    numeroLote: 'VH-2026-08',
    fechaVencimientoLote: '2027-11-05',
    cantidad: 30,
    costoUnitario: 0,
    stockAnterior: 42,
    stockPosterior: 72,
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
    numeroLote: 'ST-2026-77',
    fechaVencimientoLote: '2028-02-20',
    cantidad: 2,
    costoUnitario: 2450.0,
    stockAnterior: 13,
    stockPosterior: 11,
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
    numeroLote: 'MQ-2026-39',
    fechaVencimientoLote: '2028-06-15',
    cantidad: 2,
    costoUnitario: 390.0,
    stockAnterior: 17,
    stockPosterior: 19,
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
    numeroLote: 'RH-2026-11',
    fechaVencimientoLote: '2027-08-22',
    cantidad: 3,
    costoUnitario: 215.0,
    stockAnterior: 21,
    stockPosterior: 18,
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
    this.cargarStorage<ItemInventario[]>(STORAGE_ITEMS_KEY, ITEMS_SEED).map((i) =>
      this.sincronizarResumenLotes(i),
    ),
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

  obtenerLotesOrdenadosFEFO(item: ItemInventario): LoteProducto[] {
    return [...item.lotes].sort((a, b) => a.fechaVencimiento.localeCompare(b.fechaVencimiento));
  }

  calcularDiasParaVencer(fechaIso: string): number {
    if (!fechaIso) return 9999;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const vence = new Date(`${fechaIso}T00:00:00`);
    const diffMs = vence.getTime() - hoy.getTime();
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  }

  evaluarEstadoLote(lote: LoteProducto): EstadoLote {
    if (lote.estado === 'cuarentena') return 'cuarentena';
    if (this.calcularDiasParaVencer(lote.fechaVencimiento) <= 0) return 'vencido';
    return lote.estado;
  }

  evaluarEstadoStock(item: ItemInventario): EstadoStock {
    if (!item.activo) return 'inactivo';
    const lotesConStock = item.lotes.filter((l) => l.cantidad > 0);
    if (lotesConStock.some((l) => this.calcularDiasParaVencer(l.fechaVencimiento) <= 0)) {
      return 'vencido';
    }
    if (lotesConStock.some((l) => this.calcularDiasParaVencer(l.fechaVencimiento) <= 90)) {
      return 'por-vencer';
    }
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
      case 'vencido':
        return 'Lote vencido';
      case 'inactivo':
        return 'Inactivo';
    }
  }

  obtenerAlertasPorSubArea(subAreaId: AlmacenSubAreaId): AlertaAlmacen[] {
    const items = this.obtenerItemsPorSubArea(subAreaId).filter((i) => i.activo);
    const alertas: AlertaAlmacen[] = [];

    for (const item of items) {
      // Alertas por lote (vencido / por vencer <= 90 días)
      for (const lote of item.lotes) {
        if (lote.cantidad <= 0) continue;
        const dias = this.calcularDiasParaVencer(lote.fechaVencimiento);
        if (dias <= 0) {
          alertas.push({
            id: `al-v-${lote.id}`,
            tipo: 'vencido',
            severidad: 'critica',
            itemId: item.id,
            itemCodigo: item.codigo,
            itemNombre: item.nombre,
            loteId: lote.id,
            numeroLote: lote.numeroLote,
            fechaVencimiento: lote.fechaVencimiento,
            diasParaVencer: dias,
            mensaje: `Lote ${lote.numeroLote} VENCIDO hace ${Math.abs(dias)} día(s) (${lote.cantidad} unid.).`,
          });
        } else if (dias <= 90) {
          alertas.push({
            id: `al-pv-${lote.id}`,
            tipo: 'por-vencer',
            severidad: dias <= 30 ? 'critica' : 'alta',
            itemId: item.id,
            itemCodigo: item.codigo,
            itemNombre: item.nombre,
            loteId: lote.id,
            numeroLote: lote.numeroLote,
            fechaVencimiento: lote.fechaVencimiento,
            diasParaVencer: dias,
            mensaje: `Lote ${lote.numeroLote} vence en ${dias} día(s) (${lote.fechaVencimiento}) · ${lote.cantidad} unid.`,
          });
        }
      }

      // Alertas por stock total
      if (item.stock <= Math.floor(item.stockMinimo * 0.6)) {
        alertas.push({
          id: `al-sc-${item.id}`,
          tipo: 'stock-critico',
          severidad: 'alta',
          itemId: item.id,
          itemCodigo: item.codigo,
          itemNombre: item.nombre,
          stockActual: item.stock,
          stockMinimo: item.stockMinimo,
          mensaje: `Stock CRÍTICO: ${item.stock} de ${item.stockMinimo} mín. (${item.codigo}).`,
        });
      } else if (item.stock < item.stockMinimo) {
        alertas.push({
          id: `al-sb-${item.id}`,
          tipo: 'stock-bajo',
          severidad: 'media',
          itemId: item.id,
          itemCodigo: item.codigo,
          itemNombre: item.nombre,
          stockActual: item.stock,
          stockMinimo: item.stockMinimo,
          mensaje: `Stock bajo: ${item.stock} de ${item.stockMinimo} mín. (${item.codigo}).`,
        });
      }
    }

    const ordenSeveridad: Record<string, number> = { critica: 0, alta: 1, media: 2 };
    return alertas.sort((a, b) => ordenSeveridad[a.severidad] - ordenSeveridad[b.severidad]);
  }

  /**
   * Genera el Kardex físico-valorado cronológico de un producto (opcionalmente filtrado por lote).
   */
  obtenerKardex(itemId: string, numeroLoteFiltro = ''): FilaKardex[] {
    const item = this._items().find((i) => i.id === itemId);
    if (!item) return [];

    const loteFiltro = numeroLoteFiltro.trim();
    const movs = this._movimientos()
      .filter((m) => {
        if (m.itemId !== itemId) return false;
        if (m.direccion === 'neutro') return false;
        if (loteFiltro && m.numeroLote !== loteFiltro) return false;
        return true;
      })
      .sort((a, b) => a.fechaHora.localeCompare(b.fechaHora));

    if (movs.length === 0) return [];

    // Reconstruimos saldo inicial restando el efecto neto de los movimientos al stock actual
    const stockReferencia = loteFiltro
      ? item.lotes
          .filter((l) => l.numeroLote === loteFiltro)
          .reduce((acc, l) => acc + l.cantidad, 0)
      : item.stock;

    const deltaNeto = movs.reduce(
      (acc, m) => acc + (m.direccion === 'ingreso' ? m.cantidad : -m.cantidad),
      0,
    );
    let saldo = Math.max(0, stockReferencia - deltaNeto);
    const filas: FilaKardex[] = [];

    for (const m of movs) {
      const pu = m.costoUnitario || item.precioUnitario || 0;
      const esIngreso = m.direccion === 'ingreso';
      const entCant = esIngreso ? m.cantidad : 0;
      const salCant = esIngreso ? 0 : m.cantidad;
      saldo = esIngreso ? saldo + entCant : Math.max(0, saldo - salCant);

      filas.push({
        movimientoId: m.id,
        codigoDocumento: m.codigoDocumento,
        fechaHora: m.fechaHora,
        tipoEtiqueta: m.tipoEtiqueta,
        direccion: m.direccion,
        detalle: `${m.origen} → ${m.destino}`,
        numeroLote: m.numeroLote || item.lote || 'SIN-LOTE',
        fechaVencimiento: m.fechaVencimientoLote || item.vencimiento || '-',
        documentoReferencia: m.documentoReferencia,
        entradaCantidad: entCant,
        entradaCostoUnitario: esIngreso ? pu : 0,
        entradaTotal: Number((entCant * pu).toFixed(2)),
        salidaCantidad: salCant,
        salidaCostoUnitario: esIngreso ? 0 : pu,
        salidaTotal: Number((salCant * pu).toFixed(2)),
        saldoCantidad: saldo,
        saldoCostoUnitario: pu,
        saldoTotal: Number((saldo * pu).toFixed(2)),
        usuarioNombre: m.usuarioNombre,
        usuarioRol: m.usuarioRol,
      });
    }

    return filas;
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
    payload: {
      codigo: string;
      nombre: string;
      presentacion: string;
      lote: string;
      vencimiento: string;
      stock: number;
      stockMinimo: number;
      consumoMensual: number;
      precioUnitario: number;
      ubicacion: string;
      fuente: string;
      registroSanitario?: string;
      documentoReferencia?: string;
      observacion?: string;
    },
  ): ResultadoOperacion<{ item: ItemInventario; movimiento?: MovimientoAlmacen }> {
    const denegado = this.validarPermisoEdicion<{ item: ItemInventario; movimiento?: MovimientoAlmacen }>(
      subAreaId,
    );
    if (denegado) return denegado;

    if (!payload.nombre.trim() || !payload.codigo.trim()) {
      return {
        ok: false,
        codigoEstado: 400,
        mensaje: 'El código y el nombre del producto son obligatorios.',
      };
    }

    const stockInicial = Math.max(0, Math.floor(Number(payload.stock) || 0));
    const numLote = payload.lote.trim().toUpperCase() || `LT-${new Date().getFullYear()}-01`;
    const fechaVenc = payload.vencimiento || '2027-12-31';
    const docRef = payload.documentoReferencia?.trim() || 'Registro inicial de catálogo';
    const precio = Math.max(0, Number(payload.precioUnitario) || 0);

    const lotesIniciales: LoteProducto[] =
      stockInicial > 0
        ? [
            {
              id: `lot-${Date.now()}`,
              numeroLote: numLote,
              fechaVencimiento: fechaVenc,
              cantidad: stockInicial,
              fechaIngreso: new Date().toISOString().slice(0, 10),
              proveedor: payload.fuente.trim() || 'Registro manual',
              registroSanitario: payload.registroSanitario?.trim() || 'Por registrar',
              documentoIngreso: docRef,
              estado: this.calcularDiasParaVencer(fechaVenc) <= 0 ? 'vencido' : 'activo',
            },
          ]
        : [];

    const nuevoBase: ItemInventario = {
      id: `item-${Date.now()}`,
      subAreaId,
      codigo: payload.codigo.trim().toUpperCase(),
      nombre: payload.nombre.trim(),
      presentacion: payload.presentacion.trim() || 'Unidad',
      lote: numLote,
      vencimiento: fechaVenc,
      lotes: lotesIniciales,
      stock: stockInicial,
      stockMinimo: Math.max(0, Math.floor(Number(payload.stockMinimo) || 0)),
      consumoMensual: Math.max(0, Math.floor(Number(payload.consumoMensual) || 0)),
      precioUnitario: precio,
      ubicacion: payload.ubicacion.trim() || 'Por asignar',
      fuente: payload.fuente.trim() || 'Registro manual',
      activo: true,
      observacion: payload.observacion?.trim() || undefined,
    };

    const nuevo = this.sincronizarResumenLotes(nuevoBase);
    const actualizados = [nuevo, ...this._items()];
    this._items.set(actualizados);
    this.guardarStorage(STORAGE_ITEMS_KEY, actualizados);

    let mov: MovimientoAlmacen | undefined;
    if (stockInicial > 0) {
      mov = this.crearDocumentoInterno({
        subAreaId,
        tipo: 'ingreso-lote',
        item: nuevo,
        cantidad: stockInicial,
        numeroLote: numLote,
        fechaVencimientoLote: fechaVenc,
        stockAnterior: 0,
        stockPosterior: stockInicial,
        origen: payload.fuente.trim() || 'Registro inicial',
        destino: NOMBRES_SUBAREAS[subAreaId],
        documentoReferencia: docRef,
        observaciones: `Alta de producto con lote inicial ${numLote}.`,
      });
    }

    return {
      ok: true,
      codigoEstado: 200,
      mensaje: `Producto "${nuevo.nombre}" registrado en ${NOMBRES_SUBAREAS[subAreaId]}.`,
      data: { item: nuevo, movimiento: mov },
    };
  }

  editarItemConDocumento(
    subAreaId: AlmacenSubAreaId,
    itemId: string,
    cambios: {
      codigo: string;
      nombre: string;
      presentacion: string;
      stockMinimo: number;
      consumoMensual: number;
      precioUnitario: number;
      ubicacion: string;
      fuente: string;
      observacion?: string;
    },
    motivo: string,
    documentoReferencia: string,
  ): ResultadoOperacion<{ item: ItemInventario; movimiento: MovimientoAlmacen }> {
    const denegado = this.validarPermisoEdicion<{
      item: ItemInventario;
      movimiento: MovimientoAlmacen;
    }>(subAreaId);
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
      codigo: cambios.codigo.trim().toUpperCase() || existente.codigo,
      nombre: cambios.nombre.trim() || existente.nombre,
      presentacion: cambios.presentacion.trim() || existente.presentacion,
      stockMinimo: Math.max(0, Math.floor(Number(cambios.stockMinimo) || 0)),
      consumoMensual: Math.max(0, Math.floor(Number(cambios.consumoMensual) || 0)),
      precioUnitario: Math.max(0, Number(cambios.precioUnitario) || 0),
      ubicacion: cambios.ubicacion.trim() || existente.ubicacion,
      fuente: cambios.fuente.trim() || existente.fuente,
      observacion: cambios.observacion?.trim() || undefined,
    };

    const listaCambios = this.calcularDiferenciasItem(existente, editado);
    const actualizados = actual.map((i) => (i.id === itemId ? editado : i));
    this._items.set(actualizados);
    this.guardarStorage(STORAGE_ITEMS_KEY, actualizados);

    const mov = this.crearDocumentoInterno({
      subAreaId,
      tipo: 'modificacion-producto',
      item: editado,
      cantidad: 0,
      stockAnterior: existente.stock,
      stockPosterior: editado.stock,
      cambios: listaCambios,
      origen: NOMBRES_SUBAREAS[subAreaId],
      destino: 'Ficha Maestra de Producto',
      documentoReferencia: documentoReferencia.trim() || 'ACTA-MOD-INTERNA',
      observaciones: motivo.trim() || 'Actualización documentada de datos maestros.',
    });

    return {
      ok: true,
      codigoEstado: 200,
      mensaje: `Producto actualizado. Acta generada: ${mov.codigoDocumento}.`,
      data: { item: editado, movimiento: mov },
    };
  }

  cambiarEstadoActivoItem(
    subAreaId: AlmacenSubAreaId,
    itemId: string,
    activo: boolean,
    motivo: string,
    documentoReferencia: string,
  ): ResultadoOperacion<{ item: ItemInventario; movimiento: MovimientoAlmacen }> {
    const denegado = this.validarPermisoEdicion<{
      item: ItemInventario;
      movimiento: MovimientoAlmacen;
    }>(subAreaId);
    if (denegado) return denegado;

    const existente = this._items().find((i) => i.id === itemId && i.subAreaId === subAreaId);
    if (!existente) {
      return {
        ok: false,
        codigoEstado: 404,
        mensaje: 'No se encontró el producto en esta sub-área.',
      };
    }

    const editado: ItemInventario = {
      ...existente,
      activo,
      motivoInactivo: activo ? undefined : motivo.trim() || 'Desactivado por gestión de almacén.',
      fechaCambioEstado: new Date().toISOString().slice(0, 10),
    };

    const actualizados = this._items().map((i) => (i.id === itemId ? editado : i));
    this._items.set(actualizados);
    this.guardarStorage(STORAGE_ITEMS_KEY, actualizados);

    const mov = this.crearDocumentoInterno({
      subAreaId,
      tipo: 'cambio-estado',
      item: editado,
      cantidad: 0,
      stockAnterior: existente.stock,
      stockPosterior: editado.stock,
      cambios: [
        {
          campo: 'Estado del producto',
          anterior: existente.activo ? 'ACTIVO' : 'INACTIVO',
          nuevo: activo ? 'ACTIVO' : 'INACTIVO',
        },
      ],
      origen: NOMBRES_SUBAREAS[subAreaId],
      destino: activo ? 'Catálogo Activo' : 'Archivo de Inactivos',
      documentoReferencia: documentoReferencia.trim() || (activo ? 'ACTA-REACTIVACION' : 'ACTA-BAJA'),
      observaciones:
        motivo.trim() ||
        (activo ? 'Reactivación documentada del producto.' : 'Desactivación temporal del producto.'),
    });

    return {
      ok: true,
      codigoEstado: 200,
      mensaje: `Producto marcado como ${activo ? 'ACTIVO' : 'INACTIVO'}. Documento: ${mov.codigoDocumento}.`,
      data: { item: editado, movimiento: mov },
    };
  }

  agregarLote(payload: {
    subAreaId: AlmacenSubAreaId;
    itemId: string;
    numeroLote: string;
    fechaVencimiento: string;
    cantidad: number;
    proveedor: string;
    registroSanitario: string;
    documentoIngreso: string;
    observaciones: string;
  }): ResultadoOperacion<{ item: ItemInventario; movimiento: MovimientoAlmacen }> {
    const denegado = this.validarPermisoEdicion<{
      item: ItemInventario;
      movimiento: MovimientoAlmacen;
    }>(payload.subAreaId);
    if (denegado) return denegado;

    const cantidad = Math.floor(Number(payload.cantidad) || 0);
    if (cantidad <= 0 || !payload.numeroLote.trim() || !payload.fechaVencimiento) {
      return {
        ok: false,
        codigoEstado: 400,
        mensaje: 'El número de lote, la fecha de vencimiento y una cantidad > 0 son obligatorios.',
      };
    }

    const item = this._items().find(
      (i) => i.id === payload.itemId && i.subAreaId === payload.subAreaId,
    );
    if (!item) {
      return { ok: false, codigoEstado: 404, mensaje: 'Producto no encontrado.' };
    }

    const stockAnterior = item.stock;
    const numeroLote = payload.numeroLote.trim().toUpperCase();
    const existenteLote = item.lotes.find((l) => l.numeroLote === numeroLote);
    const estadoNuevoLote: EstadoLote =
      this.calcularDiasParaVencer(payload.fechaVencimiento) <= 0 ? 'vencido' : 'activo';

    const nuevosLotes: LoteProducto[] = existenteLote
      ? item.lotes.map((l) =>
          l.numeroLote === numeroLote
            ? {
                ...l,
                cantidad: l.cantidad + cantidad,
                fechaVencimiento: payload.fechaVencimiento,
                estado: estadoNuevoLote,
              }
            : l,
        )
      : [
          ...item.lotes,
          {
            id: `lot-${Date.now()}`,
            numeroLote,
            fechaVencimiento: payload.fechaVencimiento,
            cantidad,
            fechaIngreso: new Date().toISOString().slice(0, 10),
            proveedor: payload.proveedor.trim() || 'Proveedor registrado',
            registroSanitario: payload.registroSanitario.trim() || 'Por registrar',
            documentoIngreso: payload.documentoIngreso.trim() || 'ING-LOTE',
            estado: estadoNuevoLote,
          },
        ];

    const actualizado = this.sincronizarResumenLotes({ ...item, lotes: nuevosLotes });
    const itemsActualizados = this._items().map((i) => (i.id === item.id ? actualizado : i));
    this._items.set(itemsActualizados);
    this.guardarStorage(STORAGE_ITEMS_KEY, itemsActualizados);

    const mov = this.crearDocumentoInterno({
      subAreaId: payload.subAreaId,
      tipo: 'ingreso-lote',
      item: actualizado,
      cantidad,
      numeroLote,
      fechaVencimientoLote: payload.fechaVencimiento,
      stockAnterior,
      stockPosterior: actualizado.stock,
      origen: payload.proveedor.trim() || 'Proveedor / CENARES',
      destino: NOMBRES_SUBAREAS[payload.subAreaId],
      documentoReferencia: payload.documentoIngreso.trim() || 'GUIA-INGRESO-LOTE',
      observaciones: payload.observaciones.trim() || `Ingreso de lote ${numeroLote}.`,
    });

    return {
      ok: true,
      codigoEstado: 200,
      mensaje: `Lote ${numeroLote} registrado (+${cantidad}). Documento: ${mov.codigoDocumento}.`,
      data: { item: actualizado, movimiento: mov },
    };
  }

  registrarMovimiento(payload: {
    subAreaId: AlmacenSubAreaId;
    itemId: string;
    tipo: TipoMovimientoAlmacen;
    cantidad: number;
    numeroLote: string;
    fechaVencimientoLote?: string;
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

    if (!item.activo) {
      return {
        ok: false,
        codigoEstado: 400,
        mensaje: 'No se pueden mover productos inactivos. Reactiva el producto primero.',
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
    const loteCodigo = payload.numeroLote.trim().toUpperCase();
    if (!loteCodigo) {
      return {
        ok: false,
        codigoEstado: 400,
        mensaje: 'Debes indicar o seleccionar el lote del movimiento.',
      };
    }

    const stockAnterior = item.stock;
    let nuevosLotes = [...item.lotes];
    let fechaVencUsada = payload.fechaVencimientoLote || item.vencimiento;

    if (opcion.direccion === 'salida') {
      const loteObj = nuevosLotes.find((l) => l.numeroLote === loteCodigo);
      if (!loteObj) {
        return {
          ok: false,
          codigoEstado: 404,
          mensaje: `El lote "${loteCodigo}" no existe en este producto.`,
        };
      }
      if (loteObj.cantidad < cantidad) {
        return {
          ok: false,
          codigoEstado: 400,
          mensaje: `Stock insuficiente en el lote ${loteCodigo}. Disponible: ${loteObj.cantidad} unid., solicitado: ${cantidad} unid.`,
        };
      }
      fechaVencUsada = loteObj.fechaVencimiento;
      nuevosLotes = nuevosLotes.map((l) =>
        l.numeroLote === loteCodigo ? { ...l, cantidad: l.cantidad - cantidad } : l,
      );
    } else if (opcion.direccion === 'ingreso') {
      const loteExistente = nuevosLotes.find((l) => l.numeroLote === loteCodigo);
      if (loteExistente) {
        fechaVencUsada = payload.fechaVencimientoLote || loteExistente.fechaVencimiento;
        nuevosLotes = nuevosLotes.map((l) =>
          l.numeroLote === loteCodigo
            ? {
                ...l,
                cantidad: l.cantidad + cantidad,
                fechaVencimiento: fechaVencUsada,
                estado:
                  payload.tipo === 'devolucion-vencimiento'
                    ? 'cuarentena'
                    : this.calcularDiasParaVencer(fechaVencUsada) <= 0
                      ? 'vencido'
                      : 'activo',
              }
            : l,
        );
      } else {
        const fechaVenc = payload.fechaVencimientoLote || '2027-12-31';
        fechaVencUsada = fechaVenc;
        nuevosLotes.push({
          id: `lot-${Date.now()}`,
          numeroLote: loteCodigo,
          fechaVencimiento: fechaVenc,
          cantidad,
          fechaIngreso: new Date().toISOString().slice(0, 10),
          proveedor: payload.origen.trim() || NOMBRES_SUBAREAS[payload.subAreaId],
          registroSanitario: 'Según doc. ref.',
          documentoIngreso: payload.documentoReferencia.trim() || opcion.prefijoDoc,
          estado:
            payload.tipo === 'devolucion-vencimiento'
              ? 'cuarentena'
              : this.calcularDiasParaVencer(fechaVenc) <= 0
                ? 'vencido'
                : 'activo',
        });
      }
    }

    const actualizado = this.sincronizarResumenLotes({ ...item, lotes: nuevosLotes });
    const itemsActualizados = this._items().map((i) => (i.id === item.id ? actualizado : i));
    this._items.set(itemsActualizados);
    this.guardarStorage(STORAGE_ITEMS_KEY, itemsActualizados);

    const movimiento = this.crearDocumentoInterno({
      subAreaId: payload.subAreaId,
      tipo: payload.tipo,
      item: actualizado,
      cantidad,
      numeroLote: loteCodigo,
      fechaVencimientoLote: fechaVencUsada,
      stockAnterior,
      stockPosterior: actualizado.stock,
      origen: payload.origen.trim() || NOMBRES_SUBAREAS[payload.subAreaId],
      destino: payload.destino.trim() || NOMBRES_SUBAREAS[payload.subAreaId],
      documentoReferencia: payload.documentoReferencia.trim() || 'Sin referencia externa',
      observaciones: payload.observaciones.trim() || 'Registrado desde módulo de Almacén.',
    });

    return {
      ok: true,
      codigoEstado: 200,
      mensaje: `Movimiento registrado en lote ${loteCodigo}. Documento: ${movimiento.codigoDocumento}.`,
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

  // ---- Exportaciones CSV ----
  exportarInventarioCsv(subAreaId: AlmacenSubAreaId): void {
    const items = this.obtenerItemsPorSubArea(subAreaId);
    const encabezado = [
      'Código',
      'Sub-área',
      'Activo',
      'Producto',
      'Presentación',
      'Lote FEFO',
      'Vencimiento FEFO',
      'Cantidad de Lotes',
      'Stock Total',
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
      i.activo ? 'SI' : 'NO',
      i.nombre,
      i.presentacion,
      i.lote,
      i.vencimiento,
      String(i.lotes.length),
      String(i.stock),
      String(i.stockMinimo),
      String(i.consumoMensual),
      i.precioUnitario.toFixed(2),
      this.etiquetaEstadoStock(this.evaluarEstadoStock(i)),
      i.ubicacion,
      i.fuente,
    ]);
    this.descargarCsv(`inventario_lotes_${subAreaId}.csv`, encabezado, filas);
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
      'Lote',
      'Vencimiento Lote',
      'Cantidad',
      'Stock Anterior',
      'Stock Posterior',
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
      m.numeroLote ?? '-',
      m.fechaVencimientoLote ?? '-',
      String(m.cantidad),
      m.stockAnterior !== undefined ? String(m.stockAnterior) : '-',
      m.stockPosterior !== undefined ? String(m.stockPosterior) : '-',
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

  exportarKardexCsv(item: ItemInventario, filas: FilaKardex[], loteFiltro = ''): void {
    const encabezado = [
      'Fecha y Hora',
      'Documento',
      'Operación',
      'Detalle',
      'Lote',
      'Vencimiento',
      'Entrada Cant.',
      'Entrada P.U.',
      'Entrada Total',
      'Salida Cant.',
      'Salida P.U.',
      'Salida Total',
      'Saldo Cant.',
      'Saldo P.U.',
      'Saldo Valorado (S/)',
      'Responsable',
    ];
    const rows = filas.map((f) => [
      this.formatearFechaHora(f.fechaHora),
      f.codigoDocumento,
      f.tipoEtiqueta,
      f.detalle,
      f.numeroLote,
      f.fechaVencimiento,
      String(f.entradaCantidad),
      f.entradaCostoUnitario.toFixed(2),
      f.entradaTotal.toFixed(2),
      String(f.salidaCantidad),
      f.salidaCostoUnitario.toFixed(2),
      f.salidaTotal.toFixed(2),
      String(f.saldoCantidad),
      f.saldoCostoUnitario.toFixed(2),
      f.saldoTotal.toFixed(2),
      f.usuarioNombre,
    ]);
    const sufijo = loteFiltro ? `_lote_${loteFiltro}` : '';
    this.descargarCsv(`Kardex_${item.codigo}${sufijo}.csv`, encabezado, rows);
  }

  // ---- Documentos Imprimibles / PDF ----
  imprimirDocumentoMovimiento(mov: MovimientoAlmacen): void {
    const fecha = this.formatearFechaHora(mov.fechaHora);
    const esModificacion = mov.tipo === 'modificacion-producto' || mov.tipo === 'cambio-estado';
    const tituloDoc =
      mov.tipo === 'modificacion-producto'
        ? 'Acta de Modificación de Producto'
        : mov.tipo === 'cambio-estado'
          ? 'Acta de Cambio de Estado (Activo / Inactivo)'
          : 'Comprobante de Movimiento de Almacén';

    const bloqueTabla = esModificacion
      ? `<table>
          <thead><tr><th>Campo Modificado</th><th>Valor Anterior</th><th>Valor Nuevo</th></tr></thead>
          <tbody>
            ${(mov.cambios ?? [])
              .map(
                (c) =>
                  `<tr><td><strong>${this.escaparHtml(c.campo)}</strong></td><td>${this.escaparHtml(c.anterior)}</td><td>${this.escaparHtml(c.nuevo)}</td></tr>`,
              )
              .join('')}
          </tbody>
        </table>`
      : `<table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Producto</th>
              <th>Lote / Venc.</th>
              <th>Cant.</th>
              <th>Stock Ant. → Post.</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${this.escaparHtml(mov.itemCodigo)}</td>
              <td>${this.escaparHtml(mov.itemNombre)}</td>
              <td>${this.escaparHtml(mov.numeroLote ?? '-')}<br><small>${this.escaparHtml(mov.fechaVencimientoLote ?? '-')}</small></td>
              <td><strong>${mov.direccion === 'ingreso' ? '+' : '-'}${mov.cantidad}</strong></td>
              <td>${mov.stockAnterior ?? '-'} → <strong>${mov.stockPosterior ?? '-'}</strong></td>
            </tr>
          </tbody>
        </table>`;

    const html = `
      <div class="doc">
        <header>
          <div>
            <div class="brand">GoySIS · Servicio de Farmacia · Hospital</div>
            <h1>${tituloDoc}</h1>
            <p class="sub">${this.escaparHtml(NOMBRES_SUBAREAS[mov.subAreaId])} · ${this.escaparHtml(mov.itemCodigo)} - ${this.escaparHtml(mov.itemNombre)}</p>
          </div>
          <div class="code-box">
            <span>N° DOCUMENTO</span>
            <strong>${this.escaparHtml(mov.codigoDocumento)}</strong>
          </div>
        </header>
        <section class="grid">
          <div><label>Tipo de operación</label><p>${this.escaparHtml(mov.tipoEtiqueta)}</p></div>
          <div><label>Fecha y hora</label><p>${this.escaparHtml(fecha)}</p></div>
          <div><label>Origen</label><p>${this.escaparHtml(mov.origen)}</p></div>
          <div><label>Destino</label><p>${this.escaparHtml(mov.destino)}</p></div>
          <div><label>Doc. de referencia</label><p>${this.escaparHtml(mov.documentoReferencia)}</p></div>
          <div><label>Dirección Kardex</label><p>${mov.direccion.toUpperCase()}</p></div>
        </section>
        ${bloqueTabla}
        <div class="obs">
          <label>Motivo / Observaciones</label>
          <p>${this.escaparHtml(mov.observaciones)}</p>
        </div>
        <div class="audit">
          <p><strong>Emitido por:</strong> ${this.escaparHtml(mov.usuarioNombre)} (${this.escaparHtml(mov.usuarioRol)})</p>
        </div>
        <footer>
          <div class="sig">Firma Responsable de Almacén</div>
          <div class="sig">Firma Área Receptora / Conformidad</div>
        </footer>
      </div>
    `;
    this.abrirVentanaImpresion(mov.codigoDocumento, html);
  }

  imprimirKardex(item: ItemInventario, filas: FilaKardex[], loteFiltro = ''): void {
    const cuerpoFilas = filas
      .map(
        (f) => `<tr>
          <td>${this.escaparHtml(this.formatearFechaHora(f.fechaHora))}</td>
          <td><strong>${this.escaparHtml(f.codigoDocumento)}</strong><br><small>${this.escaparHtml(f.tipoEtiqueta)}</small></td>
          <td>${this.escaparHtml(f.numeroLote)}<br><small>${this.escaparHtml(f.fechaVencimiento)}</small></td>
          <td class="num">${f.entradaCantidad > 0 ? f.entradaCantidad : '-'}</td>
          <td class="num">${f.salidaCantidad > 0 ? f.salidaCantidad : '-'}</td>
          <td class="num"><strong>${f.saldoCantidad}</strong></td>
          <td class="num">S/ ${f.saldoTotal.toFixed(2)}</td>
        </tr>`,
      )
      .join('');

    const html = `
      <div class="doc">
        <header>
          <div>
            <div class="brand">GoySIS · Servicio de Farmacia</div>
            <h1>Kardex Físico-Valorado</h1>
            <p class="sub">${this.escaparHtml(item.codigo)} — ${this.escaparHtml(item.nombre)} ${loteFiltro ? `(Lote: ${this.escaparHtml(loteFiltro)})` : '(Todos los lotes)'}</p>
          </div>
          <div class="code-box">
            <span>STOCK ACTUAL</span>
            <strong>${item.stock} unid.</strong>
          </div>
        </header>
        <section class="grid">
          <div><label>Sub-área</label><p>${this.escaparHtml(NOMBRES_SUBAREAS[item.subAreaId])}</p></div>
          <div><label>Presentación</label><p>${this.escaparHtml(item.presentacion)}</p></div>
          <div><label>Ubicación</label><p>${this.escaparHtml(item.ubicacion)}</p></div>
          <div><label>Estado del producto</label><p>${item.activo ? 'ACTIVO' : 'INACTIVO'}</p></div>
        </section>
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Documento / Operación</th>
              <th>Lote / Venc.</th>
              <th class="num">Entrada</th>
              <th class="num">Salida</th>
              <th class="num">Saldo</th>
              <th class="num">Valorado</th>
            </tr>
          </thead>
          <tbody>
            ${cuerpoFilas || '<tr><td colspan="7" style="text-align:center;">Sin movimientos registrados en Kardex.</td></tr>'}
          </tbody>
        </table>
        <footer>
          <div class="sig">Responsable de Almacén</div>
          <div class="sig">V° B° Jefatura de Farmacia</div>
        </footer>
      </div>
    `;
    this.abrirVentanaImpresion(`Kardex-${item.codigo}`, html);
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
          <thead><tr><th>Producto</th><th class="num">Stock Actual</th><th class="num">Consumo Mensual</th><th class="num">Cant. Sugerida</th><th class="num">P. Unitario</th></tr></thead>
          <tbody>
            <tr>
              <td>${this.escaparHtml(req.itemNombre)}<br><small>${this.escaparHtml(req.presentacion)}</small></td>
              <td class="num">${req.stockActual}</td>
              <td class="num">${req.consumoMensual}</td>
              <td class="num"><strong>${req.cantidadSugerida}</strong></td>
              <td class="num">S/ ${req.precioUnitario.toFixed(2)}</td>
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
    this._items.set(ITEMS_SEED.map((i) => this.sincronizarResumenLotes(i)));
    this._movimientos.set(MOVS_SEED);
    this._requerimientos.set(REQS_SEED);
    this.guardarStorage(STORAGE_ITEMS_KEY, this._items());
    this.guardarStorage(STORAGE_MOVS_KEY, MOVS_SEED);
    this.guardarStorage(STORAGE_REQS_KEY, REQS_SEED);
  }

  // ---- Helpers privados ----
  private sincronizarResumenLotes(item: ItemInventario): ItemInventario {
    const lotes = Array.isArray(item.lotes) ? item.lotes : [];
    const conStock = [...lotes]
      .filter((l) => l.cantidad > 0)
      .sort((a, b) => a.fechaVencimiento.localeCompare(b.fechaVencimiento));
    const stockTotal = conStock.reduce((acc, l) => acc + l.cantidad, 0);
    const fefo = conStock[0];
    return {
      ...item,
      activo: item.activo !== false,
      lotes,
      stock: stockTotal,
      lote: fefo ? fefo.numeroLote : item.lote || 'SIN-LOTE',
      vencimiento: fefo ? fefo.fechaVencimiento : item.vencimiento || '',
    };
  }

  private crearDocumentoInterno(params: {
    subAreaId: AlmacenSubAreaId;
    tipo: TipoMovimientoAlmacen;
    item: ItemInventario;
    cantidad: number;
    numeroLote?: string;
    fechaVencimientoLote?: string;
    stockAnterior?: number;
    stockPosterior?: number;
    cambios?: CambioCampo[];
    origen: string;
    destino: string;
    documentoReferencia: string;
    observaciones: string;
  }): MovimientoAlmacen {
    const opcion = OPCIONES_TIPO_MOVIMIENTO[params.tipo];
    const rol = this.authRoles.rolActivo();
    const correlativo = String(this._movimientos().length + 1).padStart(4, '0');
    const mov: MovimientoAlmacen = {
      id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      codigoDocumento: `${opcion.prefijoDoc}-2026-${correlativo}`,
      fechaHora: new Date().toISOString(),
      subAreaId: params.subAreaId,
      tipo: params.tipo,
      tipoEtiqueta: opcion.etiqueta,
      direccion: opcion.direccion,
      itemId: params.item.id,
      itemCodigo: params.item.codigo,
      itemNombre: params.item.nombre,
      numeroLote: params.numeroLote,
      fechaVencimientoLote: params.fechaVencimientoLote,
      cantidad: params.cantidad,
      costoUnitario: params.item.precioUnitario,
      stockAnterior: params.stockAnterior,
      stockPosterior: params.stockPosterior,
      cambios: params.cambios,
      origen: params.origen,
      destino: params.destino,
      documentoReferencia: params.documentoReferencia,
      observaciones: params.observaciones,
      usuarioNombre: rol.usuarioEjemplo,
      usuarioRol: rol.nombre,
    };

    const movsActualizados = [mov, ...this._movimientos()];
    this._movimientos.set(movsActualizados);
    this.guardarStorage(STORAGE_MOVS_KEY, movsActualizados);
    return mov;
  }

  private calcularDiferenciasItem(antes: ItemInventario, despues: ItemInventario): CambioCampo[] {
    const cambios: CambioCampo[] = [];
    const comparar = (campo: string, a: string, b: string): void => {
      if (a !== b) cambios.push({ campo, anterior: a || '-', nuevo: b || '-' });
    };
    comparar('Código', antes.codigo, despues.codigo);
    comparar('Nombre', antes.nombre, despues.nombre);
    comparar('Presentación', antes.presentacion, despues.presentacion);
    comparar('Stock mínimo', String(antes.stockMinimo), String(despues.stockMinimo));
    comparar('Consumo mensual', String(antes.consumoMensual), String(despues.consumoMensual));
    comparar('Precio unitario (S/)', antes.precioUnitario.toFixed(2), despues.precioUnitario.toFixed(2));
    comparar('Ubicación', antes.ubicacion, despues.ubicacion);
    comparar('Fuente', antes.fuente, despues.fuente);
    if (cambios.length === 0) {
      cambios.push({
        campo: 'Ficha técnica',
        anterior: 'Sin cambios numéricos',
        nuevo: 'Revisión / observación confirmada',
      });
    }
    return cambios;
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
    const win = window.open('', '_blank', 'width=900,height=740');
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
    .doc { max-width: 820px; margin: 0 auto; border: 1px solid #cbd5e1; border-radius: 12px; padding: 28px; }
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
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px; }
    th { text-align: left; background: #f8fafc; border-bottom: 2px solid #e2e8f0; padding: 9px 8px; font-size: 11px; text-transform: uppercase; color: #475569; }
    td { padding: 10px 8px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
    .num { text-align: right; }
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
