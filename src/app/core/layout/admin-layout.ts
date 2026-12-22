import { Component, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AreaFarmaciaId } from '../../features/gestion/models/registro.model';
import { GestionService } from '../../features/gestion/services/gestion.service';
import { AuthRolesService } from '../auth/auth-roles.service';
import { RolId } from '../auth/roles.model';
import { RolesMatrixModal } from '../auth/roles-matrix-modal';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RolesMatrixModal],
  templateUrl: './admin-layout.html',
})
export class AdminLayout {
  private readonly gestionService = inject(GestionService);
  private readonly authRoles = inject(AuthRolesService);
  private readonly router = inject(Router);

  protected readonly sidebarColapsado = signal(false);
  protected readonly sidebarMovilAbierto = signal(false);
  protected readonly hoverFarmacia = signal(false);
  protected readonly menuFarmaciaAbierto = signal(true);
  protected readonly menuRolesAbierto = signal(false);

  protected readonly areas = this.gestionService.areas;
  protected readonly areaSeleccionadaId = this.gestionService.areaSeleccionadaId;
  protected readonly areaSeleccionada = this.gestionService.areaSeleccionada;
  protected readonly categoriaSeleccionada = this.gestionService.categoriaSeleccionada;

  protected readonly roles = this.authRoles.roles;
  protected readonly rolActivo = this.authRoles.rolActivo;
  protected readonly rolActivoId = this.authRoles.rolActivoId;
  protected readonly cantidadEditables = this.authRoles.cantidadSubAreasEditables;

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

  protected alternarMenuFarmacia(): void {
    this.menuFarmaciaAbierto.update((v) => !v);
  }

  protected cerrarDesplegableFarmacia(): void {
    this.hoverFarmacia.set(false);
  }

  protected alternarMenuRoles(): void {
    this.menuRolesAbierto.update((v) => !v);
  }

  protected cerrarMenuRoles(): void {
    this.menuRolesAbierto.set(false);
  }

  protected seleccionarRol(rolId: RolId): void {
    this.authRoles.cambiarRol(rolId);
    this.menuRolesAbierto.set(false);
  }

  protected abrirMatrizRoles(): void {
    this.menuRolesAbierto.set(false);
    this.authRoles.abrirModalMatriz();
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
    this.menuFarmaciaAbierto.set(true);
    this.cerrarSidebarMovil();
    if (this.router.url !== '/panel-gestion') {
      void this.router.navigate(['/panel-gestion']);
    }
  }

  protected volverAlArea(): void {
    this.gestionService.volverAlArea();
  }
}
