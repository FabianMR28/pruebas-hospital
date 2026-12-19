import { Component, inject } from '@angular/core';
import { AuthRolesService } from '../../core/auth/auth-roles.service';
import { AlmacenSubAreaId, esSubAreaAlmacen } from '../../core/auth/roles.model';
import { AlmacenDetalle } from '../almacen/almacen-detalle';
import { AlmacenService } from '../almacen/services/almacen.service';
import { AreaFarmaciaId, CategoriaArea } from './models/registro.model';
import { GestionService } from './services/gestion.service';

@Component({
  selector: 'app-panel-gestion',
  imports: [AlmacenDetalle],
  templateUrl: './panel-gestion.html',
})
export class PanelGestion {
  private readonly gestionService = inject(GestionService);
  private readonly authRoles = inject(AuthRolesService);
  private readonly almacenService = inject(AlmacenService);

  protected readonly areas = this.gestionService.areas;
  protected readonly areaSeleccionada = this.gestionService.areaSeleccionada;
  protected readonly categoriaSeleccionada = this.gestionService.categoriaSeleccionada;
  protected readonly rolActivo = this.authRoles.rolActivo;
  protected readonly puedeConsolidarIci = this.authRoles.puedeConsolidarIci;

  protected abrirArea(areaId: AreaFarmaciaId): void {
    this.gestionService.seleccionarArea(areaId);
  }

  protected abrirCategoria(categoria: CategoriaArea): void {
    this.gestionService.seleccionarCategoria(categoria);
  }

  protected volverAFarmacia(): void {
    this.gestionService.irAFarmacia();
  }

  protected volverAlArea(): void {
    this.gestionService.volverAlArea();
  }

  protected abrirMatrizRoles(): void {
    this.authRoles.abrirModalMatriz();
  }

  protected exportarIciGeneral(): void {
    this.almacenService.exportarMovimientosCsv('consolidado');
  }

  protected obtenerSubAreaAlmacenId(categoriaId: string): AlmacenSubAreaId | null {
    return esSubAreaAlmacen(categoriaId) ? categoriaId : null;
  }

  protected puedeEditarCategoria(categoriaId: string): boolean {
    if (!esSubAreaAlmacen(categoriaId)) return false;
    return this.authRoles.puedeEditarSubArea(categoriaId);
  }

  protected esCategoriaAlmacen(categoriaId: string): boolean {
    return esSubAreaAlmacen(categoriaId);
  }
}
