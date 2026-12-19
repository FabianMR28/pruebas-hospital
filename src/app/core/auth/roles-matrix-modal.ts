import { Component, inject, signal } from '@angular/core';
import { AuthRolesService } from './auth-roles.service';
import {
  AlmacenSubAreaId,
  NOMBRES_SUBAREAS,
  RolId,
  SUBAREAS_ALMACEN_IDS,
} from './roles.model';

@Component({
  selector: 'app-roles-matrix-modal',
  templateUrl: './roles-matrix-modal.html',
})
export class RolesMatrixModal {
  private readonly authRoles = inject(AuthRolesService);

  protected readonly abierto = this.authRoles.modalMatrizAbierto;
  protected readonly roles = this.authRoles.roles;
  protected readonly rolActivoId = this.authRoles.rolActivoId;
  protected readonly puedeGestionarRoles = this.authRoles.puedeGestionarRoles;
  protected readonly subAreas = SUBAREAS_ALMACEN_IDS;
  protected readonly nombresSubAreas = NOMBRES_SUBAREAS;

  protected readonly mensaje = signal<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  protected tieneEdicion(rolId: RolId, subAreaId: AlmacenSubAreaId): boolean {
    return this.authRoles.rolPuedeEditarSubArea(rolId, subAreaId);
  }

  protected alternarPermiso(rolId: RolId, subAreaId: AlmacenSubAreaId): void {
    const res = this.authRoles.alternarPermisoRol(rolId, subAreaId);
    this.mensaje.set({ tipo: res.ok ? 'ok' : 'error', texto: res.mensaje });
  }

  protected activarRol(rolId: RolId): void {
    this.authRoles.cambiarRol(rolId);
    this.mensaje.set({
      tipo: 'ok',
      texto: `Sesión de prueba cambiada a: ${this.authRoles.rolActivo().nombre}.`,
    });
  }

  protected restablecer(): void {
    this.authRoles.restablecerPermisosBase();
    this.mensaje.set({
      tipo: 'ok',
      texto: 'Se restablecieron los permisos base por sub-área de Almacén.',
    });
  }

  protected cerrar(): void {
    this.mensaje.set(null);
    this.authRoles.cerrarModalMatriz();
  }
}
