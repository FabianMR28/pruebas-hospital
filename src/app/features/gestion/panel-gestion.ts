import { Component, inject } from '@angular/core';
import { AreaFarmaciaId, CategoriaArea } from './models/registro.model';
import { GestionService } from './services/gestion.service';

@Component({
  selector: 'app-panel-gestion',
  templateUrl: './panel-gestion.html',
})
export class PanelGestion {
  private readonly gestionService = inject(GestionService);

  protected readonly areas = this.gestionService.areas;
  protected readonly areaSeleccionada = this.gestionService.areaSeleccionada;
  protected readonly categoriaSeleccionada = this.gestionService.categoriaSeleccionada;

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
}
