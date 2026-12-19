import { Injectable, computed, signal } from '@angular/core';
import {
  AlmacenSubAreaId,
  NOMBRES_SUBAREAS,
  NivelPermiso,
  PERFILES_ROLES,
  PerfilRol,
  RolId,
} from './roles.model';

const STORAGE_ROL_KEY = 'goysis_rol_activo_v1';
const STORAGE_PERMISOS_KEY = 'goysis_permisos_roles_v1';

type MapaPermisosEditables = Record<RolId, AlmacenSubAreaId[]>;

function construirPermisosBase(): MapaPermisosEditables {
  return {
    'jefe-almacen': [...PERFILES_ROLES[0].subAreasEditablesBase],
    'encargado-programacion': [...PERFILES_ROLES[1].subAreasEditablesBase],
    'encargado-material-medico': [...PERFILES_ROLES[2].subAreasEditablesBase],
    'encargado-medicamentos': [...PERFILES_ROLES[3].subAreasEditablesBase],
    'encargado-estrategias': [...PERFILES_ROLES[4].subAreasEditablesBase],
    'encargado-alto-costo': [...PERFILES_ROLES[5].subAreasEditablesBase],
    'encargado-laboratorio': [...PERFILES_ROLES[6].subAreasEditablesBase],
    'consulta-externa': [...PERFILES_ROLES[7].subAreasEditablesBase],
  };
}

@Injectable({
  providedIn: 'root',
})
export class AuthRolesService {
  readonly roles = PERFILES_ROLES;

  private readonly _rolActivoId = signal<RolId>(this.cargarRolInicial());
  private readonly _permisosEditables = signal<MapaPermisosEditables>(this.cargarPermisosIniciales());
  private readonly _modalMatrizAbierto = signal(false);

  readonly rolActivoId = this._rolActivoId.asReadonly();
  readonly permisosEditables = this._permisosEditables.asReadonly();
  readonly modalMatrizAbierto = this._modalMatrizAbierto.asReadonly();

  readonly rolActivo = computed<PerfilRol>(() => {
    const id = this._rolActivoId();
    return this.roles.find((r) => r.id === id) ?? this.roles[0];
  });

  readonly subAreasEditablesActivas = computed<AlmacenSubAreaId[]>(() => {
    const id = this._rolActivoId();
    return this._permisosEditables()[id] ?? [];
  });

  readonly cantidadSubAreasEditables = computed<number>(() => {
    return this.subAreasEditablesActivas().length;
  });

  readonly puedeGestionarRoles = computed<boolean>(() => this.rolActivo().puedeGestionarRoles);
  readonly puedeConsolidarIci = computed<boolean>(() => this.rolActivo().puedeConsolidarIci);

  cambiarRol(rolId: RolId): void {
    this._rolActivoId.set(rolId);
    this.guardarStorage(STORAGE_ROL_KEY, rolId);
  }

  abrirModalMatriz(): void {
    this._modalMatrizAbierto.set(true);
  }

  cerrarModalMatriz(): void {
    this._modalMatrizAbierto.set(false);
  }

  /**
   * Todos los roles autenticados de Almacén pueden visualizar cualquier sub-área (lectura transversal).
   */
  puedeVerSubArea(_subAreaId: AlmacenSubAreaId): boolean {
    return true;
  }

  puedeEditarSubArea(subAreaId: AlmacenSubAreaId): boolean {
    return this.subAreasEditablesActivas().includes(subAreaId);
  }

  rolPuedeEditarSubArea(rolId: RolId, subAreaId: AlmacenSubAreaId): boolean {
    const lista = this._permisosEditables()[rolId] ?? [];
    return lista.includes(subAreaId);
  }

  obtenerNivelPermiso(subAreaId: AlmacenSubAreaId): NivelPermiso {
    return this.puedeEditarSubArea(subAreaId) ? 'editar' : 'ver';
  }

  obtenerRolSugeridoParaSubArea(subAreaId: AlmacenSubAreaId): PerfilRol | undefined {
    return this.roles.find(
      (r) => r.id !== 'jefe-almacen' && r.subAreasEditablesBase.includes(subAreaId),
    );
  }

  obtenerRolesConEdicion(subAreaId: AlmacenSubAreaId): PerfilRol[] {
    const mapa = this._permisosEditables();
    return this.roles.filter((r) => (mapa[r.id] ?? []).includes(subAreaId));
  }

  obtenerNombreSubArea(subAreaId: AlmacenSubAreaId): string {
    return NOMBRES_SUBAREAS[subAreaId];
  }

  alternarPermisoRol(
    rolId: RolId,
    subAreaId: AlmacenSubAreaId,
  ): { ok: boolean; mensaje: string } {
    if (!this.puedeGestionarRoles()) {
      return {
        ok: false,
        mensaje: 'Solo el Jefe de Almacén puede modificar la matriz de permisos por rol.',
      };
    }

    if (rolId === 'jefe-almacen') {
      return {
        ok: false,
        mensaje: 'El Jefe de Almacén siempre conserva acceso de supervisión sobre las 6 sub-áreas.',
      };
    }

    const actual = this._permisosEditables();
    const listaActual = actual[rolId] ?? [];
    const yaTiene = listaActual.includes(subAreaId);

    const nuevaLista: AlmacenSubAreaId[] = yaTiene
      ? listaActual.filter((id) => id !== subAreaId)
      : [...listaActual, subAreaId];

    const actualizado: MapaPermisosEditables = {
      ...actual,
      [rolId]: nuevaLista,
    };

    this._permisosEditables.set(actualizado);
    this.guardarStorage(STORAGE_PERMISOS_KEY, JSON.stringify(actualizado));

    const rol = this.roles.find((r) => r.id === rolId);
    const accion = yaTiene ? 'revocado' : 'habilitado';
    return {
      ok: true,
      mensaje: `Permiso de edición ${accion} en ${NOMBRES_SUBAREAS[subAreaId]} para ${rol?.nombre ?? rolId}.`,
    };
  }

  restablecerPermisosBase(): void {
    const base = construirPermisosBase();
    this._permisosEditables.set(base);
    this.guardarStorage(STORAGE_PERMISOS_KEY, JSON.stringify(base));
  }

  private cargarRolInicial(): RolId {
    if (typeof localStorage === 'undefined') {
      return 'encargado-material-medico';
    }
    try {
      const guardado = localStorage.getItem(STORAGE_ROL_KEY);
      if (guardado && this.roles.some((r) => r.id === guardado)) {
        return guardado as RolId;
      }
    } catch {
      // Ignorar si el almacenamiento local no está disponible.
    }
    return 'encargado-material-medico';
  }

  private cargarPermisosIniciales(): MapaPermisosEditables {
    const base = construirPermisosBase();
    if (typeof localStorage === 'undefined') {
      return base;
    }
    try {
      const raw = localStorage.getItem(STORAGE_PERMISOS_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw) as Partial<MapaPermisosEditables>;
      return {
        ...base,
        ...parsed,
        'jefe-almacen': [...PERFILES_ROLES[0].subAreasEditablesBase],
      };
    } catch {
      return base;
    }
  }

  private guardarStorage(clave: string, valor: string): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(clave, valor);
    } catch {
      // Ignorar si el almacenamiento local está bloqueado.
    }
  }
}
