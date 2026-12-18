import { Component, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AreaFarmaciaId } from '../../features/gestion/models/registro.model';
import { GestionService } from '../../features/gestion/services/gestion.service';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet],
  templateUrl: './admin-layout.html',
})
export class AdminLayout {
  private readonly gestionService = inject(GestionService);
  private readonly router = inject(Router);

  protected readonly sidebarColapsado = signal(false);
  protected readonly sidebarMovilAbierto = signal(false);
  protected readonly hoverFarmacia = signal(false);

  protected readonly areas = this.gestionService.areas;
  protected readonly areaSeleccionadaId = this.gestionService.areaSeleccionadaId;
  protected readonly areaSeleccionada = this.gestionService.areaSeleccionada;
  protected readonly categoriaSeleccionada = this.gestionService.categoriaSeleccionada;

  protected alternarSidebarDesktop(): void {
    this.sidebarColapsado.update((v) => !v);
  }

  protected alternarSidebarMovil(): void {
    this.sidebarMovilAbierto.update((v) => !v);
  }

  protected cerrarSidebarMovil(): void {
    this.sidebarMovilAbierto.set(false);
  }

  protected abrirDesplegableFarmacia(): void {
    this.hoverFarmacia.set(true);
  }

  protected cerrarDesplegableFarmacia(): void {
    this.hoverFarmacia.set(false);
  }

  protected irAFarmacia(): void {
    this.gestionService.irAFarmacia();
    this.cerrarSidebarMovil();
    if (this.router.url !== '/panel-gestion') {
      void this.router.navigate(['/panel-gestion']);
    }
  }

  protected seleccionarArea(areaId: AreaFarmaciaId): void {
    this.gestionService.seleccionarArea(areaId);
    this.cerrarSidebarMovil();
    if (this.router.url !== '/panel-gestion') {
      void this.router.navigate(['/panel-gestion']);
    }
  }

  protected volverAlArea(): void {
    this.gestionService.volverAlArea();
  }
}
