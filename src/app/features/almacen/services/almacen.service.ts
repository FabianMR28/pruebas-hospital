import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthRolesService } from '../../../core/auth/auth-roles.service';
import { AlmacenSubAreaId, NOMBRES_SUBAREAS } from '../../../core/auth/roles.model';
import {
  CONFIG_SUBAREAS,
  CambioCampoAuditoria,
  DireccionMovimiento,
  DocumentoAuditoria,
  EstadoRequerimiento,
  EstadoStock,
  EstadoStockNivel,
  EstadoVencimientoNivel,
  EvaluacionAlertasItem,
  FilaKardex,
  ItemInventario,
  LoteProducto,
  MovimientoAlmacen,
  OPCIONES_TIPO_MOVIMIENTO,
  RequerimientoProgramacion,
  ResumenKardex,
  ResultadoOperacion,
  SubAreaConfig,
  TIPOS_PRODUCTO,
  TipoMovimientoAlmacen,
  TipoProductoId,
} from '../models/almacen.model';

const STORAGE_ITEMS_KEY = 'goysis_almacen_items_v2';
const STORAGE_MOVS_KEY = 'goysis_almacen_movs_v2';
const STORAGE_AUDIT_KEY = 'goysis_almacen_audit_v2';
const STORAGE_REQS_KEY = 'goysis_almacen_reqs_v2';

const PRESUPUESTO_ANUAL_FARMACIA = 185000;

const LOGO_HOSPITAL_SVG = `
<svg width="46" height="46" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="48" height="48" rx="12" fill="#8c1d3d"/>
  <rect x="3" y="3" width="42" height="42" rx="9" stroke="#f9d0d9" stroke-opacity="0.35" stroke-width="1.5"/>
  <path d="M20 11H28V20H37V28H28V37H20V28H11V20H20V11Z" fill="#ffffff"/>
</svg>`;

const ITEMS_SEED: ItemInventario[] = [
  // Material Médico
  {
    id: 'mm-1',
    codigo: 'MM-0104',
    subAreaId: 'material-medico',
    tipoProducto: 'material-medico',
    nombre: 'Jeringa descartable 10 mL con aguja 21G',
    presentacion: 'Caja x 100 unid.',
    lote: 'JR-2026-A1',
    vencimiento: '2028-04-15',
    noVence: false,
    diasAlertaVencimiento: 60,
    lotes: [
      {
        id: 'lot-mm1-1',
        codigoLote: 'JR-2026-A1',
        vencimiento: '2028-04-15',
        noVence: false,
        stock: 280,
        ubicacion: 'Estante A-02',
        fechaIngreso: '2026-10-12',
        activo: true,
      },
      {
        id: 'lot-mm1-2',
        codigoLote: 'JR-2026-B4',
        vencimiento: '2028-09-20',
        noVence: false,
        stock: 140,
        ubicacion: 'Estante A-02',
        fechaIngreso: '2026-11-28',
        activo: true,
      },
    ],
    stock: 420,
    stockMinimo: 200,
    stockCritico: 100,
    consumoMensual: 180,
    precioUnitario: 24.5,
    ubicacion: 'Estante A-02',
    fuente: 'Programación (OC)',
    activo: true,
  },
  {
    id: 'mm-2',
    codigo: 'MM-0118',
    subAreaId: 'material-medico',
    tipoProducto: 'material-medico',
    nombre: 'Guantes quirúrgicos estériles N° 7.5',
    presentacion: 'Caja x 50 pares',
    lote: 'GQ-2025-88',
    vencimiento: '2027-02-05',
    noVence: false,
    diasAlertaVencimiento: 60,
    lotes: [
      {
        id: 'lot-mm2-1',
        codigoLote: 'GQ-2025-88',
        vencimiento: '2027-02-05',
        noVence: false,
        stock: 35,
        ubicacion: 'Estante A-05',
        fechaIngreso: '2026-08-15',
        activo: true,
      },
      {
        id: 'lot-mm2-2',
        codigoLote: 'GQ-2026-41',
        vencimiento: '2027-10-30',
        noVence: false,
        stock: 50,
        ubicacion: 'Estante A-05',
        fechaIngreso: '2026-11-10',
        activo: true,
      },
    ],
    stock: 85,
    stockMinimo: 120,
    stockCritico: 60,
    consumoMensual: 95,
    precioUnitario: 38.0,
    ubicacion: 'Estante A-05',
    fuente: 'CENARES (PECOSA)',
    activo: true,
  },
  {
    id: 'mm-3',
    codigo: 'MM-0203',
    subAreaId: 'material-medico',
    tipoProducto: 'material-medico',
    nombre: 'Equipo de venoclisis microgotero',
    presentacion: 'Paquete x 25 unid.',
    lote: 'VN-2026-14',
    vencimiento: '2027-11-30',
    noVence: false,
    diasAlertaVencimiento: 60,
    lotes: [
      {
        id: 'lot-mm3-1',
        codigoLote: 'VN-2026-14',
        vencimiento: '2027-11-30',
        noVence: false,
        stock: 260,
        ubicacion: 'Estante B-01',
        fechaIngreso: '2026-12-16',
        activo: true,
      },
    ],
    stock: 260,
    stockMinimo: 150,
    stockCritico: 75,
    consumoMensual: 110,
    precioUnitario: 31.2,
    ubicacion: 'Estante B-01',
    fuente: 'CENARES (PECOSA)',
    activo: true,
  },
  {
    id: 'mm-4',
    codigo: 'MM-0309',
    subAreaId: 'material-medico',
    tipoProducto: 'material-medico',
    nombre: 'Respirador N95 / Kit EPP seguridad oncológica',
    presentacion: 'Caja x 20 unid.',
    lote: 'EP-2026-C2',
    vencimiento: '2027-09-10',
    noVence: false,
    diasAlertaVencimiento: 45,
    lotes: [
      {
        id: 'lot-mm4-1',
        codigoLote: 'EP-2026-C2',
        vencimiento: '2027-09-10',
        noVence: false,
        stock: 44,
        ubicacion: 'Zona Seguridad S-01',
        fechaIngreso: '2026-11-05',
        activo: true,
      },
    ],
    stock: 44,
    stockMinimo: 60,
    stockCritico: 30,
    consumoMensual: 40,
    precioUnitario: 62.0,
    ubicacion: 'Zona Seguridad S-01',
    fuente: 'Programación (OC)',
    activo: true,
    observacion: 'Material de seguridad abastecido a Mezclas Oncológicas (UMO).',
  },
  {
    id: 'mm-5',
    codigo: 'MM-0350',
    subAreaId: 'material-medico',
    tipoProducto: 'material-medico',
    nombre: 'Pinza hemostática Kelly recta acero inoxidable 14 cm',
    presentacion: 'Unidad',
    lote: 'INS-2026-01',
    vencimiento: '',
    noVence: true,
    diasAlertaVencimiento: 60,
    lotes: [
      {
        id: 'lot-mm5-1',
        codigoLote: 'INS-2026-01',
        vencimiento: '',
        noVence: true,
        stock: 32,
        ubicacion: 'Vitrina Instrumental V-01',
        fechaIngreso: '2026-09-10',
        activo: true,
      },
    ],
    stock: 32,
    stockMinimo: 15,
    stockCritico: 8,
    consumoMensual: 4,
    precioUnitario: 85.0,
    ubicacion: 'Vitrina Instrumental V-01',
    fuente: 'Programación (OC)',
    activo: true,
    observacion: 'Instrumental quirúrgico reutilizable — no vence.',
  },
  // Medicamentos
  {
    id: 'med-1',
    codigo: 'MED-0410',
    subAreaId: 'medicamentos',
    tipoProducto: 'medicamento',
    nombre: 'Ceftriaxona 1 g polvo para inyección',
    presentacion: 'Frasco ampolla',
    lote: 'CF-2026-09',
    vencimiento: '2027-06-30',
    noVence: false,
    diasAlertaVencimiento: 60,
    lotes: [
      {
        id: 'lot-med1-1',
        codigoLote: 'CF-2026-09',
        vencimiento: '2027-06-30',
        noVence: false,
        stock: 650,
        ubicacion: 'Estante M-04',
        fechaIngreso: '2026-10-05',
        activo: true,
      },
      {
        id: 'lot-med1-2',
        codigoLote: 'CF-2026-18',
        vencimiento: '2028-01-15',
        noVence: false,
        stock: 500,
        ubicacion: 'Estante M-04',
        fechaIngreso: '2026-12-15',
        activo: true,
      },
    ],
    stock: 1150,
    stockMinimo: 500,
    stockCritico: 250,
    consumoMensual: 460,
    precioUnitario: 4.8,
    ubicacion: 'Estante M-04',
    fuente: 'Programación (OC)',
    activo: true,
  },
  {
    id: 'med-2',
    codigo: 'MED-0452',
    subAreaId: 'medicamentos',
    tipoProducto: 'medicamento',
    nombre: 'Omeprazol 40 mg inyectable',
    presentacion: 'Frasco ampolla',
    lote: 'OM-2025-51',
    vencimiento: '2027-01-20',
    noVence: false,
    diasAlertaVencimiento: 60,
    lotes: [
      {
        id: 'lot-med2-1',
        codigoLote: 'OM-2025-51',
        vencimiento: '2027-01-20',
        noVence: false,
        stock: 80,
        ubicacion: 'Estante M-07',
        fechaIngreso: '2026-06-12',
        activo: true,
      },
      {
        id: 'lot-med2-2',
        codigoLote: 'OM-2026-33',
        vencimiento: '2027-11-18',
        noVence: false,
        stock: 100,
        ubicacion: 'Estante M-07',
        fechaIngreso: '2026-11-20',
        activo: true,
      },
    ],
    stock: 180,
    stockMinimo: 250,
    stockCritico: 120,
    consumoMensual: 220,
    precioUnitario: 6.2,
    ubicacion: 'Estante M-07',
    fuente: 'CENARES (PECOSA)',
    activo: true,
    observacion: 'Lote OM-2025-51 próximo a vencer; priorizar salida FEFO.',
  },
  {
    id: 'med-3',
    codigo: 'MED-0501',
    subAreaId: 'medicamentos',
    tipoProducto: 'medicamento',
    nombre: 'Paracetamol 500 mg tableta',
    presentacion: 'Blíster x 100 tab.',
    lote: 'PC-2026-22',
    vencimiento: '2028-08-12',
    noVence: false,
    diasAlertaVencimiento: 60,
    lotes: [
      {
        id: 'lot-med3-1',
        codigoLote: 'PC-2026-22',
        vencimiento: '2028-08-12',
        noVence: false,
        stock: 740,
        ubicacion: 'Estante M-01',
        fechaIngreso: '2026-11-02',
        activo: true,
      },
    ],
    stock: 740,
    stockMinimo: 300,
    stockCritico: 150,
    consumoMensual: 290,
    precioUnitario: 7.5,
    ubicacion: 'Estante M-01',
    fuente: 'CENARES (PECOSA)',
    activo: true,
  },
  {
    id: 'med-4',
    codigo: 'MED-0615',
    subAreaId: 'medicamentos',
    tipoProducto: 'controlado-psicotropico',
    nombre: 'Meropenem 1 g polvo para solución IV',
    presentacion: 'Frasco ampolla',
    lote: 'MR-2026-03',
    vencimiento: '2027-10-05',
    noVence: false,
    diasAlertaVencimiento: 90,
    lotes: [
      {
        id: 'lot-med4-1',
        codigoLote: 'MR-2026-03',
        vencimiento: '2027-10-05',
        noVence: false,
        stock: 92,
        ubicacion: 'Zona Controlados C-02',
        fechaIngreso: '2026-10-18',
        activo: true,
      },
    ],
    stock: 92,
    stockMinimo: 140,
    stockCritico: 100,
    consumoMensual: 115,
    precioUnitario: 18.9,
    ubicacion: 'Zona Controlados C-02',
    fuente: 'Programación (OC)',
    activo: true,
  },
  {
    id: 'med-5',
    codigo: 'MED-0710',
    subAreaId: 'medicamentos',
    tipoProducto: 'solucion-suero',
    nombre: 'Cloruro de Sodio 0.9% solución IV 1000 mL',
    presentacion: 'Frasco / Bolsa',
    lote: 'CS-2026-40',
    vencimiento: '2028-03-10',
    noVence: false,
    diasAlertaVencimiento: 60,
    lotes: [
      {
        id: 'lot-med5-1',
        codigoLote: 'CS-2026-40',
        vencimiento: '2028-03-10',
        noVence: false,
        stock: 480,
        ubicacion: 'Racks Soluciones S-03',
        fechaIngreso: '2026-12-01',
        activo: true,
      },
    ],
    stock: 480,
    stockMinimo: 250,
    stockCritico: 120,
    consumoMensual: 310,
    precioUnitario: 3.4,
    ubicacion: 'Racks Soluciones S-03',
    fuente: 'CENARES (PECOSA)',
    activo: true,
  },
  // Estrategias Sanitarias
  {
    id: 'est-1',
    codigo: 'EST-0012',
    subAreaId: 'estrategias',
    tipoProducto: 'medicamento',
    nombre: 'Isoniazida + Rifampicina 150/300 mg (TB)',
    presentacion: 'Caja tratamiento x 60 tab.',
    lote: 'TB-2026-17',
    vencimiento: '2027-12-31',
    noVence: false,
    diasAlertaVencimiento: 60,
    lotes: [
      {
        id: 'lot-est1-1',
        codigoLote: 'TB-2026-17',
        vencimiento: '2027-12-31',
        noVence: false,
        stock: 160,
        ubicacion: 'Estrategia TB-01',
        fechaIngreso: '2026-11-12',
        activo: true,
      },
    ],
    stock: 160,
    stockMinimo: 80,
    stockCritico: 40,
    consumoMensual: 55,
    precioUnitario: 0,
    ubicacion: 'Estrategia TB-01',
    fuente: 'CENARES (PECOSA)',
    activo: true,
    observacion: 'Distribución gratuita — fuera de Programación.',
  },
  {
    id: 'est-2',
    codigo: 'EST-0028',
    subAreaId: 'estrategias',
    tipoProducto: 'medicamento',
    nombre: 'Tenofovir / Emtricitabina / Efavirenz (VIH)',
    presentacion: 'Frasco x 30 tab.',
    lote: 'VH-2026-04',
    vencimiento: '2027-07-18',
    noVence: false,
    diasAlertaVencimiento: 60,
    lotes: [
      {
        id: 'lot-est2-1',
        codigoLote: 'VH-2026-04',
        vencimiento: '2027-07-18',
        noVence: false,
        stock: 72,
        ubicacion: 'Estrategia VIH-02',
        fechaIngreso: '2026-12-14',
        activo: true,
      },
    ],
    stock: 72,
    stockMinimo: 90,
    stockCritico: 45,
    consumoMensual: 65,
    precioUnitario: 0,
    ubicacion: 'Estrategia VIH-02',
    fuente: 'Transferencia Hospital Regional',
    activo: true,
  },
  {
    id: 'est-3',
    codigo: 'EST-0041',
    subAreaId: 'estrategias',
    tipoProducto: 'biologico-vacuna',
    nombre: 'Vacuna Influenza Adulto estacional',
    presentacion: 'Vial multidosis (10 dosis)',
    lote: 'IN-2026-F3',
    vencimiento: '2027-01-30',
    noVence: false,
    diasAlertaVencimiento: 60,
    lotes: [
      {
        id: 'lot-est3-1',
        codigoLote: 'IN-2026-F3',
        vencimiento: '2027-01-30',
        noVence: false,
        stock: 38,
        ubicacion: 'Cadena de Frío CF-01',
        fechaIngreso: '2026-10-22',
        activo: true,
      },
    ],
    stock: 38,
    stockMinimo: 30,
    stockCritico: 15,
    consumoMensual: 25,
    precioUnitario: 0,
    ubicacion: 'Cadena de Frío CF-01',
    fuente: 'CENARES (PECOSA)',
    activo: true,
  },
  // Material de Alto Costo
  {
    id: 'ac-1',
    codigo: 'AC-0901',
    subAreaId: 'material-alto-costo',
    tipoProducto: 'alto-costo',
    nombre: 'Stent coronario liberador de everolimus 3.0x18 mm',
    presentacion: 'Unidad estéril',
    lote: 'ST-2026-77',
    vencimiento: '2028-02-20',
    noVence: false,
    diasAlertaVencimiento: 90,
    lotes: [
      {
        id: 'lot-ac1-1',
        codigoLote: 'ST-2026-77',
        vencimiento: '2028-02-20',
        noVence: false,
        stock: 11,
        ubicacion: 'Bóveda Alto Costo B-01',
        fechaIngreso: '2026-11-01',
        activo: true,
      },
    ],
    stock: 11,
    stockMinimo: 6,
    stockCritico: 3,
    consumoMensual: 5,
    precioUnitario: 2450.0,
    ubicacion: 'Bóveda Alto Costo B-01',
    fuente: 'Proveedor Externo',
    activo: true,
  },
  {
    id: 'ac-2',
    codigo: 'AC-0914',
    subAreaId: 'material-alto-costo',
    tipoProducto: 'alto-costo',
    nombre: 'Prótesis total de cadera cementada titanio',
    presentacion: 'Set completo',
    lote: 'PC-2026-12',
    vencimiento: '',
    noVence: true,
    diasAlertaVencimiento: 60,
    lotes: [
      {
        id: 'lot-ac2-1',
        codigoLote: 'PC-2026-12',
        vencimiento: '',
        noVence: true,
        stock: 4,
        ubicacion: 'Bóveda Alto Costo B-03',
        fechaIngreso: '2026-10-14',
        activo: true,
      },
    ],
    stock: 4,
    stockMinimo: 5,
    stockCritico: 2,
    consumoMensual: 3,
    precioUnitario: 4800.0,
    ubicacion: 'Bóveda Alto Costo B-03',
    fuente: 'Proveedor Externo',
    activo: true,
    observacion: 'Implante de titanio sin fecha de caducidad.',
  },
  {
    id: 'ac-3',
    codigo: 'AC-0922',
    subAreaId: 'material-alto-costo',
    tipoProducto: 'alto-costo',
    nombre: 'Malla quirúrgica de polipropileno 30x30 cm',
    presentacion: 'Unidad estéril',
    lote: 'MQ-2026-39',
    vencimiento: '2028-06-15',
    noVence: false,
    diasAlertaVencimiento: 60,
    lotes: [
      {
        id: 'lot-ac3-1',
        codigoLote: 'MQ-2026-39',
        vencimiento: '2028-06-15',
        noVence: false,
        stock: 19,
        ubicacion: 'Bóveda Alto Costo B-02',
        fechaIngreso: '2026-12-17',
        activo: true,
      },
    ],
    stock: 19,
    stockMinimo: 10,
    stockCritico: 5,
    consumoMensual: 8,
    precioUnitario: 390.0,
    ubicacion: 'Bóveda Alto Costo B-02',
    fuente: 'Reingreso Sala de Operaciones',
    activo: true,
  },
  // Laboratorio
  {
    id: 'lab-1',
    codigo: 'LAB-0102',
    subAreaId: 'laboratorio',
    tipoProducto: 'reactivo-laboratorio',
    nombre: 'Reactivo diluyente para hemograma automatizado',
    presentacion: 'Galón x 20 L',
    lote: 'RH-2026-11',
    vencimiento: '2027-08-22',
    noVence: false,
    diasAlertaVencimiento: 45,
    lotes: [
      {
        id: 'lot-lab1-1',
        codigoLote: 'RH-2026-11',
        vencimiento: '2027-08-22',
        noVence: false,
        stock: 18,
        ubicacion: 'Almacén Lab L-01',
        fechaIngreso: '2026-11-18',
        activo: true,
      },
    ],
    stock: 18,
    stockMinimo: 10,
    stockCritico: 5,
    consumoMensual: 7,
    precioUnitario: 215.0,
    ubicacion: 'Almacén Lab L-01',
    fuente: 'Compra Directa Laboratorio',
    activo: true,
  },
  {
    id: 'lab-2',
    codigo: 'LAB-0148',
    subAreaId: 'laboratorio',
    tipoProducto: 'reactivo-laboratorio',
    nombre: 'Tubos al vacío con EDTA K3 tapa lila 4 mL',
    presentacion: 'Gradilla x 100 unid.',
    lote: 'TB-2026-64',
    vencimiento: '2027-12-01',
    noVence: false,
    diasAlertaVencimiento: 60,
    lotes: [
      {
        id: 'lot-lab2-1',
        codigoLote: 'TB-2026-64',
        vencimiento: '2027-12-01',
        noVence: false,
        stock: 34,
        ubicacion: 'Almacén Lab L-03',
        fechaIngreso: '2026-11-29',
        activo: true,
      },
    ],
    stock: 34,
    stockMinimo: 40,
    stockCritico: 20,
    consumoMensual: 32,
    precioUnitario: 42.0,
    ubicacion: 'Almacén Lab L-03',
    fuente: 'Compra Directa Laboratorio',
    activo: true,
  },
  {
    id: 'lab-3',
    codigo: 'LAB-0210',
    subAreaId: 'laboratorio',
    tipoProducto: 'reactivo-laboratorio',
    nombre: 'Kit prueba rápida Dengue NS1 / IgG / IgM',
    presentacion: 'Caja x 25 pruebas',
    lote: 'DG-2026-08',
    vencimiento: '2027-02-10',
    noVence: false,
    diasAlertaVencimiento: 60,
    lotes: [
      {
        id: 'lot-lab3-1',
        codigoLote: 'DG-2026-08',
        vencimiento: '2027-02-10',
        noVence: false,
        stock: 22,
        ubicacion: 'Almacén Lab L-05',
        fechaIngreso: '2026-10-08',
        activo: true,
      },
    ],
    stock: 22,
    stockMinimo: 15,
    stockCritico: 8,
    consumoMensual: 12,
    precioUnitario: 145.0,
    ubicacion: 'Almacén Lab L-05',
    fuente: 'Compra Directa Laboratorio',
    activo: true,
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
    loteId: 'lot-mm3-1',
    loteCodigo: 'VN-2026-14',
    loteVencimiento: '2027-11-30',
    cantidad: 260,
    precioUnitario: 31.2,
    origen: 'CENARES (PECOSA)',
    destino: 'Almacén Material Médico',
    documentoReferencia: 'PECOSA N° 0041-2026-CENARES',
    asunto: 'Abastecimiento regular mensual CENARES',
    observaciones: 'Recepción conforme con acta de verificación.',
    usuarioNombre: 'QF. Lucía Mendoza',
    usuarioRol: 'Encargado de Material Médico',
    confirmadoPor: 'Dra. Carmen Quispe (Jefe de Almacén)',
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
    loteId: 'lot-mm4-1',
    loteCodigo: 'EP-2026-C2',
    loteVencimiento: '2027-09-10',
    cantidad: 16,
    precioUnitario: 62.0,
    origen: 'Almacén Material Médico',
    destino: 'Unidad de Mezclas Oncológicas (UMO)',
    documentoReferencia: 'REQ-UMO-019',
    asunto: 'Dotación semanal EPP para preparación oncológica',
    observaciones: 'Dotación semanal de material de bioseguridad.',
    usuarioNombre: 'QF. Lucía Mendoza',
    usuarioRol: 'Encargado de Material Médico',
    confirmadoPor: 'Dra. Carmen Quispe (Jefe de Almacén)',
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
    loteId: 'lot-med1-2',
    loteCodigo: 'CF-2026-18',
    loteVencimiento: '2028-01-15',
    cantidad: 500,
    precioUnitario: 4.8,
    origen: 'Programación (OC)',
    destino: 'Almacén Medicamentos',
    documentoReferencia: 'O.C. N° 0028-2026',
    asunto: 'Ingreso de lote por compra trimestral programada',
    observaciones: 'Compra trimestral ejecutada desde Programación.',
    usuarioNombre: 'QF. Raúl Herrera',
    usuarioRol: 'Encargado de Medicamentos',
    confirmadoPor: 'Dra. Carmen Quispe (Jefe de Almacén)',
  },
  {
    id: 'mov-3b',
    codigoDocumento: 'SAL-2026-0052',
    fechaHora: '2026-12-18T10:15:00',
    subAreaId: 'medicamentos',
    tipo: 'salida-dispensacion',
    tipoEtiqueta: 'Salida a Farmacia Central / Dispensación',
    direccion: 'salida',
    itemId: 'med-1',
    itemCodigo: 'MED-0410',
    itemNombre: 'Ceftriaxona 1 g polvo para inyección',
    loteId: 'lot-med1-1',
    loteCodigo: 'CF-2026-09',
    loteVencimiento: '2027-06-30',
    cantidad: 120,
    precioUnitario: 4.8,
    origen: 'Almacén Medicamentos',
    destino: 'Farmacia Central (consultorio externo)',
    documentoReferencia: 'VALE-FC-104',
    asunto: 'Reposición diaria de antimicrobianos a Farmacia Central',
    observaciones: 'Salida FEFO priorizando lote CF-2026-09.',
    usuarioNombre: 'QF. Raúl Herrera',
    usuarioRol: 'Encargado de Medicamentos',
    confirmadoPor: 'Dra. Carmen Quispe (Jefe de Almacén)',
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
    loteId: 'lot-med2-1',
    loteCodigo: 'OM-2025-51',
    loteVencimiento: '2027-01-20',
    cantidad: 25,
    precioUnitario: 6.2,
    origen: 'Farmacia Central',
    destino: 'Zona de Cuarentena / Almacén',
    documentoReferencia: 'ACTA-DEV-007',
    asunto: 'Devolución preventiva de lote próximo a vencer',
    observaciones: 'Lote próximo a vencer devuelto para gestión de canje.',
    usuarioNombre: 'QF. Raúl Herrera',
    usuarioRol: 'Encargado de Medicamentos',
    confirmadoPor: 'Dra. Carmen Quispe (Jefe de Almacén)',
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
    loteId: 'lot-est2-1',
    loteCodigo: 'VH-2026-04',
    loteVencimiento: '2027-07-18',
    cantidad: 30,
    precioUnitario: 0,
    origen: 'Transferencia Hospital Regional',
    destino: 'Estrategia VIH-02',
    documentoReferencia: 'GUIA-TRF-088',
    asunto: 'Transferencia interhospitalaria de esquema TARGA',
    observaciones: 'Abastecimiento adicional fuera de Programación.',
    usuarioNombre: 'QF. Valeria Torres',
    usuarioRol: 'Encargado de Estrategias Sanitarias',
    confirmadoPor: 'Dra. Carmen Quispe (Jefe de Almacén)',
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
    loteId: 'lot-ac1-1',
    loteCodigo: 'ST-2026-77',
    loteVencimiento: '2028-02-20',
    cantidad: 2,
    precioUnitario: 2450.0,
    origen: 'Bóveda Alto Costo',
    destino: 'Farmacia de Sala de Operaciones',
    documentoReferencia: 'PROG-QX-405',
    asunto: 'Entrega programada para intervención hemodinámica',
    observaciones: 'Entrega exclusiva a personal asistencial de quirófano.',
    usuarioNombre: 'QF. Marco Salazar',
    usuarioRol: 'Encargado de Material de Alto Costo',
    confirmadoPor: 'Dra. Carmen Quispe (Jefe de Almacén)',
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
    loteId: 'lot-ac3-1',
    loteCodigo: 'MQ-2026-39',
    loteVencimiento: '2028-06-15',
    cantidad: 2,
    precioUnitario: 390.0,
    origen: 'Servicio de Medicina (Sobrante)',
    destino: 'Bóveda Alto Costo B-02',
    documentoReferencia: 'DEV-MED-012',
    asunto: 'Reingreso trazable de material sobrante sellado',
    observaciones: 'Empaque sellado e íntegro; reingresado con trazabilidad.',
    usuarioNombre: 'QF. Marco Salazar',
    usuarioRol: 'Encargado de Material de Alto Costo',
    confirmadoPor: 'Dra. Carmen Quispe (Jefe de Almacén)',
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
    loteId: 'lot-lab1-1',
    loteCodigo: 'RH-2026-11',
    loteVencimiento: '2027-08-22',
    cantidad: 3,
    precioUnitario: 215.0,
    origen: 'Almacén Lab L-01',
    destino: 'Área Hematología',
    documentoReferencia: 'ICI-LAB-DIC',
    asunto: 'Consumo interno área Hematología para ICI',
    observaciones: 'Consumo registrado para consolidación del ICI general.',
    usuarioNombre: 'TM. Elena Vargas',
    usuarioRol: 'Encargado de Laboratorio',
    confirmadoPor: 'Dra. Carmen Quispe (Jefe de Almacén)',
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
    confirmadoPor: 'Dra. Carmen Quispe (Jefe de Almacén)',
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
    confirmadoPor: 'Dra. Carmen Quispe (Jefe de Almacén)',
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
    confirmadoPor: 'Dra. Carmen Quispe (Jefe de Almacén)',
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
      this.normalizarItem(i),
    ),
  );
  private readonly _movimientos = signal<MovimientoAlmacen[]>(
    this.cargarStorage<MovimientoAlmacen[]>(STORAGE_MOVS_KEY, MOVS_SEED),
  );
  private readonly _auditorias = signal<DocumentoAuditoria[]>(
    this.cargarStorage<DocumentoAuditoria[]>(STORAGE_AUDIT_KEY, []),
  );
  private readonly _requerimientos = signal<RequerimientoProgramacion[]>(
    this.cargarStorage<RequerimientoProgramacion[]>(STORAGE_REQS_KEY, REQS_SEED),
  );

  readonly items = this._items.asReadonly();
  readonly movimientos = this._movimientos.asReadonly();
  readonly auditorias = this._auditorias.asReadonly();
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

  obtenerTipoProductoEtiqueta(tipo: TipoProductoId): string {
    return TIPOS_PRODUCTO.find((t) => t.id === tipo)?.etiquetaCorta ?? tipo;
  }

  obtenerItemsPorSubArea(subAreaId: AlmacenSubAreaId, incluirInactivos = false): ItemInventario[] {
    const base =
      subAreaId === 'programacion'
        ? this._items().filter(
            (i) => i.subAreaId === 'material-medico' || i.subAreaId === 'medicamentos',
          )
        : this._items().filter((i) => i.subAreaId === subAreaId);
    return incluirInactivos ? base : base.filter((i) => i.activo);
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

  obtenerAuditoriasPorSubArea(subAreaId: AlmacenSubAreaId): DocumentoAuditoria[] {
    const lista =
      subAreaId === 'programacion'
        ? this._auditorias()
        : this._auditorias().filter((a) => a.subAreaId === subAreaId);
    return [...lista].sort((a, b) => b.fechaHora.localeCompare(a.fechaHora));
  }

  evaluarAlertasItem(item: ItemInventario): EvaluacionAlertasItem {
    let estadoStock: EstadoStockNivel = 'disponible';
    if (item.stock <= 0) {
      estadoStock = 'agotado';
    } else if (item.stock <= item.stockCritico) {
      estadoStock = 'critico';
    } else if (item.stock <= item.stockMinimo) {
      estadoStock = 'bajo';
    }

    if (item.noVence) {
      return {
        estadoStock,
        estadoVencimiento: 'no-vence',
        diasParaVencerMin: null,
        lotesPorVencer: 0,
        lotesVencidos: 0,
        tieneAlertaStock: estadoStock !== 'disponible',
        tieneAlertaVencimiento: false,
        tieneAlgunaAlerta: estadoStock !== 'disponible',
      };
    }

    const lotesConStock = item.lotes.filter((l) => l.activo && l.stock > 0 && !l.noVence && l.vencimiento);
    const lotesAEvaluar = lotesConStock.length > 0 ? lotesConStock : item.lotes.filter((l) => l.activo && !l.noVence && l.vencimiento);

    let diasMin: number | null = null;
    let lotesPorVencer = 0;
    let lotesVencidos = 0;
    const umbral = Math.max(1, item.diasAlertaVencimiento || 60);

    for (const lote of lotesAEvaluar) {
      const dias = this.calcularDiasParaVencer(lote.vencimiento);
      if (diasMin === null || dias < diasMin) {
        diasMin = dias;
      }
      if (dias <= 0) {
        lotesVencidos++;
      } else if (dias <= umbral) {
        lotesPorVencer++;
      }
    }

    if (diasMin === null && item.vencimiento) {
      diasMin = this.calcularDiasParaVencer(item.vencimiento);
      if (diasMin <= 0) lotesVencidos = 1;
      else if (diasMin <= umbral) lotesPorVencer = 1;
    }

    let estadoVencimiento: EstadoVencimientoNivel = 'vigente';
    if (lotesVencidos > 0) {
      estadoVencimiento = 'vencido';
    } else if (lotesPorVencer > 0) {
      estadoVencimiento = 'por-vencer';
    }

    const tieneAlertaStock = estadoStock !== 'disponible';
    const tieneAlertaVencimiento = estadoVencimiento === 'por-vencer' || estadoVencimiento === 'vencido';

    return {
      estadoStock,
      estadoVencimiento,
      diasParaVencerMin: diasMin,
      lotesPorVencer,
      lotesVencidos,
      tieneAlertaStock,
      tieneAlertaVencimiento,
      tieneAlgunaAlerta: tieneAlertaStock || tieneAlertaVencimiento,
    };
  }

  evaluarAlertasLote(item: ItemInventario, lote: LoteProducto): { estado: EstadoVencimientoNivel; dias: number | null } {
    if (item.noVence || lote.noVence || !lote.vencimiento) {
      return { estado: 'no-vence', dias: null };
    }
    const dias = this.calcularDiasParaVencer(lote.vencimiento);
    const umbral = Math.max(1, item.diasAlertaVencimiento || 60);
    if (dias <= 0) return { estado: 'vencido', dias };
    if (dias <= umbral) return { estado: 'por-vencer', dias };
    return { estado: 'vigente', dias };
  }

  evaluarEstadoStock(item: ItemInventario): EstadoStock {
    const evalAlertas = this.evaluarAlertasItem(item);
    if (evalAlertas.estadoVencimiento === 'vencido') return 'vencido';
    if (evalAlertas.estadoVencimiento === 'por-vencer') return 'por-vencer';
    return evalAlertas.estadoStock;
  }

  etiquetaEstadoStock(estado: EstadoStock): string {
    switch (estado) {
      case 'disponible':
        return 'Disponible';
      case 'bajo':
        return 'Stock bajo';
      case 'critico':
        return 'Crítico';
      case 'agotado':
        return 'Agotado';
      case 'por-vencer':
        return 'Por vencer';
      case 'vencido':
        return 'Vencido';
    }
  }

  obtenerLoteSugeridoFefo(item: ItemInventario): LoteProducto | null {
    const activosConStock = item.lotes.filter((l) => l.activo && l.stock > 0);
    if (activosConStock.length === 0) {
      return item.lotes.find((l) => l.activo) ?? null;
    }
    return [...activosConStock].sort((a, b) => {
      if (a.noVence && b.noVence) return a.fechaIngreso.localeCompare(b.fechaIngreso);
      if (a.noVence) return 1;
      if (b.noVence) return -1;
      return a.vencimiento.localeCompare(b.vencimiento);
    })[0];
  }

  private calcularDiasParaVencer(fechaIso: string): number {
    if (!fechaIso) return 9999;
    const ahora = new Date();
    const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
    const [anio, mes, dia] = fechaIso.split('-').map(Number);
    const vence = new Date(anio, (mes || 1) - 1, dia || 1);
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
    payload: {
      codigo: string;
      tipoProducto: TipoProductoId;
      nombre: string;
      presentacion: string;
      lote: string;
      vencimiento: string;
      noVence: boolean;
      diasAlertaVencimiento: number;
      stock: number;
      stockMinimo: number;
      stockCritico: number;
      consumoMensual: number;
      precioUnitario: number;
      ubicacion: string;
      fuente: string;
      activo: boolean;
      observacion?: string;
    },
    auditoriaMeta: { asunto: string; confirmadoPor: string },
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

    const stockInicial = Math.max(0, Math.floor(Number(payload.stock) || 0));
    const stockMinimo = Math.max(0, Math.floor(Number(payload.stockMinimo) || 0));
    const stockCritico = Math.max(0, Math.floor(Number(payload.stockCritico) || 0));
    const diasAlerta = Math.max(1, Math.floor(Number(payload.diasAlertaVencimiento) || 60));
    const noVence = Boolean(payload.noVence);
    const codigoLote = payload.lote.trim().toUpperCase() || `LT-${new Date().getFullYear()}-01`;
    const vencimiento = noVence ? '' : payload.vencimiento || '2027-12-31';
    const ubicacion = payload.ubicacion.trim() || 'Por asignar';
    const itemId = `item-${Date.now()}`;

    const loteInicial: LoteProducto = {
      id: `lot-${Date.now()}`,
      codigoLote,
      vencimiento,
      noVence,
      stock: stockInicial,
      ubicacion,
      fechaIngreso: new Date().toISOString().slice(0, 10),
      activo: true,
    };

    const nuevo: ItemInventario = {
      id: itemId,
      codigo: payload.codigo.trim().toUpperCase(),
      subAreaId,
      tipoProducto: payload.tipoProducto,
      nombre: payload.nombre.trim(),
      presentacion: payload.presentacion.trim() || 'Unidad',
      lote: codigoLote,
      vencimiento,
      noVence,
      diasAlertaVencimiento: diasAlerta,
      lotes: [loteInicial],
      stock: stockInicial,
      stockMinimo,
      stockCritico,
      consumoMensual: Math.max(0, Number(payload.consumoMensual) || 0),
      precioUnitario: Math.max(0, Number(payload.precioUnitario) || 0),
      ubicacion,
      fuente: payload.fuente.trim() || 'Registro manual',
      activo: payload.activo ?? true,
      observacion: payload.observacion?.trim() || undefined,
    };

    const actualizados = [nuevo, ...this._items()];
    this._items.set(actualizados);
    this.guardarStorage(STORAGE_ITEMS_KEY, actualizados);

    if (stockInicial > 0) {
      this.crearMovimientoInterno({
        subAreaId,
        item: nuevo,
        lote: loteInicial,
        tipo: 'ajuste-ingreso',
        cantidad: stockInicial,
        origen: nuevo.fuente,
        destino: NOMBRES_SUBAREAS[subAreaId],
        documentoReferencia: 'INV-INICIAL',
        asunto: auditoriaMeta.asunto || `Registro inicial de producto ${nuevo.codigo}`,
        observaciones: 'Stock inicial al registrar producto en el sistema.',
        confirmadoPor: auditoriaMeta.confirmadoPor,
      });
    }

    const auditoria = this.registrarDocumentoAuditoria({
      subAreaId,
      accion: 'creacion-producto',
      accionEtiqueta: 'Registro de Nuevo Producto',
      asunto: auditoriaMeta.asunto.trim() || `Alta de producto ${nuevo.nombre}`,
      item: nuevo,
      loteCodigo: loteInicial.codigoLote,
      detalleResumen: `Producto registrado con stock inicial de ${stockInicial} unid. (Lote ${loteInicial.codigoLote}).`,
      cambios: [
        { campo: 'Código / Nombre', anterior: '—', nuevo: `${nuevo.codigo} · ${nuevo.nombre}` },
        { campo: 'Tipo de producto', anterior: '—', nuevo: this.obtenerTipoProductoEtiqueta(nuevo.tipoProducto) },
        { campo: 'Lote inicial', anterior: '—', nuevo: `${loteInicial.codigoLote} (${this.formatearFecha(loteInicial.vencimiento, nuevo.noVence)})` },
        { campo: 'Alertas', anterior: '—', nuevo: `Mín: ${stockMinimo} | Crít: ${stockCritico} | Venc: ${nuevo.noVence ? 'No vence' : `${diasAlerta} días`}` },
      ],
      confirmadoPor: auditoriaMeta.confirmadoPor,
    });

    return {
      ok: true,
      codigoEstado: 200,
      mensaje: `Producto "${nuevo.nombre}" registrado en ${NOMBRES_SUBAREAS[subAreaId]}.`,
      data: nuevo,
      auditoria,
    };
  }

  editarItem(
    subAreaId: AlmacenSubAreaId,
    itemId: string,
    cambios: {
      codigo: string;
      tipoProducto: TipoProductoId;
      nombre: string;
      presentacion: string;
      noVence: boolean;
      diasAlertaVencimiento: number;
      stockMinimo: number;
      stockCritico: number;
      consumoMensual: number;
      precioUnitario: number;
      ubicacion: string;
      fuente: string;
      activo: boolean;
      observacion?: string;
    },
    auditoriaMeta: { asunto: string; confirmadoPor: string },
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

    const noVence = Boolean(cambios.noVence);
    const lotesActualizados = existente.lotes.map((l) => ({
      ...l,
      noVence,
      vencimiento: noVence ? '' : l.vencimiento || existente.vencimiento || '2027-12-31',
    }));

    const editadoBase: ItemInventario = {
      ...existente,
      codigo: cambios.codigo.trim().toUpperCase() || existente.codigo,
      tipoProducto: cambios.tipoProducto,
      nombre: cambios.nombre.trim() || existente.nombre,
      presentacion: cambios.presentacion.trim() || existente.presentacion,
      noVence,
      diasAlertaVencimiento: Math.max(1, Math.floor(Number(cambios.diasAlertaVencimiento) || 60)),
      stockMinimo: Math.max(0, Math.floor(Number(cambios.stockMinimo) || 0)),
      stockCritico: Math.max(0, Math.floor(Number(cambios.stockCritico) || 0)),
      consumoMensual: Math.max(0, Number(cambios.consumoMensual) || 0),
      precioUnitario: Math.max(0, Number(cambios.precioUnitario) || 0),
      ubicacion: cambios.ubicacion.trim() || existente.ubicacion,
      fuente: cambios.fuente.trim() || existente.fuente,
      activo: Boolean(cambios.activo),
      observacion: cambios.observacion?.trim() || undefined,
      lotes: lotesActualizados,
    };

    const editado = this.recalcularResumenItem(editadoBase);
    const listaCambios = this.detectarCambiosItem(existente, editado);

    const actualizados = actual.map((i) => (i.id === itemId ? editado : i));
    this._items.set(actualizados);
    this.guardarStorage(STORAGE_ITEMS_KEY, actualizados);

    const auditoria = this.registrarDocumentoAuditoria({
      subAreaId,
      accion: 'edicion-producto',
      accionEtiqueta: 'Modificación de Ficha de Producto',
      asunto: auditoriaMeta.asunto.trim() || `Actualización de datos de ${editado.nombre}`,
      item: editado,
      detalleResumen:
        listaCambios.length > 0
          ? `Se actualizaron ${listaCambios.length} campo(s) del producto.`
          : 'Confirmación de datos de producto sin variaciones de valores.',
      cambios:
        listaCambios.length > 0
          ? listaCambios
          : [{ campo: 'Revisión', anterior: 'Sin cambios', nuevo: 'Datos verificados' }],
      confirmadoPor: auditoriaMeta.confirmadoPor,
    });

    return {
      ok: true,
      codigoEstado: 200,
      mensaje: `Producto "${editado.nombre}" actualizado. Documento de auditoría ${auditoria.codigoDocumento} generado.`,
      data: editado,
      auditoria,
    };
  }

  cambiarEstadoActivo(
    subAreaId: AlmacenSubAreaId,
    itemId: string,
    activo: boolean,
    auditoriaMeta: { asunto: string; confirmadoPor: string },
  ): ResultadoOperacion<ItemInventario> {
    const denegado = this.validarPermisoEdicion<ItemInventario>(subAreaId);
    if (denegado) return denegado;

    const existente = this._items().find((i) => i.id === itemId && i.subAreaId === subAreaId);
    if (!existente) {
      return { ok: false, codigoEstado: 404, mensaje: 'Producto no encontrado.' };
    }

    const editado: ItemInventario = { ...existente, activo };
    const actualizados = this._items().map((i) => (i.id === itemId ? editado : i));
    this._items.set(actualizados);
    this.guardarStorage(STORAGE_ITEMS_KEY, actualizados);

    const accionTexto = activo ? 'Reactivación de Producto' : 'Inactivación de Producto';
    const auditoria = this.registrarDocumentoAuditoria({
      subAreaId,
      accion: 'cambio-estado-activo',
      accionEtiqueta: accionTexto,
      asunto: auditoriaMeta.asunto.trim() || `${accionTexto}: ${editado.nombre}`,
      item: editado,
      detalleResumen: `El producto pasó de estado ${existente.activo ? 'ACTIVO' : 'INACTIVO'} a ${activo ? 'ACTIVO' : 'INACTIVO'}.`,
      cambios: [
        {
          campo: 'Estado en catálogo',
          anterior: existente.activo ? 'Activo' : 'Inactivo',
          nuevo: activo ? 'Activo' : 'Inactivo',
        },
      ],
      confirmadoPor: auditoriaMeta.confirmadoPor,
    });

    return {
      ok: true,
      codigoEstado: 200,
      mensaje: `Producto "${editado.nombre}" marcado como ${activo ? 'ACTIVO' : 'INACTIVO'}.`,
      data: editado,
      auditoria,
    };
  }

  agregarLote(
    subAreaId: AlmacenSubAreaId,
    itemId: string,
    payload: {
      codigoLote: string;
      vencimiento: string;
      stock: number;
      ubicacion: string;
    },
    auditoriaMeta: { asunto: string; confirmadoPor: string },
  ): ResultadoOperacion<ItemInventario> {
    const denegado = this.validarPermisoEdicion<ItemInventario>(subAreaId);
    if (denegado) return denegado;

    const existente = this._items().find((i) => i.id === itemId && i.subAreaId === subAreaId);
    if (!existente) {
      return { ok: false, codigoEstado: 404, mensaje: 'Producto no encontrado.' };
    }

    const codigoLote = payload.codigoLote.trim().toUpperCase();
    if (!codigoLote) {
      return { ok: false, codigoEstado: 400, mensaje: 'El código de lote es obligatorio.' };
    }

    if (existente.lotes.some((l) => l.codigoLote.toUpperCase() === codigoLote)) {
      return {
        ok: false,
        codigoEstado: 400,
        mensaje: `El lote "${codigoLote}" ya existe en este producto.`,
      };
    }

    const stockLote = Math.max(0, Math.floor(Number(payload.stock) || 0));
    const nuevoLote: LoteProducto = {
      id: `lot-${Date.now()}`,
      codigoLote,
      vencimiento: existente.noVence ? '' : payload.vencimiento || '2027-12-31',
      noVence: existente.noVence,
      stock: stockLote,
      ubicacion: payload.ubicacion.trim() || existente.ubicacion,
      fechaIngreso: new Date().toISOString().slice(0, 10),
      activo: true,
    };

    const editado = this.recalcularResumenItem({
      ...existente,
      lotes: [...existente.lotes, nuevoLote],
    });

    const actualizados = this._items().map((i) => (i.id === itemId ? editado : i));
    this._items.set(actualizados);
    this.guardarStorage(STORAGE_ITEMS_KEY, actualizados);

    if (stockLote > 0) {
      this.crearMovimientoInterno({
        subAreaId,
        item: editado,
        lote: nuevoLote,
        tipo: 'ajuste-ingreso',
        cantidad: stockLote,
        origen: editado.fuente,
        destino: nuevoLote.ubicacion,
        documentoReferencia: `LOTE-${codigoLote}`,
        asunto: auditoriaMeta.asunto || `Alta de nuevo lote ${codigoLote}`,
        observaciones: 'Registro directo de nuevo lote en ficha de producto.',
        confirmadoPor: auditoriaMeta.confirmadoPor,
      });
    }

    const auditoria = this.registrarDocumentoAuditoria({
      subAreaId,
      accion: 'gestion-lote',
      accionEtiqueta: 'Registro de Nuevo Lote',
      asunto: auditoriaMeta.asunto.trim() || `Nuevo lote ${codigoLote} para ${editado.nombre}`,
      item: editado,
      loteCodigo: codigoLote,
      detalleResumen: `Se agregó el lote ${codigoLote} con ${stockLote} unid. (Venc: ${this.formatearFecha(nuevoLote.vencimiento, editado.noVence)}).`,
      cambios: [
        { campo: 'Nuevo Lote', anterior: '—', nuevo: codigoLote },
        { campo: 'Vencimiento', anterior: '—', nuevo: this.formatearFecha(nuevoLote.vencimiento, editado.noVence) },
        { campo: 'Stock lote', anterior: '0', nuevo: String(stockLote) },
      ],
      confirmadoPor: auditoriaMeta.confirmadoPor,
    });

    return {
      ok: true,
      codigoEstado: 200,
      mensaje: `Lote ${codigoLote} agregado. Documento ${auditoria.codigoDocumento} generado.`,
      data: editado,
      auditoria,
    };
  }

  editarLote(
    subAreaId: AlmacenSubAreaId,
    itemId: string,
    loteId: string,
    cambios: {
      codigoLote: string;
      vencimiento: string;
      stock: number;
      ubicacion: string;
      activo: boolean;
    },
    auditoriaMeta: { asunto: string; confirmadoPor: string },
  ): ResultadoOperacion<ItemInventario> {
    const denegado = this.validarPermisoEdicion<ItemInventario>(subAreaId);
    if (denegado) return denegado;

    const existente = this._items().find((i) => i.id === itemId && i.subAreaId === subAreaId);
    if (!existente) {
      return { ok: false, codigoEstado: 404, mensaje: 'Producto no encontrado.' };
    }

    const loteActual = existente.lotes.find((l) => l.id === loteId);
    if (!loteActual) {
      return { ok: false, codigoEstado: 404, mensaje: 'Lote no encontrado.' };
    }

    const nuevoStock = Math.max(0, Math.floor(Number(cambios.stock) || 0));
    const nuevoCodigo = cambios.codigoLote.trim().toUpperCase() || loteActual.codigoLote;
    const nuevoVenc = existente.noVence ? '' : cambios.vencimiento || loteActual.vencimiento;
    const nuevaUbicacion = cambios.ubicacion.trim() || loteActual.ubicacion;

    const loteEditado: LoteProducto = {
      ...loteActual,
      codigoLote: nuevoCodigo,
      vencimiento: nuevoVenc,
      stock: nuevoStock,
      ubicacion: nuevaUbicacion,
      activo: Boolean(cambios.activo),
    };

    const editado = this.recalcularResumenItem({
      ...existente,
      lotes: existente.lotes.map((l) => (l.id === loteId ? loteEditado : l)),
    });

    const actualizados = this._items().map((i) => (i.id === itemId ? editado : i));
    this._items.set(actualizados);
    this.guardarStorage(STORAGE_ITEMS_KEY, actualizados);

    const diffStock = nuevoStock - loteActual.stock;
    if (diffStock !== 0) {
      this.crearMovimientoInterno({
        subAreaId,
        item: editado,
        lote: loteEditado,
        tipo: diffStock > 0 ? 'ajuste-ingreso' : 'ajuste-salida',
        cantidad: Math.abs(diffStock),
        origen: diffStock > 0 ? 'Ajuste de inventario' : loteEditado.ubicacion,
        destino: diffStock > 0 ? loteEditado.ubicacion : 'Ajuste de inventario',
        documentoReferencia: `AJ-LOTE-${loteEditado.codigoLote}`,
        asunto: auditoriaMeta.asunto || `Ajuste de stock en lote ${loteEditado.codigoLote}`,
        observaciones: `Modificación de stock en lote de ${loteActual.stock} a ${nuevoStock} unid.`,
        confirmadoPor: auditoriaMeta.confirmadoPor,
      });
    }

    const listaCambios: CambioCampoAuditoria[] = [];
    if (loteActual.codigoLote !== loteEditado.codigoLote) {
      listaCambios.push({ campo: 'Código de lote', anterior: loteActual.codigoLote, nuevo: loteEditado.codigoLote });
    }
    if (loteActual.vencimiento !== loteEditado.vencimiento) {
      listaCambios.push({
        campo: 'Vencimiento lote',
        anterior: this.formatearFecha(loteActual.vencimiento, existente.noVence),
        nuevo: this.formatearFecha(loteEditado.vencimiento, existente.noVence),
      });
    }
    if (loteActual.stock !== loteEditado.stock) {
      listaCambios.push({ campo: 'Stock lote', anterior: String(loteActual.stock), nuevo: String(loteEditado.stock) });
    }
    if (loteActual.ubicacion !== loteEditado.ubicacion) {
      listaCambios.push({ campo: 'Ubicación', anterior: loteActual.ubicacion, nuevo: loteEditado.ubicacion });
    }
    if (loteActual.activo !== loteEditado.activo) {
      listaCambios.push({
        campo: 'Estado lote',
        anterior: loteActual.activo ? 'Activo' : 'Inactivo',
        nuevo: loteEditado.activo ? 'Activo' : 'Inactivo',
      });
    }

    const auditoria = this.registrarDocumentoAuditoria({
      subAreaId,
      accion: 'gestion-lote',
      accionEtiqueta: 'Modificación de Lote',
      asunto: auditoriaMeta.asunto.trim() || `Actualización de lote ${loteEditado.codigoLote}`,
      item: editado,
      loteCodigo: loteEditado.codigoLote,
      detalleResumen: `Lote ${loteEditado.codigoLote} actualizado (Stock actual del lote: ${loteEditado.stock} unid.).`,
      cambios:
        listaCambios.length > 0
          ? listaCambios
          : [{ campo: 'Revisión lote', anterior: 'Sin cambios', nuevo: 'Verificado' }],
      confirmadoPor: auditoriaMeta.confirmadoPor,
    });

    return {
      ok: true,
      codigoEstado: 200,
      mensaje: `Lote ${loteEditado.codigoLote} actualizado. Documento ${auditoria.codigoDocumento} generado.`,
      data: editado,
      auditoria,
    };
  }

  registrarMovimiento(payload: {
    subAreaId: AlmacenSubAreaId;
    itemId: string;
    tipo: TipoMovimientoAlmacen;
    cantidad: number;
    loteId?: string;
    crearNuevoLote?: boolean;
    nuevoLoteCodigo?: string;
    nuevoLoteVencimiento?: string;
    nuevoLoteUbicacion?: string;
    origen: string;
    destino: string;
    documentoReferencia: string;
    asunto: string;
    observaciones: string;
    confirmadoPor: string;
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
    let lotesActualizados = [...item.lotes];
    let loteUsado: LoteProducto | undefined;

    if (opcion.direccion === 'ingreso' && payload.crearNuevoLote) {
      const codigoLote = (payload.nuevoLoteCodigo ?? '').trim().toUpperCase();
      if (!codigoLote) {
        return {
          ok: false,
          codigoEstado: 400,
          mensaje: 'Ingresa el código del nuevo lote para el ingreso.',
        };
      }
      const existenteMismoCodigo = lotesActualizados.find(
        (l) => l.codigoLote.toUpperCase() === codigoLote,
      );
      if (existenteMismoCodigo) {
        loteUsado = {
          ...existenteMismoCodigo,
          stock: existenteMismoCodigo.stock + cantidad,
          activo: true,
        };
        lotesActualizados = lotesActualizados.map((l) =>
          l.id === existenteMismoCodigo.id ? loteUsado! : l,
        );
      } else {
        loteUsado = {
          id: `lot-${Date.now()}`,
          codigoLote,
          vencimiento: item.noVence ? '' : payload.nuevoLoteVencimiento || '2027-12-31',
          noVence: item.noVence,
          stock: cantidad,
          ubicacion: (payload.nuevoLoteUbicacion ?? '').trim() || item.ubicacion,
          fechaIngreso: new Date().toISOString().slice(0, 10),
          activo: true,
        };
        lotesActualizados.push(loteUsado);
      }
    } else {
      const loteObjetivo =
        (payload.loteId ? lotesActualizados.find((l) => l.id === payload.loteId) : undefined) ??
        this.obtenerLoteSugeridoFefo(item) ??
        lotesActualizados[0];

      if (!loteObjetivo) {
        return {
          ok: false,
          codigoEstado: 400,
          mensaje: 'El producto no tiene lotes disponibles para esta operación.',
        };
      }

      if (opcion.direccion === 'salida' && loteObjetivo.stock < cantidad) {
        return {
          ok: false,
          codigoEstado: 400,
          mensaje: `Stock insuficiente en el lote ${loteObjetivo.codigoLote}. Disponible en lote: ${loteObjetivo.stock} unid., solicitado: ${cantidad} unid.`,
        };
      }

      const nuevoStockLote =
        opcion.direccion === 'ingreso'
          ? loteObjetivo.stock + cantidad
          : loteObjetivo.stock - cantidad;

      loteUsado = { ...loteObjetivo, stock: nuevoStockLote };
      lotesActualizados = lotesActualizados.map((l) =>
        l.id === loteObjetivo.id ? loteUsado! : l,
      );
    }

    const itemActualizado = this.recalcularResumenItem({
      ...item,
      lotes: lotesActualizados,
    });

    const itemsActualizados = this._items().map((i) =>
      i.id === item.id ? itemActualizado : i,
    );
    this._items.set(itemsActualizados);
    this.guardarStorage(STORAGE_ITEMS_KEY, itemsActualizados);

    const movimiento = this.crearMovimientoInterno({
      subAreaId: payload.subAreaId,
      item: itemActualizado,
      lote: loteUsado,
      tipo: payload.tipo,
      cantidad,
      origen: payload.origen.trim() || NOMBRES_SUBAREAS[payload.subAreaId],
      destino: payload.destino.trim() || NOMBRES_SUBAREAS[payload.subAreaId],
      documentoReferencia: payload.documentoReferencia.trim() || 'Sin referencia externa',
      asunto: payload.asunto.trim() || `${opcion.etiqueta} — ${item.nombre}`,
      observaciones: payload.observaciones.trim() || 'Registrado desde módulo de Almacén.',
      confirmadoPor: payload.confirmadoPor.trim() || 'Dra. Carmen Quispe (Jefe de Almacén)',
    });

    const auditoria = this.registrarDocumentoAuditoria({
      subAreaId: payload.subAreaId,
      accion: 'movimiento-almacen',
      accionEtiqueta: opcion.etiqueta,
      asunto: movimiento.asunto,
      item: itemActualizado,
      loteCodigo: loteUsado.codigoLote,
      detalleResumen: `${opcion.direccion === 'ingreso' ? 'Ingreso' : 'Salida'} de ${cantidad} unid. en lote ${loteUsado.codigoLote}. Stock resultante del producto: ${itemActualizado.stock} unid.`,
      cambios: [
        { campo: 'Lote afectado', anterior: loteUsado.codigoLote, nuevo: `${loteUsado.codigoLote} (Stock lote: ${loteUsado.stock})` },
        { campo: 'Stock total producto', anterior: String(item.stock), nuevo: String(itemActualizado.stock) },
        { campo: 'Ruta', anterior: movimiento.origen, nuevo: movimiento.destino },
      ],
      confirmadoPor: movimiento.confirmadoPor,
      movimientoId: movimiento.id,
      codigoDocumentoForzado: movimiento.codigoDocumento,
    });

    return {
      ok: true,
      codigoEstado: 200,
      mensaje: `Movimiento registrado. Documento generado: ${movimiento.codigoDocumento}.`,
      data: movimiento,
      auditoria,
    };
  }

  calcularKardex(params: {
    subAreaId: AlmacenSubAreaId;
    itemId: string;
    loteCodigo?: string;
    fechaDesde?: string;
    fechaHasta?: string;
    direccion?: 'todos' | DireccionMovimiento;
  }): ResumenKardex {
    const movsOrdenados = this.obtenerMovimientosPorSubArea(params.subAreaId)
      .filter((m) => m.itemId === params.itemId)
      .filter((m) => !params.loteCodigo || params.loteCodigo === 'todos' || m.loteCodigo === params.loteCodigo)
      .sort((a, b) => a.fechaHora.localeCompare(b.fechaHora));

    const desde = params.fechaDesde ? `${params.fechaDesde}T00:00:00` : '';
    const hasta = params.fechaHasta ? `${params.fechaHasta}T23:59:59` : '';

    let saldoAcumulado = 0;
    let valorAcumulado = 0;
    let saldoInicial = 0;
    let valorInicial = 0;
    let totalEntradas = 0;
    let totalSalidas = 0;
    let valorEntradas = 0;
    let valorSalidas = 0;
    const filas: FilaKardex[] = [];

    for (const mov of movsOrdenados) {
      const esIngreso = mov.direccion === 'ingreso';
      const entrada = esIngreso ? mov.cantidad : 0;
      const salida = esIngreso ? 0 : mov.cantidad;
      const precio = mov.precioUnitario || 0;
      const valorEntrada = Number((entrada * precio).toFixed(2));
      const valorSalida = Number((salida * precio).toFixed(2));

      saldoAcumulado += entrada - salida;
      valorAcumulado = Number((valorAcumulado + valorEntrada - valorSalida).toFixed(2));

      const antesDeDesde = Boolean(desde && mov.fechaHora < desde);
      const despuesDeHasta = Boolean(hasta && mov.fechaHora > hasta);

      if (antesDeDesde) {
        saldoInicial = saldoAcumulado;
        valorInicial = valorAcumulado;
        continue;
      }

      if (despuesDeHasta) {
        continue;
      }

      if (params.direccion && params.direccion !== 'todos' && mov.direccion !== params.direccion) {
        continue;
      }

      totalEntradas += entrada;
      totalSalidas += salida;
      valorEntradas = Number((valorEntradas + valorEntrada).toFixed(2));
      valorSalidas = Number((valorSalidas + valorSalida).toFixed(2));

      filas.push({
        movimiento: mov,
        entrada,
        salida,
        saldo: saldoAcumulado,
        valorEntrada,
        valorSalida,
        valorSaldo: Math.max(0, valorAcumulado),
      });
    }

    const saldoFinal = filas.length > 0 ? filas[filas.length - 1].saldo : saldoInicial;
    const valorFinal = filas.length > 0 ? filas[filas.length - 1].valorSaldo : valorInicial;

    return {
      saldoInicial,
      totalEntradas,
      totalSalidas,
      saldoFinal,
      valorInicial,
      valorEntradas,
      valorSalidas,
      valorFinal,
      filas,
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
      confirmadoPor: 'Dra. Carmen Quispe (Jefe de Almacén)',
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

  exportarInventarioCsv(subAreaId: AlmacenSubAreaId, incluirInactivos = false): void {
    const items = this.obtenerItemsPorSubArea(subAreaId, incluirInactivos);
    const encabezado = [
      'Código',
      'Sub-área',
      'Tipo de Producto',
      'Producto',
      'Presentación',
      'Lote Principal',
      'Cant. Lotes',
      'Vencimiento Próximo',
      'Stock Total',
      'Stock Mínimo',
      'Stock Crítico',
      'Precio Unit. (S/)',
      'Estado',
      'Activo',
      'Ubicación',
      'Fuente',
    ];
    const filas = items.map((i) => [
      i.codigo,
      NOMBRES_SUBAREAS[i.subAreaId],
      this.obtenerTipoProductoEtiqueta(i.tipoProducto),
      i.nombre,
      i.presentacion,
      i.lote,
      String(i.lotes.length),
      this.formatearFecha(i.vencimiento, i.noVence),
      String(i.stock),
      String(i.stockMinimo),
      String(i.stockCritico),
      i.precioUnitario.toFixed(2),
      this.etiquetaEstadoStock(this.evaluarEstadoStock(i)),
      i.activo ? 'Sí' : 'No',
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
      'Asunto',
      'Dirección',
      'Código Producto',
      'Producto',
      'Lote',
      'Cantidad',
      'Origen',
      'Destino',
      'Referencia',
      'Realizado por',
      'Confirmado por',
      'Observaciones',
    ];
    const filas = movs.map((m) => [
      m.codigoDocumento,
      this.formatearFechaHora(m.fechaHora),
      NOMBRES_SUBAREAS[m.subAreaId],
      m.tipoEtiqueta,
      m.asunto,
      m.direccion.toUpperCase(),
      m.itemCodigo,
      m.itemNombre,
      m.loteCodigo,
      String(m.cantidad),
      m.origen,
      m.destino,
      m.documentoReferencia,
      `${m.usuarioNombre} (${m.usuarioRol})`,
      m.confirmadoPor,
      m.observaciones,
    ]);
    const nombre =
      subAreaId === 'consolidado'
        ? 'ICI_general_almacen_consolidado.csv'
        : `movimientos_ICI_${subAreaId}.csv`;
    this.descargarCsv(nombre, encabezado, filas);
  }

  exportarKardexCsv(params: {
    item: ItemInventario;
    fechaDesde: string;
    fechaHasta: string;
    resumen: ResumenKardex;
  }): void {
    const encabezado = [
      'Fecha y Hora',
      'Documento',
      'Tipo / Asunto',
      'Lote',
      'Origen -> Destino',
      'Entrada',
      'Salida',
      'Saldo',
      'P. Unit (S/)',
      'Valor Saldo (S/)',
      'Realizado por',
      'Confirmado por',
    ];
    const filas = params.resumen.filas.map((f) => [
      this.formatearFechaHora(f.movimiento.fechaHora),
      f.movimiento.codigoDocumento,
      `${f.movimiento.tipoEtiqueta} | ${f.movimiento.asunto}`,
      f.movimiento.loteCodigo,
      `${f.movimiento.origen} -> ${f.movimiento.destino}`,
      String(f.entrada),
      String(f.salida),
      String(f.saldo),
      (f.movimiento.precioUnitario || 0).toFixed(2),
      f.valorSaldo.toFixed(2),
      f.movimiento.usuarioNombre,
      f.movimiento.confirmadoPor,
    ]);
    this.descargarCsv(`kardex_${params.item.codigo}.csv`, encabezado, filas);
  }

  imprimirDocumentoMovimiento(mov: MovimientoAlmacen): void {
    const fecha = this.formatearFechaHora(mov.fechaHora);
    const cuerpo = `
      <section class="grid">
        <div><label>Sub-área de Almacén</label><p>${this.escaparHtml(NOMBRES_SUBAREAS[mov.subAreaId])}</p></div>
        <div><label>Dirección</label><p>${mov.direccion === 'ingreso' ? 'INGRESO (+)' : 'SALIDA (-)'}</p></div>
        <div><label>Tipo de operación</label><p>${this.escaparHtml(mov.tipoEtiqueta)}</p></div>
        <div><label>Doc. de referencia</label><p>${this.escaparHtml(mov.documentoReferencia)}</p></div>
        <div><label>Origen</label><p>${this.escaparHtml(mov.origen)}</p></div>
        <div><label>Destino</label><p>${this.escaparHtml(mov.destino)}</p></div>
      </section>
      <table>
        <thead>
          <tr>
            <th>Código</th>
            <th>Producto</th>
            <th>Lote</th>
            <th>Vencimiento</th>
            <th class="num">Cantidad</th>
            <th class="num">P. Unit.</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${this.escaparHtml(mov.itemCodigo)}</td>
            <td>${this.escaparHtml(mov.itemNombre)}</td>
            <td><strong>${this.escaparHtml(mov.loteCodigo)}</strong></td>
            <td>${this.escaparHtml(mov.loteVencimiento ? this.formatearFecha(mov.loteVencimiento) : 'No vence')}</td>
            <td class="num"><strong>${mov.cantidad}</strong></td>
            <td class="num">S/ ${(mov.precioUnitario || 0).toFixed(2)}</td>
          </tr>
        </tbody>
      </table>
      <div class="obs">
        <label>Observaciones</label>
        <p>${this.escaparHtml(mov.observaciones)}</p>
      </div>
    `;

    this.abrirVentanaImpresionInstitucional({
      codigoDoc: mov.codigoDocumento,
      fechaHora: fecha,
      queSeHizo: `Comprobante de ${mov.direccion === 'ingreso' ? 'Ingreso' : 'Salida'} de Almacén`,
      asunto: mov.asunto || mov.tipoEtiqueta,
      cuerpoHtml: cuerpo,
      realizadoPorNombre: mov.usuarioNombre,
      realizadoPorCargo: mov.usuarioRol,
      confirmadoPor: mov.confirmadoPor,
    });
  }

  imprimirDocumentoAuditoria(doc: DocumentoAuditoria): void {
    const fecha = this.formatearFechaHora(doc.fechaHora);
    const filasCambios = doc.cambios
      .map(
        (c) => `
      <tr>
        <td><strong>${this.escaparHtml(c.campo)}</strong></td>
        <td>${this.escaparHtml(c.anterior)}</td>
        <td><strong>${this.escaparHtml(c.nuevo)}</strong></td>
      </tr>`,
      )
      .join('');

    const cuerpo = `
      <section class="grid">
        <div><label>Sub-área de Almacén</label><p>${this.escaparHtml(NOMBRES_SUBAREAS[doc.subAreaId])}</p></div>
        <div><label>Producto</label><p>${this.escaparHtml(doc.itemCodigo)} — ${this.escaparHtml(doc.itemNombre)}</p></div>
        <div><label>Lote involucrado</label><p>${this.escaparHtml(doc.loteCodigo || 'General / Todos')}</p></div>
        <div><label>Resumen de ejecución</label><p>${this.escaparHtml(doc.detalleResumen)}</p></div>
      </section>
      <table>
        <thead>
          <tr>
            <th>Campo / Concepto</th>
            <th>Valor Anterior</th>
            <th>Valor Nuevo / Aplicado</th>
          </tr>
        </thead>
        <tbody>${filasCambios}</tbody>
      </table>
    `;

    this.abrirVentanaImpresionInstitucional({
      codigoDoc: doc.codigoDocumento,
      fechaHora: fecha,
      queSeHizo: doc.accionEtiqueta,
      asunto: doc.asunto,
      cuerpoHtml: cuerpo,
      realizadoPorNombre: doc.usuarioNombre,
      realizadoPorCargo: doc.usuarioRol,
      confirmadoPor: doc.confirmadoPor,
    });
  }

  imprimirKardexPdf(params: {
    subAreaId: AlmacenSubAreaId;
    item: ItemInventario;
    loteCodigo: string;
    fechaDesde: string;
    fechaHasta: string;
    resumen: ResumenKardex;
    asunto: string;
    confirmadoPor: string;
  }): void {
    const rol = this.authRoles.rolActivo();
    const ahora = this.formatearFechaHora(new Date().toISOString());
    const rangoTexto = `${params.fechaDesde ? this.formatearFecha(params.fechaDesde) : 'Inicio'} al ${params.fechaHasta ? this.formatearFecha(params.fechaHasta) : 'Actualidad'}`;

    const filasHtml =
      params.resumen.filas.length > 0
        ? params.resumen.filas
            .map(
              (f) => `
          <tr>
            <td>${this.escaparHtml(this.formatearFechaHora(f.movimiento.fechaHora))}</td>
            <td><strong>${this.escaparHtml(f.movimiento.codigoDocumento)}</strong></td>
            <td>${this.escaparHtml(f.movimiento.tipoEtiqueta)}<br><small>${this.escaparHtml(f.movimiento.asunto)}</small></td>
            <td>${this.escaparHtml(f.movimiento.loteCodigo)}</td>
            <td class="num">${f.entrada > 0 ? `+${f.entrada}` : '—'}</td>
            <td class="num">${f.salida > 0 ? `-${f.salida}` : '—'}</td>
            <td class="num"><strong>${f.saldo}</strong></td>
            <td class="num">S/ ${f.valorSaldo.toFixed(2)}</td>
          </tr>`,
            )
            .join('')
        : `<tr><td colspan="8" style="text-align:center;color:#64748b;">No existen movimientos registrados en el intervalo de tiempo seleccionado.</td></tr>`;

    const cuerpo = `
      <section class="grid">
        <div><label>Producto</label><p>${this.escaparHtml(params.item.codigo)} — ${this.escaparHtml(params.item.nombre)}</p></div>
        <div><label>Sub-área / Tipo</label><p>${this.escaparHtml(NOMBRES_SUBAREAS[params.subAreaId])} · ${this.escaparHtml(this.obtenerTipoProductoEtiqueta(params.item.tipoProducto))}</p></div>
        <div><label>Presentación / Filtro Lote</label><p>${this.escaparHtml(params.item.presentacion)} · Lote: ${this.escaparHtml(params.loteCodigo === 'todos' ? 'Todos' : params.loteCodigo)}</p></div>
        <div><label>Intervalo de fechas</label><p>${this.escaparHtml(rangoTexto)}</p></div>
      </section>
      <section class="kardex-summary">
        <div><span>Saldo Inicial</span><strong>${params.resumen.saldoInicial} unid.</strong></div>
        <div><span>Total Entradas</span><strong>+${params.resumen.totalEntradas} unid.</strong></div>
        <div><span>Total Salidas</span><strong>-${params.resumen.totalSalidas} unid.</strong></div>
        <div><span>Saldo Final</span><strong>${params.resumen.saldoFinal} unid.</strong></div>
        <div><span>Valor Final</span><strong>S/ ${params.resumen.valorFinal.toFixed(2)}</strong></div>
      </section>
      <table>
        <thead>
          <tr>
            <th>Fecha / Hora</th>
            <th>Documento</th>
            <th>Operación / Asunto</th>
            <th>Lote</th>
            <th class="num">Entrada</th>
            <th class="num">Salida</th>
            <th class="num">Saldo</th>
            <th class="num">Valor Saldo</th>
          </tr>
        </thead>
        <tbody>${filasHtml}</tbody>
      </table>
    `;

    this.abrirVentanaImpresionInstitucional({
      codigoDoc: `KDX-${params.item.codigo}`,
      fechaHora: ahora,
      queSeHizo: 'Kardex Físico y Valorizado de Almacén',
      asunto: params.asunto || `Control de movimientos (${rangoTexto}) — ${params.item.nombre}`,
      cuerpoHtml: cuerpo,
      realizadoPorNombre: rol.usuarioEjemplo,
      realizadoPorCargo: rol.nombre,
      confirmadoPor: params.confirmadoPor || 'Dra. Carmen Quispe (Jefe de Almacén)',
    });
  }

  imprimirRequerimiento(req: RequerimientoProgramacion): void {
    const cuerpo = `
      <section class="grid">
        <div><label>Sub-área destino</label><p>${this.escaparHtml(NOMBRES_SUBAREAS[req.subAreaDestino])}</p></div>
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
    `;

    this.abrirVentanaImpresionInstitucional({
      codigoDoc: req.codigo,
      fechaHora: this.formatearFecha(req.fecha),
      queSeHizo: 'Requerimiento de Compra (Programación)',
      asunto: `Requerimiento de abastecimiento: ${req.itemNombre}`,
      cuerpoHtml: cuerpo,
      realizadoPorNombre: req.creadoPor,
      realizadoPorCargo: req.usuarioRol,
      confirmadoPor: req.confirmadoPor || 'Dra. Carmen Quispe (Jefatura de Farmacia)',
    });
  }

  formatearFecha(isoDate: string, noVence = false): string {
    if (noVence || !isoDate) return 'No vence';
    const partes = isoDate.slice(0, 10).split('-');
    if (partes.length !== 3) return isoDate;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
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
    this._items.set(ITEMS_SEED.map((i) => this.normalizarItem(i)));
    this._movimientos.set(MOVS_SEED);
    this._auditorias.set([]);
    this._requerimientos.set(REQS_SEED);
    this.guardarStorage(STORAGE_ITEMS_KEY, ITEMS_SEED);
    this.guardarStorage(STORAGE_MOVS_KEY, MOVS_SEED);
    this.guardarStorage(STORAGE_AUDIT_KEY, []);
    this.guardarStorage(STORAGE_REQS_KEY, REQS_SEED);
  }

  private crearMovimientoInterno(params: {
    subAreaId: AlmacenSubAreaId;
    item: ItemInventario;
    lote: LoteProducto;
    tipo: TipoMovimientoAlmacen;
    cantidad: number;
    origen: string;
    destino: string;
    documentoReferencia: string;
    asunto: string;
    observaciones: string;
    confirmadoPor: string;
  }): MovimientoAlmacen {
    const opcion = OPCIONES_TIPO_MOVIMIENTO[params.tipo];
    const rol = this.authRoles.rolActivo();
    const correlativo = String(this._movimientos().length + 1).padStart(4, '0');
    const movimiento: MovimientoAlmacen = {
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
      loteId: params.lote.id,
      loteCodigo: params.lote.codigoLote,
      loteVencimiento: params.lote.vencimiento,
      cantidad: params.cantidad,
      precioUnitario: params.item.precioUnitario,
      origen: params.origen,
      destino: params.destino,
      documentoReferencia: params.documentoReferencia,
      asunto: params.asunto,
      observaciones: params.observaciones,
      usuarioNombre: rol.usuarioEjemplo,
      usuarioRol: rol.nombre,
      confirmadoPor: params.confirmadoPor || 'Dra. Carmen Quispe (Jefe de Almacén)',
    };

    const movsActualizados = [movimiento, ...this._movimientos()];
    this._movimientos.set(movsActualizados);
    this.guardarStorage(STORAGE_MOVS_KEY, movsActualizados);
    return movimiento;
  }

  private registrarDocumentoAuditoria(params: {
    subAreaId: AlmacenSubAreaId;
    accion: DocumentoAuditoria['accion'];
    accionEtiqueta: string;
    asunto: string;
    item: ItemInventario;
    loteCodigo?: string;
    detalleResumen: string;
    cambios: CambioCampoAuditoria[];
    confirmadoPor: string;
    movimientoId?: string;
    codigoDocumentoForzado?: string;
  }): DocumentoAuditoria {
    const rol = this.authRoles.rolActivo();
    const correlativo = String(this._auditorias().length + 1).padStart(4, '0');
    const doc: DocumentoAuditoria = {
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      codigoDocumento: params.codigoDocumentoForzado ?? `AUD-2026-${correlativo}`,
      fechaHora: new Date().toISOString(),
      subAreaId: params.subAreaId,
      accion: params.accion,
      accionEtiqueta: params.accionEtiqueta,
      asunto: params.asunto,
      itemId: params.item.id,
      itemCodigo: params.item.codigo,
      itemNombre: params.item.nombre,
      loteCodigo: params.loteCodigo,
      detalleResumen: params.detalleResumen,
      cambios: params.cambios,
      usuarioNombre: rol.usuarioEjemplo,
      usuarioRol: rol.nombre,
      confirmadoPor: params.confirmadoPor.trim() || 'Dra. Carmen Quispe (Jefe de Almacén)',
      movimientoId: params.movimientoId,
    };

    const actualizados = [doc, ...this._auditorias()];
    this._auditorias.set(actualizados);
    this.guardarStorage(STORAGE_AUDIT_KEY, actualizados);
    return doc;
  }

  private detectarCambiosItem(antes: ItemInventario, despues: ItemInventario): CambioCampoAuditoria[] {
    const diffs: CambioCampoAuditoria[] = [];
    const comparar = (campo: string, a: string, b: string): void => {
      if (a !== b) diffs.push({ campo, anterior: a, nuevo: b });
    };
    comparar('Código', antes.codigo, despues.codigo);
    comparar('Nombre', antes.nombre, despues.nombre);
    comparar(
      'Tipo de producto',
      this.obtenerTipoProductoEtiqueta(antes.tipoProducto),
      this.obtenerTipoProductoEtiqueta(despues.tipoProducto),
    );
    comparar('Presentación', antes.presentacion, despues.presentacion);
    comparar('No vence', antes.noVence ? 'Sí' : 'No', despues.noVence ? 'Sí' : 'No');
    comparar('Alerta vencimiento (días)', String(antes.diasAlertaVencimiento), String(despues.diasAlertaVencimiento));
    comparar('Stock mínimo', String(antes.stockMinimo), String(despues.stockMinimo));
    comparar('Stock crítico', String(antes.stockCritico), String(despues.stockCritico));
    comparar('Precio unitario', `S/ ${antes.precioUnitario.toFixed(2)}`, `S/ ${despues.precioUnitario.toFixed(2)}`);
    comparar('Ubicación', antes.ubicacion, despues.ubicacion);
    comparar('Fuente', antes.fuente, despues.fuente);
    comparar('Estado activo', antes.activo ? 'Activo' : 'Inactivo', despues.activo ? 'Activo' : 'Inactivo');
    return diffs;
  }

  private recalcularResumenItem(item: ItemInventario): ItemInventario {
    const lotesActivos = item.lotes.filter((l) => l.activo);
    const stockTotal = lotesActivos.reduce((acc, l) => acc + Math.max(0, l.stock), 0);

    const ordenados = [...lotesActivos].sort((a, b) => {
      if (item.noVence || a.noVence) return 1;
      if (b.noVence) return -1;
      return a.vencimiento.localeCompare(b.vencimiento);
    });
    const conStock = ordenados.filter((l) => l.stock > 0);
    const principal = conStock[0] ?? ordenados[0] ?? item.lotes[0];

    return {
      ...item,
      stock: stockTotal,
      lote: principal?.codigoLote || item.lote || 'SIN-LOTE',
      vencimiento: item.noVence ? '' : principal?.vencimiento || item.vencimiento || '',
    };
  }

  private normalizarItem(raw: ItemInventario): ItemInventario {
    const lotes: LoteProducto[] =
      Array.isArray(raw.lotes) && raw.lotes.length > 0
        ? raw.lotes
        : [
            {
              id: `lot-${raw.id}`,
              codigoLote: raw.lote || 'SIN-LOTE',
              vencimiento: raw.noVence ? '' : raw.vencimiento || '2027-12-31',
              noVence: Boolean(raw.noVence),
              stock: raw.stock ?? 0,
              ubicacion: raw.ubicacion || 'Por asignar',
              fechaIngreso: '2026-12-01',
              activo: true,
            },
          ];

    return this.recalcularResumenItem({
      ...raw,
      tipoProducto: raw.tipoProducto ?? 'medicamento',
      noVence: Boolean(raw.noVence),
      diasAlertaVencimiento: raw.diasAlertaVencimiento ?? 60,
      stockCritico: raw.stockCritico ?? Math.floor((raw.stockMinimo || 0) * 0.5),
      activo: raw.activo ?? true,
      lotes,
    });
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

  private abrirVentanaImpresionInstitucional(params: {
    codigoDoc: string;
    fechaHora: string;
    queSeHizo: string;
    asunto: string;
    cuerpoHtml: string;
    realizadoPorNombre: string;
    realizadoPorCargo: string;
    confirmadoPor: string;
  }): void {
    const win = window.open('', '_blank', 'width=920,height=760');
    if (!win) return;
    win.document.open();
    win.document.write(`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${this.escaparHtml(params.codigoDoc)} - GoySIS Hospital</title>
  <style>
    * { box-sizing: border-box; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
    body { margin: 0; padding: 28px; color: #0f172a; background: #fff; }
    .doc { max-width: 840px; margin: 0 auto; border: 1px solid #cbd5e1; border-radius: 10px; padding: 24px 28px; }
    .doc-header {
      display: grid;
      grid-template-columns: 200px 1fr 165px;
      gap: 16px;
      align-items: center;
      border-bottom: 2px solid #8c1d3d;
      padding-bottom: 14px;
      margin-bottom: 18px;
    }
    .hosp-brand { display: flex; align-items: center; gap: 10px; }
    .hosp-brand .hosp-name { font-size: 12px; font-weight: 800; color: #8c1d3d; text-transform: uppercase; line-height: 1.2; }
    .hosp-brand .hosp-sub { font-size: 10px; color: #475569; margin-top: 2px; }
    .center-title { text-align: center; }
    .center-title h1 { font-size: 16px; font-weight: 800; color: #0f172a; margin: 0; text-transform: uppercase; }
    .center-title .asunto-box { margin-top: 6px; display: inline-block; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 4px 10px; font-size: 11px; color: #334155; }
    .code-box { border: 1px solid #f4a9ba; background: #fdf2f4; padding: 8px 12px; border-radius: 8px; text-align: right; }
    .code-box span { display: block; font-size: 9px; font-weight: 700; color: #8c1d3d; letter-spacing: 0.06em; text-transform: uppercase; }
    .code-box strong { display: block; font-size: 13px; color: #62172e; margin-top: 2px; }
    .code-box small { display: block; font-size: 10px; color: #64748b; margin-top: 2px; }
    .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px 18px; margin-bottom: 16px; }
    label { display: block; font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 2px; }
    .grid p { margin: 0; font-size: 12px; font-weight: 600; color: #1e293b; }
    .kardex-summary { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-bottom: 14px; }
    .kardex-summary div { border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 6px; padding: 8px; text-align: center; }
    .kardex-summary span { display: block; font-size: 9px; font-weight: 700; color: #64748b; text-transform: uppercase; }
    .kardex-summary strong { display: block; font-size: 13px; color: #0f172a; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 11.5px; }
    th { text-align: left; background: #f8fafc; border-bottom: 2px solid #cbd5e1; padding: 8px; font-size: 10px; text-transform: uppercase; color: #475569; }
    td { padding: 8px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
    th.num, td.num { text-align: right; }
    .obs { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px 12px; margin-bottom: 18px; }
    .obs p { margin: 3px 0 0; font-size: 12px; }
    footer.signatures { display: grid; grid-template-columns: repeat(2, 1fr); gap: 48px; margin-top: 52px; padding-top: 8px; }
    .sig { border-top: 1px solid #334155; padding-top: 8px; text-align: center; }
    .sig .sig-role { font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; }
    .sig .sig-name { font-size: 12px; font-weight: 700; color: #0f172a; margin-top: 3px; }
    .sig .sig-sub { font-size: 10.5px; color: #475569; margin-top: 1px; }
    .no-print { text-align: center; margin-top: 20px; }
    .no-print button { background: #8c1d3d; color: #fff; border: 0; padding: 10px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; }
    @media print { .no-print { display: none; } .doc { border: 0; padding: 0; } body { padding: 0; } }
  </style>
</head>
<body>
  <div class="doc">
    <header class="doc-header">
      <div class="hosp-brand">
        ${LOGO_HOSPITAL_SVG}
        <div>
          <div class="hosp-name">Hospital · Servicio de Farmacia</div>
          <div class="hosp-sub">Sistema Integrado GoySIS · Almacén</div>
        </div>
      </div>
      <div class="center-title">
        <h1>${this.escaparHtml(params.queSeHizo)}</h1>
        <div class="asunto-box"><strong>Asunto:</strong> ${this.escaparHtml(params.asunto)}</div>
      </div>
      <div class="code-box">
        <span>N° Documento</span>
        <strong>${this.escaparHtml(params.codigoDoc)}</strong>
        <small>${this.escaparHtml(params.fechaHora)}</small>
      </div>
    </header>
    ${params.cuerpoHtml}
    <footer class="signatures">
      <div class="sig">
        <div class="sig-role">Realizado por</div>
        <div class="sig-name">${this.escaparHtml(params.realizadoPorNombre)}</div>
        <div class="sig-sub">${this.escaparHtml(params.realizadoPorCargo)}</div>
      </div>
      <div class="sig">
        <div class="sig-role">Confirmado por (V° B°)</div>
        <div class="sig-name">${this.escaparHtml(params.confirmadoPor)}</div>
        <div class="sig-sub">Firma y Sello de Conformidad</div>
      </div>
    </footer>
  </div>
  <div class="no-print">
    <button onclick="window.print()">Imprimir / Guardar PDF</button>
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
