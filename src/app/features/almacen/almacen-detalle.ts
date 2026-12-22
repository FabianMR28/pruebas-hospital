import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthRolesService } from '../../core/auth/auth-roles.service';
import { AlmacenSubAreaId, NOMBRES_SUBAREAS } from '../../core/auth/roles.model';
import {
  AlertaAlmacen,
  CambioCampo,
  EstadoLote,
  EstadoRequerimiento,
  EstadoStock,
  ItemInventario,
  LoteProducto,
  MovimientoAlmacen,
  RequerimientoProgramacion,
  TipoMovimientoAlmacen,
} from './models/almacen.model';
import { AlmacenService } from './services/almacen.service';

type TabAlmacen = 'inventario' | 'kardex' | 'movimientos' | 'requerimientos' | 'flujo';
type FiltroEstado = 'todos' | 'disponible' | 'bajo' | 'critico' | 'por-vencer' | 'vencido';
type FiltroActivo = 'activos' | 'inactivos' | 'todos';

@Component({
  selector: 'app-almacen-detalle',
  imports: [FormsModule],
  templateUrl: './almacen-detalle.html',
})
export class AlmacenDetalle {
  readonly subAreaId = input.required<AlmacenSubAreaId>();

  private readonly authRoles = inject(AuthRolesService);
  private readonly almacenService = inject(AlmacenService);

  protected readonly nombresSubAreas = NOMBRES_SUBAREAS;
  protected readonly filtrosEstado: { id: FiltroEstado; label: string }[] = [
    { id: 'todos', label: 'Todos' },
    { id: 'disponible', label: 'Disponible' },
    { id: 'bajo', label: 'Stock bajo' },
    { id: 'critico', label: 'Crítico' },
    { id: 'por-vencer', label: 'Por vencer' },
    { id: 'vencido', label: 'Vencido' },
  ];
  protected readonly filtrosActivo: { id: FiltroActivo; label: string }[] = [
    { id: 'activos', label: 'Activos' },
    { id: 'inactivos', label: 'Inactivos' },
    { id: 'todos', label: 'Todos' },
  ];

  protected readonly rolActivo = this.authRoles.rolActivo;
  protected readonly puedeConsolidarIci = this.authRoles.puedeConsolidarIci;
  protected readonly presupuestoAnual = this.almacenService.presupuestoAnual;
  protected readonly montoComprometido = this.almacenService.montoComprometidoProgramacion;
  protected readonly presupuestoDisponible = this.almacenService.presupuestoDisponible;

  protected readonly tabActiva = signal<TabAlmacen>('inventario');
  protected readonly busqueda = signal('');
  protected readonly filtroEstado = signal<FiltroEstado>('todos');
  protected readonly filtroActivo = signal<FiltroActivo>('activos');
  protected readonly panelAlertasAbierto = signal(true);
  protected readonly aviso = signal<{ tipo: 'ok' | 'error'; mensaje: string } | null>(null);

  // Selección de producto (reemplaza botones repetidos por fila)
  protected readonly itemSeleccionadoId = signal<string | null>(null);
  protected readonly loteDetalleId = signal<string | null>(null);

  // Kardex
  protected readonly kardexItemId = signal<string>('');
  protected readonly kardexLoteFiltro = signal<string>('');

  // Modales
  protected readonly modalNuevoItemAbierto = signal(false);
  protected readonly modalEditarItemAbierto = signal(false);
  protected readonly pasoConfirmacionEditar = signal(false);
  protected readonly modalMovimientoAbierto = signal(false);
  protected readonly pasoConfirmacionMover = signal(false);
  protected readonly modalLoteAbierto = signal(false);
  protected readonly modalEstadoAbierto = signal(false);
  protected readonly modalReqAbierto = signal(false);
  protected readonly documentoGenerado = signal<MovimientoAlmacen | null>(null);

  // Formulario Nuevo Producto
  protected readonly formNewCodigo = signal('');
  protected readonly formNewNombre = signal('');
  protected readonly formNewPresentacion = signal('Unidad');
  protected readonly formNewLote = signal('');
  protected readonly formNewVencimiento = signal('2027-12-31');
  protected readonly formNewStock = signal(0);
  protected readonly formNewStockMinimo = signal(20);
  protected readonly formNewConsumo = signal(15);
  protected readonly formNewPrecio = signal(10);
  protected readonly formNewUbicacion = signal('');
  protected readonly formNewFuente = signal('');
  protected readonly formNewRegSanitario = signal('');
  protected readonly formNewDocRef = signal('');
  protected readonly formNewObs = signal('');

  // Formulario Editar Producto (con confirmación + acta MOD)
  protected readonly formEditCodigo = signal('');
  protected readonly formEditNombre = signal('');
  protected readonly formEditPresentacion = signal('');
  protected readonly formEditStockMinimo = signal(20);
  protected readonly formEditConsumo = signal(15);
  protected readonly formEditPrecio = signal(10);
  protected readonly formEditUbicacion = signal('');
  protected readonly formEditFuente = signal('');
  protected readonly formEditObs = signal('');
  protected readonly formEditMotivo = signal('');
  protected readonly formEditDocRef = signal('');

  // Formulario Movimiento (con lote + confirmación)
  protected readonly formMovTipo = signal<TipoMovimientoAlmacen>('ingreso-pecosa');
  protected readonly formMovCantidad = signal(10);
  protected readonly formMovLote = signal('');
  protected readonly formMovLoteVenc = signal('2027-12-31');
  protected readonly formMovUsarLoteNuevo = signal(false);
  protected readonly formMovOrigen = signal('');
  protected readonly formMovDestino = signal('');
  protected readonly formMovRef = signal('');
  protected readonly formMovObs = signal('');

  // Formulario Agregar Lote
  protected readonly formLotNumero = signal('');
  protected readonly formLotVenc = signal('2028-06-30');
  protected readonly formLotCantidad = signal(50);
  protected readonly formLotProveedor = signal('');
  protected readonly formLotRegSanitario = signal('');
  protected readonly formLotDocIngreso = signal('');
  protected readonly formLotObs = signal('');

  // Formulario Activar / Desactivar
  protected readonly formEstadoMotivo = signal('');
  protected readonly formEstadoDocRef = signal('');

  // Formulario Requerimiento (Programación)
  protected readonly formReqDestino = signal<'material-medico' | 'medicamentos'>('medicamentos');
  protected readonly formReqNombre = signal('');
  protected readonly formReqPresentacion = signal('Unidad');
  protected readonly formReqStockActual = signal(0);
  protected readonly formReqConsumoMensual = signal(50);
  protected readonly formReqMeses = signal(3);
  protected readonly formReqPrecio = signal(10);
  protected readonly formReqObs = signal('');

  // Computeds principales
  protected readonly config = computed(() =>
    this.almacenService.obtenerConfigSubArea(this.subAreaId()),
  );

  protected readonly puedeEditar = computed(() =>
    this.authRoles.puedeEditarSubArea(this.subAreaId()),
  );

  protected readonly rolSugerido = computed(() =>
    this.authRoles.obtenerRolSugeridoParaSubArea(this.subAreaId()),
  );

  protected readonly rolesConEdicion = computed(() =>
    this.authRoles.obtenerRolesConEdicion(this.subAreaId()),
  );

  protected readonly itemsSubArea = computed(() =>
    this.almacenService.obtenerItemsPorSubArea(this.subAreaId()),
  );

  protected readonly movimientosSubArea = computed(() =>
    this.almacenService.obtenerMovimientosPorSubArea(this.subAreaId()),
  );

  protected readonly alertasSubArea = computed(() =>
    this.almacenService.obtenerAlertasPorSubArea(this.subAreaId()),
  );

  protected readonly requerimientos = this.almacenService.requerimientos;

  protected readonly totalActivos = computed(
    () => this.itemsSubArea().filter((i) => i.activo).length,
  );
  protected readonly totalInactivos = computed(
    () => this.itemsSubArea().filter((i) => !i.activo).length,
  );

  protected readonly itemSeleccionado = computed<ItemInventario | null>(() => {
    const id = this.itemSeleccionadoId();
    if (!id) return null;
    return this.itemsSubArea().find((i) => i.id === id) ?? null;
  });

  protected readonly lotesItemSeleccionado = computed<LoteProducto[]>(() => {
    const item = this.itemSeleccionado();
    if (!item) return [];
    return this.almacenService.obtenerLotesOrdenadosFEFO(item);
  });

  protected readonly alertasItemSeleccionado = computed<AlertaAlmacen[]>(() => {
    const item = this.itemSeleccionado();
    if (!item) return [];
    return this.alertasSubArea().filter((a) => a.itemId === item.id);
  });

  protected readonly itemsFiltrados = computed(() => {
    const term = this.busqueda().trim().toLowerCase();
    const filtroEst = this.filtroEstado();
    const filtroAct = this.filtroActivo();

    return this.itemsSubArea().filter((item) => {
      if (filtroAct === 'activos' && !item.activo) return false;
      if (filtroAct === 'inactivos' && item.activo) return false;

      if (filtroEst !== 'todos') {
        const estado = this.almacenService.evaluarEstadoStock(item);
        if (estado !== filtroEst) return false;
      }

      if (!term) return true;
      const coincideLote = item.lotes.some((l) => l.numeroLote.toLowerCase().includes(term));
      return (
        item.nombre.toLowerCase().includes(term) ||
        item.codigo.toLowerCase().includes(term) ||
        item.lote.toLowerCase().includes(term) ||
        item.ubicacion.toLowerCase().includes(term) ||
        item.fuente.toLowerCase().includes(term) ||
        coincideLote
      );
    });
  });

  protected readonly movimientosFiltrados = computed(() => {
    const term = this.busqueda().trim().toLowerCase();
    return this.movimientosSubArea().filter((mov) => {
      if (!term) return true;
      return (
        mov.codigoDocumento.toLowerCase().includes(term) ||
        mov.itemNombre.toLowerCase().includes(term) ||
        mov.itemCodigo.toLowerCase().includes(term) ||
        (mov.numeroLote ?? '').toLowerCase().includes(term) ||
        mov.tipoEtiqueta.toLowerCase().includes(term) ||
        mov.origen.toLowerCase().includes(term) ||
        mov.destino.toLowerCase().includes(term) ||
        mov.usuarioNombre.toLowerCase().includes(term)
      );
    });
  });

  protected readonly kardexItem = computed<ItemInventario | null>(() => {
    const id = this.kardexItemId();
    return this.itemsSubArea().find((i) => i.id === id) ?? null;
  });

  protected readonly kardexLotesDisponibles = computed<string[]>(() => {
    const item = this.kardexItem();
    if (!item) return [];
    const set = new Set<string>();
    for (const l of item.lotes) set.add(l.numeroLote);
    for (const m of this.movimientosSubArea()) {
      if (m.itemId === item.id && m.numeroLote) set.add(m.numeroLote);
    }
    return [...set];
  });

  protected readonly kardexFilas = computed(() => {
    const item = this.kardexItem();
    if (!item) return [];
    return this.almacenService.obtenerKardex(item.id, this.kardexLoteFiltro());
  });

  protected readonly stockTotalUnidades = computed(() =>
    this.itemsSubArea()
      .filter((i) => i.activo)
      .reduce((acc, i) => acc + i.stock, 0),
  );

  protected readonly porcentajePresupuestoUsado = computed(() =>
    Math.min(100, Math.round((this.montoComprometido() / this.presupuestoAnual) * 100)),
  );

  protected readonly reqCantidadSugeridaPreview = computed(() =>
    Math.max(0, this.formReqConsumoMensual() * this.formReqMeses() - this.formReqStockActual()),
  );

  protected readonly reqMontoEstimadoPreview = computed(() =>
    Number((this.reqCantidadSugeridaPreview() * this.formReqPrecio()).toFixed(2)),
  );

  protected readonly opcionMovimientoSeleccionada = computed(() => {
    const tipo = this.formMovTipo();
    return (
      this.config().tiposMovimiento.find((t) => t.tipo === tipo) ?? this.config().tiposMovimiento[0]
    );
  });

  protected readonly stockPosteriorPreview = computed(() => {
    const item = this.itemSeleccionado();
    if (!item) return 0;
    const cant = Math.max(0, Math.floor(Number(this.formMovCantidad()) || 0));
    const dir = this.opcionMovimientoSeleccionada().direccion;
    return dir === 'ingreso' ? item.stock + cant : Math.max(0, item.stock - cant);
  });

  protected readonly resumenCambiosEditPreview = computed<CambioCampo[]>(() => {
    const item = this.itemSeleccionado();
    if (!item) return [];
    const cambios: CambioCampo[] = [];
    const check = (campo: string, a: string, b: string): void => {
      if (a !== b) cambios.push({ campo, anterior: a || '-', nuevo: b || '-' });
    };
    check('Código', item.codigo, this.formEditCodigo().trim().toUpperCase());
    check('Nombre', item.nombre, this.formEditNombre().trim());
    check('Presentación', item.presentacion, this.formEditPresentacion().trim());
    check('Stock mínimo', String(item.stockMinimo), String(Number(this.formEditStockMinimo())));
    check('Consumo mensual', String(item.consumoMensual), String(Number(this.formEditConsumo())));
    check('Precio unit. (S/)', item.precioUnitario.toFixed(2), Number(this.formEditPrecio()).toFixed(2));
    check('Ubicación', item.ubicacion, this.formEditUbicacion().trim());
    check('Fuente', item.fuente, this.formEditFuente().trim());
    return cambios;
  });

  constructor() {
    effect(() => {
      const subId = this.subAreaId();
      untracked(() => {
        this.tabActiva.set(subId === 'programacion' ? 'requerimientos' : 'inventario');
        this.busqueda.set('');
        this.filtroEstado.set('todos');
        this.filtroActivo.set('activos');
        this.itemSeleccionadoId.set(null);
        this.loteDetalleId.set(null);
        this.aviso.set(null);
        const primerItem = this.almacenService.obtenerItemsPorSubArea(subId)[0];
        this.kardexItemId.set(primerItem?.id ?? '');
        this.kardexLoteFiltro.set('');
        this.cerrarTodosLosModales();
      });
    });
  }

  // ---- Navegación / Filtros / Selección ----
  protected cambiarTab(tab: TabAlmacen): void {
    this.tabActiva.set(tab);
  }

  protected setFiltroEstado(filtro: FiltroEstado): void {
    this.filtroEstado.set(filtro);
  }

  protected setFiltroActivo(filtro: FiltroActivo): void {
    this.filtroActivo.set(filtro);
  }

  protected alternarPanelAlertas(): void {
    this.panelAlertasAbierto.update((v) => !v);
  }

  protected seleccionarProducto(item: ItemInventario): void {
    if (this.itemSeleccionadoId() === item.id) {
      this.itemSeleccionadoId.set(null);
      this.loteDetalleId.set(null);
      return;
    }
    this.itemSeleccionadoId.set(item.id);
    this.loteDetalleId.set(null);
  }

  protected enfocarDesdeAlerta(alerta: AlertaAlmacen): void {
    const item = this.itemsSubArea().find((i) => i.id === alerta.itemId);
    if (!item) return;
    this.tabActiva.set('inventario');
    this.filtroActivo.set('activos');
    this.filtroEstado.set('todos');
    this.busqueda.set('');
    this.itemSeleccionadoId.set(item.id);
    this.loteDetalleId.set(alerta.loteId ?? null);
  }

  protected alternarDetalleLote(loteId: string): void {
    this.loteDetalleId.update((curr) => (curr === loteId ? null : loteId));
  }

  protected verKardexDeSeleccionado(numeroLote = ''): void {
    const item = this.itemSeleccionado();
    if (!item) return;
    this.kardexItemId.set(item.id);
    this.kardexLoteFiltro.set(numeroLote);
    this.tabActiva.set('kardex');
  }

  protected seleccionarItemKardex(itemId: string): void {
    this.kardexItemId.set(itemId);
    this.kardexLoteFiltro.set('');
  }

  // ---- Helpers visuales ----
  protected estadoStock(item: ItemInventario): EstadoStock {
    return this.almacenService.evaluarEstadoStock(item);
  }

  protected etiquetaEstado(estado: EstadoStock): string {
    return this.almacenService.etiquetaEstadoStock(estado);
  }

  protected estadoLote(lote: LoteProducto): EstadoLote {
    return this.almacenService.evaluarEstadoLote(lote);
  }

  protected diasParaVencer(fechaIso: string): number {
    return this.almacenService.calcularDiasParaVencer(fechaIso);
  }

  protected textoVencimientoLote(fechaIso: string): string {
    const dias = this.diasParaVencer(fechaIso);
    if (dias <= 0) return `Vencido (${Math.abs(dias)}d)`;
    if (dias <= 30) return `Vence en ${dias}d`;
    if (dias <= 90) return `${dias}d restantes`;
    return `${dias}d`;
  }

  protected formatearFechaHora(iso: string): string {
    return this.almacenService.formatearFechaHora(iso);
  }

  protected formatearMoneda(valor: number): string {
    return valor.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  protected probarConRolDelArea(): void {
    const sugerido = this.rolSugerido();
    if (!sugerido) return;
    this.authRoles.cambiarRol(sugerido.id);
    this.mostrarAviso(
      'ok',
      `Rol cambiado a "${sugerido.nombre}". Ahora puedes editar ${this.config().titulo}.`,
    );
  }

  protected abrirMatrizPermisos(): void {
    this.authRoles.abrirModalMatriz();
  }

  protected cerrarAviso(): void {
    this.aviso.set(null);
  }

  // ---- 1. Nuevo Producto ----
  protected abrirModalNuevoItem(): void {
    if (!this.verificarEdicion('registrar nuevos productos')) return;
    this.formNewCodigo.set('');
    this.formNewNombre.set('');
    this.formNewPresentacion.set('Unidad');
    this.formNewLote.set('');
    this.formNewVencimiento.set('2027-12-31');
    this.formNewStock.set(0);
    this.formNewStockMinimo.set(20);
    this.formNewConsumo.set(15);
    this.formNewPrecio.set(0);
    this.formNewUbicacion.set('');
    this.formNewFuente.set('');
    this.formNewRegSanitario.set('');
    this.formNewDocRef.set('');
    this.formNewObs.set('');
    this.modalNuevoItemAbierto.set(true);
  }

  protected guardarNuevoItem(): void {
    const res = this.almacenService.agregarItem(this.subAreaId(), {
      codigo: this.formNewCodigo(),
      nombre: this.formNewNombre(),
      presentacion: this.formNewPresentacion(),
      lote: this.formNewLote(),
      vencimiento: this.formNewVencimiento(),
      stock: Number(this.formNewStock()),
      stockMinimo: Number(this.formNewStockMinimo()),
      consumoMensual: Number(this.formNewConsumo()),
      precioUnitario: Number(this.formNewPrecio()),
      ubicacion: this.formNewUbicacion(),
      fuente: this.formNewFuente(),
      registroSanitario: this.formNewRegSanitario(),
      documentoReferencia: this.formNewDocRef(),
      observacion: this.formNewObs(),
    });
    this.mostrarAviso(res.ok ? 'ok' : 'error', res.mensaje);
    if (res.ok && res.data) {
      this.modalNuevoItemAbierto.set(false);
      this.itemSeleccionadoId.set(res.data.item.id);
      if (res.data.movimiento) {
        this.documentoGenerado.set(res.data.movimiento);
      }
    }
  }

  // ---- 2. Editar Producto (2 pasos: Formulario -> Confirmación -> Acta MOD) ----
  protected abrirModalEditarSeleccionado(): void {
    const item = this.itemSeleccionado();
    if (!item) return;
    if (!this.verificarEdicion('editar productos')) return;
    this.formEditCodigo.set(item.codigo);
    this.formEditNombre.set(item.nombre);
    this.formEditPresentacion.set(item.presentacion);
    this.formEditStockMinimo.set(item.stockMinimo);
    this.formEditConsumo.set(item.consumoMensual);
    this.formEditPrecio.set(item.precioUnitario);
    this.formEditUbicacion.set(item.ubicacion);
    this.formEditFuente.set(item.fuente);
    this.formEditObs.set(item.observacion ?? '');
    this.formEditMotivo.set('');
    this.formEditDocRef.set('');
    this.pasoConfirmacionEditar.set(false);
    this.modalEditarItemAbierto.set(true);
  }

  protected avanzarConfirmacionEditar(): void {
    if (!this.formEditCodigo().trim() || !this.formEditNombre().trim()) {
      this.mostrarAviso('error', 'El código y el nombre del producto son obligatorios.');
      return;
    }
    this.pasoConfirmacionEditar.set(true);
  }

  protected volverAFormularioEditar(): void {
    this.pasoConfirmacionEditar.set(false);
  }

  protected confirmarGuardarEdicion(): void {
    const item = this.itemSeleccionado();
    if (!item) return;
    const res = this.almacenService.editarItemConDocumento(
      this.subAreaId(),
      item.id,
      {
        codigo: this.formEditCodigo(),
        nombre: this.formEditNombre(),
        presentacion: this.formEditPresentacion(),
        stockMinimo: Number(this.formEditStockMinimo()),
        consumoMensual: Number(this.formEditConsumo()),
        precioUnitario: Number(this.formEditPrecio()),
        ubicacion: this.formEditUbicacion(),
        fuente: this.formEditFuente(),
        observacion: this.formEditObs(),
      },
      this.formEditMotivo(),
      this.formEditDocRef(),
    );
    this.mostrarAviso(res.ok ? 'ok' : 'error', res.mensaje);
    if (res.ok && res.data) {
      this.modalEditarItemAbierto.set(false);
      this.documentoGenerado.set(res.data.movimiento);
    }
  }

  // ---- 3. Mover Producto (por Lote + Confirmación -> Comprobante PDF) ----
  protected abrirModalMoverSeleccionado(lotePreseleccionado?: LoteProducto): void {
    const item = this.itemSeleccionado();
    if (!item) return;
    if (!this.verificarEdicion('registrar ingresos o salidas')) return;
    if (!item.activo) {
      this.mostrarAviso(
        'error',
        'Este producto está INACTIVO. Reactívalo primero para registrar movimientos.',
      );
      return;
    }

    const primerTipo = this.config().tiposMovimiento[0];
    const lotes = this.lotesItemSeleccionado();
    const loteElegido = lotePreseleccionado ?? lotes.find((l) => l.cantidad > 0) ?? lotes[0];
    const sugeridos = this.obtenerOrigenDestinoPorDefecto(primerTipo.tipo);

    this.formMovTipo.set(primerTipo.tipo);
    this.formMovCantidad.set(1);
    this.formMovUsarLoteNuevo.set(!loteElegido);
    this.formMovLote.set(loteElegido?.numeroLote ?? '');
    this.formMovLoteVenc.set(loteElegido?.fechaVencimiento ?? '2027-12-31');
    this.formMovOrigen.set(sugeridos.origen);
    this.formMovDestino.set(sugeridos.destino);
    this.formMovRef.set('');
    this.formMovObs.set('');
    this.pasoConfirmacionMover.set(false);
    this.modalMovimientoAbierto.set(true);
  }

  protected onCambiarTipoMovimiento(tipo: TipoMovimientoAlmacen): void {
    this.formMovTipo.set(tipo);
    const opcion = this.config().tiposMovimiento.find((t) => t.tipo === tipo);
    const sugeridos = this.obtenerOrigenDestinoPorDefecto(tipo);
    this.formMovOrigen.set(sugeridos.origen);
    this.formMovDestino.set(sugeridos.destino);
    if (opcion?.direccion === 'salida') {
      this.formMovUsarLoteNuevo.set(false);
      const lotes = this.lotesItemSeleccionado();
      if (!lotes.some((l) => l.numeroLote === this.formMovLote())) {
        const primero = lotes.find((l) => l.cantidad > 0);
        this.formMovLote.set(primero?.numeroLote ?? '');
        this.formMovLoteVenc.set(primero?.fechaVencimiento ?? '');
      }
    }
  }

  protected onSeleccionarLoteMovimiento(numeroLote: string): void {
    this.formMovLote.set(numeroLote);
    const lote = this.lotesItemSeleccionado().find((l) => l.numeroLote === numeroLote);
    if (lote) {
      this.formMovLoteVenc.set(lote.fechaVencimiento);
    }
  }

  protected avanzarConfirmacionMover(): void {
    const item = this.itemSeleccionado();
    if (!item) return;
    if (Number(this.formMovCantidad()) <= 0) {
      this.mostrarAviso('error', 'La cantidad debe ser mayor a 0.');
      return;
    }
    if (!this.formMovLote().trim()) {
      this.mostrarAviso('error', 'Debes seleccionar o ingresar un número de lote.');
      return;
    }
    this.pasoConfirmacionMover.set(true);
  }

  protected volverAFormularioMover(): void {
    this.pasoConfirmacionMover.set(false);
  }

  protected confirmarGuardarMovimiento(): void {
    const item = this.itemSeleccionado();
    if (!item) return;
    const res = this.almacenService.registrarMovimiento({
      subAreaId: this.subAreaId(),
      itemId: item.id,
      tipo: this.formMovTipo(),
      cantidad: Number(this.formMovCantidad()),
      numeroLote: this.formMovLote(),
      fechaVencimientoLote: this.formMovLoteVenc(),
      origen: this.formMovOrigen(),
      destino: this.formMovDestino(),
      documentoReferencia: this.formMovRef(),
      observaciones: this.formMovObs(),
    });
    this.mostrarAviso(res.ok ? 'ok' : 'error', res.mensaje);
    if (res.ok && res.data) {
      this.modalMovimientoAbierto.set(false);
      this.documentoGenerado.set(res.data);
    }
  }

  // ---- 4. Agregar Lote ----
  protected abrirModalAgregarLote(): void {
    const item = this.itemSeleccionado();
    if (!item) return;
    if (!this.verificarEdicion('registrar nuevos lotes')) return;
    if (!item.activo) {
      this.mostrarAviso('error', 'Reactiva el producto antes de ingresar nuevos lotes.');
      return;
    }
    this.formLotNumero.set('');
    this.formLotVenc.set('2028-06-30');
    this.formLotCantidad.set(50);
    this.formLotProveedor.set('');
    this.formLotRegSanitario.set('');
    this.formLotDocIngreso.set('');
    this.formLotObs.set('');
    this.modalLoteAbierto.set(true);
  }

  protected guardarNuevoLote(): void {
    const item = this.itemSeleccionado();
    if (!item) return;
    const res = this.almacenService.agregarLote({
      subAreaId: this.subAreaId(),
      itemId: item.id,
      numeroLote: this.formLotNumero(),
      fechaVencimiento: this.formLotVenc(),
      cantidad: Number(this.formLotCantidad()),
      proveedor: this.formLotProveedor(),
      registroSanitario: this.formLotRegSanitario(),
      documentoIngreso: this.formLotDocIngreso(),
      observaciones: this.formLotObs(),
    });
    this.mostrarAviso(res.ok ? 'ok' : 'error', res.mensaje);
    if (res.ok && res.data) {
      this.modalLoteAbierto.set(false);
      this.documentoGenerado.set(res.data.movimiento);
    }
  }

  // ---- 5. Activar / Desactivar Producto ----
  protected abrirModalCambioEstado(): void {
    const item = this.itemSeleccionado();
    if (!item) return;
    if (!this.verificarEdicion('activar o desactivar productos')) return;
    this.formEstadoMotivo.set('');
    this.formEstadoDocRef.set('');
    this.modalEstadoAbierto.set(true);
  }

  protected confirmarCambioEstado(): void {
    const item = this.itemSeleccionado();
    if (!item) return;
    const nuevoEstado = !item.activo;
    const res = this.almacenService.cambiarEstadoActivoItem(
      this.subAreaId(),
      item.id,
      nuevoEstado,
      this.formEstadoMotivo(),
      this.formEstadoDocRef(),
    );
    this.mostrarAviso(res.ok ? 'ok' : 'error', res.mensaje);
    if (res.ok && res.data) {
      this.modalEstadoAbierto.set(false);
      this.documentoGenerado.set(res.data.movimiento);
    }
  }

  // ---- 6. Requerimientos (Programación) ----
  protected abrirModalRequerimiento(item?: ItemInventario): void {
    if (!this.verificarEdicion('crear requerimientos')) return;
    const target = item ?? this.itemSeleccionado();
    if (target && (target.subAreaId === 'material-medico' || target.subAreaId === 'medicamentos')) {
      this.formReqDestino.set(target.subAreaId);
      this.formReqNombre.set(target.nombre);
      this.formReqPresentacion.set(target.presentacion);
      this.formReqStockActual.set(target.stock);
      this.formReqConsumoMensual.set(Math.max(1, target.consumoMensual));
      this.formReqPrecio.set(target.precioUnitario);
    } else {
      this.formReqDestino.set('medicamentos');
      this.formReqNombre.set('');
      this.formReqPresentacion.set('Unidad');
      this.formReqStockActual.set(0);
      this.formReqConsumoMensual.set(50);
      this.formReqPrecio.set(10);
    }
    this.formReqMeses.set(3);
    this.formReqObs.set('');
    this.modalReqAbierto.set(true);
  }

  protected guardarRequerimiento(): void {
    const res = this.almacenService.crearRequerimiento({
      subAreaDestino: this.formReqDestino(),
      itemNombre: this.formReqNombre(),
      presentacion: this.formReqPresentacion(),
      stockActual: Number(this.formReqStockActual()),
      consumoMensual: Number(this.formReqConsumoMensual()),
      mesesCobertura: Number(this.formReqMeses()),
      precioUnitario: Number(this.formReqPrecio()),
      observaciones: this.formReqObs(),
    });
    this.mostrarAviso(res.ok ? 'ok' : 'error', res.mensaje);
    if (res.ok) {
      this.modalReqAbierto.set(false);
    }
  }

  protected cambiarEstadoReq(req: RequerimientoProgramacion, estado: EstadoRequerimiento): void {
    const res = this.almacenService.cambiarEstadoRequerimiento(req.id, estado);
    this.mostrarAviso(res.ok ? 'ok' : 'error', res.mensaje);
  }

  // ---- Exportación e Impresión ----
  protected imprimirMovimiento(mov: MovimientoAlmacen): void {
    this.almacenService.imprimirDocumentoMovimiento(mov);
  }

  protected imprimirRequerimiento(req: RequerimientoProgramacion): void {
    this.almacenService.imprimirRequerimiento(req);
  }

  protected imprimirKardexActual(): void {
    const item = this.kardexItem();
    if (!item) return;
    this.almacenService.imprimirKardex(item, this.kardexFilas(), this.kardexLoteFiltro());
  }

  protected exportarKardexActualCsv(): void {
    const item = this.kardexItem();
    if (!item) return;
    this.almacenService.exportarKardexCsv(item, this.kardexFilas(), this.kardexLoteFiltro());
    this.mostrarAviso('ok', `Kardex de ${item.codigo} exportado en CSV/Excel.`);
  }

  protected exportarInventarioCsv(): void {
    this.almacenService.exportarInventarioCsv(this.subAreaId());
    this.mostrarAviso('ok', `Inventario y lotes de ${this.config().titulo} exportados en CSV/Excel.`);
  }

  protected exportarMovimientosCsv(): void {
    this.almacenService.exportarMovimientosCsv(this.subAreaId());
    this.mostrarAviso('ok', `Reporte ICI / Movimientos de ${this.config().titulo} exportado en CSV/Excel.`);
  }

  protected exportarIciConsolidado(): void {
    this.almacenService.exportarMovimientosCsv('consolidado');
    this.mostrarAviso('ok', 'ICI general consolidado de todo Almacén exportado en CSV/Excel.');
  }

  protected cerrarDocumentoGenerado(): void {
    this.documentoGenerado.set(null);
  }

  protected cerrarModalNuevoItem(): void {
    this.modalNuevoItemAbierto.set(false);
  }

  protected cerrarModalEditarItem(): void {
    this.modalEditarItemAbierto.set(false);
    this.pasoConfirmacionEditar.set(false);
  }

  protected cerrarModalMovimiento(): void {
    this.modalMovimientoAbierto.set(false);
    this.pasoConfirmacionMover.set(false);
  }

  protected cerrarModalLote(): void {
    this.modalLoteAbierto.set(false);
  }

  protected cerrarModalEstado(): void {
    this.modalEstadoAbierto.set(false);
  }

  protected cerrarModalReq(): void {
    this.modalReqAbierto.set(false);
  }

  private obtenerOrigenDestinoPorDefecto(tipo: TipoMovimientoAlmacen): {
    origen: string;
    destino: string;
  } {
    const areaActual = `Almacén ${this.nombresSubAreas[this.subAreaId()]}`;
    const destinoSalida = this.config().destinosSugeridos[0] ?? 'Farmacia Central';

    switch (tipo) {
      case 'ingreso-compra':
        return { origen: 'Programación (OC)', destino: areaActual };
      case 'ingreso-pecosa':
        return { origen: 'CENARES (PECOSA)', destino: areaActual };
      case 'ingreso-transferencia':
        return { origen: 'Transferencia Hospital Regional', destino: areaActual };
      case 'ingreso-externo':
        return { origen: 'Proveedor Externo / Compra Directa', destino: areaActual };
      case 'ingreso-lote':
        return { origen: 'Proveedor / Procedencia', destino: areaActual };
      case 'devolucion-vencimiento':
        return { origen: 'Farmacia Central', destino: `${areaActual} (Cuarentena)` };
      case 'reingreso-sobrante':
        return { origen: 'Servicio de Medicina (Sobrante)', destino: areaActual };
      case 'salida-oncologia':
        return { origen: areaActual, destino: 'Unidad de Mezclas Oncológicas (UMO)' };
      case 'salida-operaciones':
        return { origen: areaActual, destino: 'Farmacia de Sala de Operaciones' };
      case 'salida-laboratorio':
        return { origen: areaActual, destino: 'Área Hematología' };
      case 'salida-dispensacion':
      default:
        return { origen: areaActual, destino: destinoSalida };
    }
  }

  private verificarEdicion(accion: string): boolean {
    if (this.puedeEditar()) return true;
    this.mostrarAviso(
      'error',
      `Acceso denegado (403): tu rol "${this.rolActivo().nombre}" no tiene permisos para ${accion} en ${this.config().titulo}.`,
    );
    return false;
  }

  private cerrarTodosLosModales(): void {
    this.modalNuevoItemAbierto.set(false);
    this.modalEditarItemAbierto.set(false);
    this.pasoConfirmacionEditar.set(false);
    this.modalMovimientoAbierto.set(false);
    this.pasoConfirmacionMover.set(false);
    this.modalLoteAbierto.set(false);
    this.modalEstadoAbierto.set(false);
    this.modalReqAbierto.set(false);
    this.documentoGenerado.set(null);
  }

  private mostrarAviso(tipo: 'ok' | 'error', mensaje: string): void {
    this.aviso.set({ tipo, mensaje });
  }
}
