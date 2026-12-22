import { Injectable, computed, signal } from '@angular/core';
import {
  AreaFarmacia,
  AreaFarmaciaId,
  CategoriaArea,
} from '../models/registro.model';

export const AREAS_FARMACIA: AreaFarmacia[] = [
  {
    id: 'almacen',
    nombre: 'Almacén',
    descripcion: 'Selecciona una sub-área de Almacén para continuar.',
    categorias: [
      {
        id: 'programacion',
        nombre: 'Programación',
        icono: 'calendario',
        relacionDiagrama: 'Planificación directa de requerimientos del Almacén.',
      },
      {
        id: 'material-medico',
        nombre: 'Material Médico',
        icono: 'material',
        relacionDiagrama:
          'Abastece a Farmacia Central y provee material de seguridad a Mezclas Oncológicas.',
      },
      {
        id: 'medicamentos',
        nombre: 'Medicamentos',
        icono: 'medicamentos',
        relacionDiagrama:
          'Abastece a Farmacia Central y gestiona devolución por vencimiento.',
      },
      {
        id: 'estrategias',
        nombre: 'Estrategias',
        icono: 'estrategias',
        relacionDiagrama: 'Abastece a Farmacia Central dentro del bloque de suministros.',
      },
      {
        id: 'material-alto-costo',
        nombre: 'Material de Alto Costo',
        icono: 'alto-costo',
        relacionDiagrama: 'Abastece directamente a Farmacia de Sala de Operaciones.',
      },
      {
        id: 'laboratorio',
        nombre: 'Laboratorio',
        icono: 'laboratorio',
        relacionDiagrama: 'Control autónomo integrado para consolidación del ICI general.',
        nota: 'Integrado en este prototipo con rol propio.',
      },
    ],
  },
  {
    id: 'dispensacion',
    nombre: 'Dispensación',
    descripcion: 'Selecciona una unidad de Dispensación para continuar.',
    categorias: [
      {
        id: 'farmacia-central',
        nombre: 'Farmacia Central (consultorio externo)',
        icono: 'central',
        relacionDiagrama:
          'Abastecida por Almacén; envía medicamentos a Mezclas Oncológicas y recibe productos para ventas.',
      },
      {
        id: 'farmacia-emergencia',
        nombre: 'Farmacia de Emergencia',
        icono: 'emergencia',
        relacionDiagrama: 'Dispensación directa para atención de urgencias.',
      },
      {
        id: 'farmacia-sala-operaciones',
        nombre: 'Farmacia de Sala de Operaciones',
        icono: 'operaciones',
        relacionDiagrama: 'Recibe abastecimiento de Material de Alto Costo desde Almacén.',
      },
      {
        id: 'farmacia-hospitalizacion',
        nombre: 'Farmacia de Hospitalización',
        icono: 'hospitalizacion',
        relacionDiagrama:
          'Atiende piso hospitalario y envía medicamentos para preparar mezclas oncológicas.',
      },
    ],
  },
  {
    id: 'farmacotecnia',
    nombre: 'Farmacotecnia',
    descripcion: 'Selecciona una unidad de Farmacotecnia para continuar.',
    categorias: [
      {
        id: 'mezclas-oncologicas',
        nombre: 'Unidad de Mezclas Oncológicas',
        icono: 'oncologia',
        relacionDiagrama:
          'Recibe medicamentos de Farmacia Central/Hospitalización y material de seguridad de Material Médico.',
      },
      {
        id: 'farmacotecnia-preparados',
        nombre: 'Farmacotecnia Preparados',
        icono: 'preparados',
        relacionDiagrama:
          'Se preparan cremas; envía mensaje de recepción a Farmacia Central.',
      },
      {
        id: 'nutricion',
        nombre: 'Nutrición',
        icono: 'nutricion',
        relacionDiagrama:
          'Relación con el bloque de Nutrición y Farmacia de Investigación.',
      },
    ],
  },
  {
    id: 'farmacia-clinica',
    nombre: 'Farmacia Clínica',
    descripcion: 'Selecciona una unidad de Farmacia Clínica para continuar.',
    categorias: [
      {
        id: 'seguimiento-clinico',
        nombre: 'Farmacia Clínica',
        icono: 'clinica',
        relacionDiagrama: 'Área autónoma en el diagrama para seguimiento terapéutico.',
      },
      {
        id: 'farmacia-investigacion',
        nombre: 'Farmacia de Investigación',
        icono: 'investigacion',
        relacionDiagrama: 'Unidad asociada al bloque de Nutrición e investigación clínica.',
      },
    ],
  },
];

@Injectable({
  providedIn: 'root',
})
export class GestionService {
  private readonly _areaSeleccionadaId = signal<AreaFarmaciaId | null>(null);
  private readonly _categoriaSeleccionada = signal<CategoriaArea | null>(null);

  readonly areas = AREAS_FARMACIA;
  readonly areaSeleccionadaId = this._areaSeleccionadaId.asReadonly();
  readonly categoriaSeleccionada = this._categoriaSeleccionada.asReadonly();

  readonly areaSeleccionada = computed<AreaFarmacia | null>(() => {
    const id = this._areaSeleccionadaId();
    if (!id) return null;
    return this.areas.find((a) => a.id === id) ?? null;
  });

  irAFarmacia(): void {
    this._areaSeleccionadaId.set(null);
    this._categoriaSeleccionada.set(null);
  }

  seleccionarArea(areaId: AreaFarmaciaId): void {
    this._areaSeleccionadaId.set(areaId);
    this._categoriaSeleccionada.set(null);
  }

  seleccionarCategoria(categoria: CategoriaArea): void {
    this._categoriaSeleccionada.set(categoria);
  }

  seleccionarSubAreaAlmacen(subAreaId: string): void {
    const areaAlmacen = this.areas.find((a) => a.id === 'almacen');
    const cat = areaAlmacen?.categorias.find((c) => c.id === subAreaId) ?? null;
    this._areaSeleccionadaId.set('almacen');
    this._categoriaSeleccionada.set(cat);
  }

  volverAlArea(): void {
    this._categoriaSeleccionada.set(null);
  }
}
