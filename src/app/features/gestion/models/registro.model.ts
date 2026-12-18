export type AreaFarmaciaId =
  | 'almacen'
  | 'dispensacion'
  | 'farmacotecnia'
  | 'farmacia-clinica';

export type IconoCategoria =
  | 'calendario'
  | 'material'
  | 'medicamentos'
  | 'estrategias'
  | 'alto-costo'
  | 'laboratorio'
  | 'central'
  | 'emergencia'
  | 'operaciones'
  | 'hospitalizacion'
  | 'oncologia'
  | 'preparados'
  | 'nutricion'
  | 'clinica'
  | 'investigacion';

export interface CategoriaArea {
  id: string;
  nombre: string;
  icono: IconoCategoria;
  relacionDiagrama: string;
  nota?: string;
}

export interface AreaFarmacia {
  id: AreaFarmaciaId;
  nombre: string;
  descripcion: string;
  categorias: CategoriaArea[];
}
