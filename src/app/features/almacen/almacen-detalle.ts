import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthRolesService } from '../../core/auth/auth-roles.service';
import { AlmacenSubAreaId, NOMBRES_SUBAREAS } from '../../core/auth/roles.model';
import {
  EstadoRequerimiento,
  EstadoStock,
  EstadoStockNivel,
  ItemInventario,
  MovimientoAlmacen,
  RequerimientoProgramacion,
  TipoProductoId,
  TIPOS_PRODUCTO,
  TipoMovimientoAlmacen,
} from './models/almacen.model';
import { AlmacenService } from './services/almacen.service';

type TabAlmacen = 'inventario' | 'movimientos' | 'kardex' | 'requerimientos' | 'flujo';
type FiltroEstado = 'todos' | EstadoStock;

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
  ];
  protected readonly rolActivo = this.authRoles.rolActivo;
  protected readonly puedeConsolidarIci = this.authRoles.puedeConsolidarIci;
  protected readonly presupuestoAnual = this.almacenService.presupuestoAnual;
  protected readonly montoComprometido = this.almacenService.montoComprometidoProgramacion;
  protected readonly presupuestoDisponible = this.almacenService.presupuestoDisponible;

  protected readonly tabActiva = signal<TabAlmacen>('inventario');
  protected readonly busqueda = signal('');
  protected readonly filtroEstado = signal<FiltroEstado>('todos');
  protected readonly filtroVencimiento = signal<'todos' | 'por-vencer' | 'vencido'>('todos');
  protected readonly verInactivos = signal(false);
  protected readonly tiposProducto = TIPOS_PRODUCTO;
  protected readonly filtroTipoProducto = signal<TipoProductoId | 'todos'>('todos');
  protected readonly expandidoId = signal<string | null>(null);
  protected readonly itemSeleccionadoId = signal<string | null>(null);
  protected readonly kardexDesde = signal('');
  protected readonly kardexHasta = signal('');
  protected readonly filtroKardexItemId = signal('');
  protected readonly filtroKardexLote = signal('');
  protected readonly filtroKardexTipo = signal('todos');
  protected readonly aviso = signal<{ tipo: 'ok' | 'error'; mensaje: string } | null>(null);

  // Modales
  protected readonly modalItemAbierto = signal(false);
  protected readonly itemEditandoId = signal<string | null>(null);
  protected readonly modalMovimientoAbierto = signal(false);
  protected readonly modalReqAbierto = signal(false);
  protected readonly documentoGenerado = signal<MovimientoAlmacen | null>(null);

  // Formulario Producto
  protected readonly formItemCodigo = signal('');
  protected readonly formItemNombre = signal('');
  protected readonly formItemPresentacion = signal('');
  protected readonly formItemLote = signal('');
  protected readonly formItemVencimiento = signal('2027-12-31');
  protected readonly formItemStock = signal(0);
  protected readonly formItemStockMinimo = signal(20);
  protected readonly formItemStockCritico = signal(10);
  protected readonly formItemDiasAlerta = signal(60);
  protected readonly formItemNoVence = signal(false);
  protected readonly formItemTipo = signal<TipoProductoId>('medicamento');
  protected readonly formItemConsumoMensual = signal(15);
  protected readonly formItemPrecio = signal(10);
  protected readonly formItemUbicacion = signal('');
  protected readonly formItemFuente = signal('');
  protected readonly formItemObservacion = signal('');

  // Formulario Movimiento
  protected readonly formMovItemId = signal('');
  protected readonly formMovTipo = signal<TipoMovimientoAlmacen>('ingreso-pecosa');
  protected readonly formMovCantidad = signal(10);
  protected readonly formMovLoteId = signal('');
  protected readonly formMovNuevoLote = signal(false);
  protected readonly formMovNuevoLoteCodigo = signal('');
  protected readonly formMovNuevoLoteVencimiento = signal('');
  protected readonly formMovAsunto = signal('');
  protected readonly formMovConfirmadoPor = signal('');
  protected readonly formMovConfirmacion = signal(false);
  protected readonly formMovOrigen = signal('');
  protected readonly formMovDestino = signal('');
  protected readonly formMovRef = signal('');
  protected readonly formMovObs = signal('');

  // Formulario Requerimiento (Programación)
  protected readonly formReqDestino = signal<'material-medico' | 'medicamentos'>('medicamentos');
  protected readonly formReqNombre = signal('');
  protected readonly formReqPresentacion = signal('Unidad');
  protected readonly formReqStockActual = signal(0);
  protected readonly formReqConsumoMensual = signal(50);
  protected readonly formReqMeses = signal(3);
  protected readonly formReqPrecio = signal(10);
  protected readonly formReqObs = signal('');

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
    this.almacenService.obtenerItemsPorSubArea(this.subAreaId(), this.verInactivos()),
  );

  protected readonly movimientosSubArea = computed(() =>
    this.almacenService.obtenerMovimientosPorSubArea(this.subAreaId()),
  );

  protected readonly requerimientos = this.almacenService.requerimientos;

  protected readonly itemsFiltrados = computed(() => {
    const term = this.busqueda().trim().toLowerCase();
    const filtro = this.filtroEstado();
    return this.itemsSubArea().filter((item) => {
      const estado = this.almacenService.evaluarEstadoStock(item);
      if (filtro !== 'todos' && estado !== filtro) return false;
      const alertas = this.almacenService.evaluarAlertasItem(item);
      if (this.filtroVencimiento() !== 'todos' && alertas.estadoVencimiento !== this.filtroVencimiento()) return false;
      if (this.filtroTipoProducto() !== 'todos' && item.tipoProducto !== this.filtroTipoProducto()) return false;
      if (!term) return true;
      return (
        item.nombre.toLowerCase().includes(term) ||
        item.codigo.toLowerCase().includes(term) ||
        item.lote.toLowerCase().includes(term) ||
        item.ubicacion.toLowerCase().includes(term) ||
        item.fuente.toLowerCase().includes(term)
      );
    });
  });

  protected readonly movimientosKardex = computed(() => {
    const itemId = this.filtroKardexItemId();
    const lote = this.filtroKardexLote().trim().toLowerCase();
    const tipo = this.filtroKardexTipo();
    const desde = this.kardexDesde();
    const hasta = this.kardexHasta();
    return this.movimientosSubArea().filter((m) => (!itemId || m.itemId === itemId) && (!lote || m.loteCodigo.toLowerCase().includes(lote)) && (tipo === 'todos' || m.tipo === tipo) && (!desde || m.fechaHora.slice(0, 10) >= desde) && (!hasta || m.fechaHora.slice(0, 10) <= hasta));
  });

  protected readonly saldoKardex = computed(() => {
    const movs = this.movimientosKardex();
    const inicial = movs.reduce((sum, m) => sum + (m.direccion === 'salida' ? m.cantidad : -m.cantidad), 0);
    return { inicial, entradas: movs.filter((m) => m.direccion === 'ingreso').reduce((s, m) => s + m.cantidad, 0), salidas: movs.filter((m) => m.direccion === 'salida').reduce((s, m) => s + m.cantidad, 0) };
  });

  protected readonly movimientosFiltrados = computed(() => {
    const term = this.busqueda().trim().toLowerCase();
    return this.movimientosSubArea().filter((mov) => {
      if (!term) return true;
      return (
        mov.codigoDocumento.toLowerCase().includes(term) ||
        mov.itemNombre.toLowerCase().includes(term) ||
        mov.tipoEtiqueta.toLowerCase().includes(term) ||
        mov.origen.toLowerCase().includes(term) ||
        mov.destino.toLowerCase().includes(term) ||
        mov.usuarioNombre.toLowerCase().includes(term)
      );
    });
  });

  protected readonly stockTotalUnidades = computed(() =>
    this.itemsSubArea().reduce((acc, i) => acc + i.stock, 0),
  );

  protected readonly totalEnAlerta = computed(
    () =>
      this.itemsSubArea().filter((i) => this.almacenService.evaluarEstadoStock(i) !== 'disponible')
        .length,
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

  protected readonly itemSeleccionadoMovimiento = computed(() => {
    const id = this.formMovItemId();
    return this.itemsSubArea().find((i) => i.id === id) ?? null;
  });

  protected readonly opcionMovimientoSeleccionada = computed(() => {
    const tipo = this.formMovTipo();
    return this.config().tiposMovimiento.find((t) => t.tipo === tipo) ?? this.config().tiposMovimiento[0];
  });

  constructor() {
    effect(() => {
      const subId = this.subAreaId();
      this.tabActiva.set(subId === 'programacion' ? 'requerimientos' : 'inventario');
      this.busqueda.set('');
      this.filtroEstado.set('todos');
      this.aviso.set(null);
      this.cerrarTodosLosModales();
    });
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', (event) => {
        if (event.key === 'F2') { event.preventDefault(); this.abrirModalNuevoItem(); }
        else if (event.key === 'F3') { event.preventDefault(); const item = this.itemSeleccionadoLista(); if (item) this.abrirModalEditarItem(item); }
        else if (event.key === 'F4') { event.preventDefault(); const item = this.itemSeleccionadoLista(); if (item) this.consultarItem(item); }
        else if (event.key === 'F5') { event.preventDefault(); const item = this.itemSeleccionadoLista(); if (item) this.cambiarActivo(item); }
        else if (event.key === 'Escape') { this.cerrarTodosLosModales(); }
      });
    }
  }

  protected itemSeleccionadoLista(): ItemInventario | null {
    return this.itemsSubArea().find((item) => item.id === this.itemSeleccionadoId()) ?? null;
  }

  protected consultarItem(item: ItemInventario): void {
    this.expandidoId.set(item.id);
    this.mostrarAviso('ok', `${item.codigo} · ${item.nombre} · ${item.stock} unidades · ${item.lotes.length} lote(s).`);
  }

  protected cambiarActivo(item: ItemInventario): void {
    if (!this.puedeEditar()) return;
    const activo = !item.activo;
    const asunto = window.prompt(`Motivo para ${activo ? 'activar' : 'inactivar'} ${item.nombre}:`);
    if (!asunto?.trim()) return;
    const confirmadoPor = window.prompt('Persona que confirma:');
    if (!confirmadoPor?.trim()) return;
    const res = this.almacenService.cambiarEstadoActivo(this.subAreaId(), item.id, activo, { asunto, confirmadoPor });
    this.mostrarAviso(res.ok ? 'ok' : 'error', res.mensaje);
  }

  protected salirInventario(): void {
    this.tabActiva.set('flujo');
  }

  protected cambiarTab(tab: TabAlmacen): void {
    this.tabActiva.set(tab);
  }

  protected setFiltroEstado(filtro: FiltroEstado): void {
    this.filtroEstado.set(filtro);
  }

  protected estadoStock(item: ItemInventario): EstadoStock {
    return this.almacenService.evaluarEstadoStock(item);
  }

  protected etiquetaEstado(estado: EstadoStock): string {
    return this.almacenService.etiquetaEstadoStock(estado);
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

  // ---- Gestión de Productos ----
  protected abrirModalNuevoItem(): void {
    if (!this.puedeEditar()) {
      this.mostrarAviso(
        'error',
        `Acceso denegado (403): tu rol "${this.rolActivo().nombre}" solo tiene permiso de lectura en ${this.config().titulo}.`,
      );
      return;
    }
    this.itemEditandoId.set(null);
    this.formItemCodigo.set('');
    this.formItemNombre.set('');
    this.formItemPresentacion.set('Unidad');
    this.formItemLote.set('');
    this.formItemVencimiento.set('2027-12-31');
    this.formItemStock.set(0);
    this.formItemStockMinimo.set(20);
    this.formItemStockCritico.set(10);
    this.formItemDiasAlerta.set(60);
    this.formItemNoVence.set(false);
    this.formItemTipo.set('medicamento');
    this.formItemConsumoMensual.set(15);
    this.formItemPrecio.set(0);
    this.formItemUbicacion.set('');
    this.formItemFuente.set(this.config().origenesSugeridos[0] ?? 'Registro manual');
    this.formItemObservacion.set('');
    this.modalItemAbierto.set(true);
  }

  protected abrirModalEditarItem(item: ItemInventario): void {
    if (!this.puedeEditar()) {
      this.mostrarAviso(
        'error',
        `Acceso denegado (403): no puedes modificar productos de ${this.config().titulo} con el rol "${this.rolActivo().nombre}".`,
      );
      return;
    }
    this.itemEditandoId.set(item.id);
    this.formItemCodigo.set(item.codigo);
    this.formItemNombre.set(item.nombre);
    this.formItemPresentacion.set(item.presentacion);
    this.formItemLote.set(item.lote);
    this.formItemVencimiento.set(item.vencimiento);
    this.formItemStock.set(item.stock);
    this.formItemStockMinimo.set(item.stockMinimo);
    this.formItemStockCritico.set(item.stockCritico);
    this.formItemDiasAlerta.set(item.diasAlertaVencimiento);
    this.formItemNoVence.set(item.noVence);
    this.formItemTipo.set(item.tipoProducto);
    this.formItemConsumoMensual.set(item.consumoMensual);
    this.formItemPrecio.set(item.precioUnitario);
    this.formItemUbicacion.set(item.ubicacion);
    this.formItemFuente.set(item.fuente);
    this.formItemObservacion.set(item.observacion ?? '');
    this.modalItemAbierto.set(true);
  }

  protected guardarItem(): void {
    const subId = this.subAreaId();
    const editId = this.itemEditandoId();
    const payload = {
      codigo: this.formItemCodigo(),
      nombre: this.formItemNombre(),
      tipoProducto: this.formItemTipo(),
      presentacion: this.formItemPresentacion(),
      lote: this.formItemLote(),
      vencimiento: this.formItemVencimiento(),
      stock: Number(this.formItemStock()),
      stockMinimo: Number(this.formItemStockMinimo()),
      stockCritico: Number(this.formItemStockCritico()),
      diasAlertaVencimiento: Number(this.formItemDiasAlerta()),
      noVence: this.formItemNoVence(),
      consumoMensual: Number(this.formItemConsumoMensual()),
      precioUnitario: Number(this.formItemPrecio()),
      ubicacion: this.formItemUbicacion(),
      fuente: this.formItemFuente(),
      observacion: this.formItemObservacion().trim() || undefined,
      activo: true,
    };

    const res = editId
      ? this.almacenService.editarItem(subId, editId, payload, { asunto: this.formMovAsunto(), confirmadoPor: this.formMovConfirmadoPor() })
      : this.almacenService.agregarItem(subId, payload, { asunto: this.formMovAsunto(), confirmadoPor: this.formMovConfirmadoPor() });

    this.mostrarAviso(res.ok ? 'ok' : 'error', res.mensaje);
    if (res.ok) {
      this.modalItemAbierto.set(false);
    }
  }

  // ---- Gestión de Movimientos ----
  protected abrirModalMovimiento(item?: ItemInventario): void {
    if (!this.puedeEditar()) {
      this.mostrarAviso(
        'error',
        `Acceso denegado (403): tu rol "${this.rolActivo().nombre}" no puede registrar ingresos ni salidas en ${this.config().titulo}.`,
      );
      return;
    }
    const items = this.itemsSubArea();
    const primerItem = item ?? items[0];
    const primerTipo = this.config().tiposMovimiento[0];
    this.formMovItemId.set(primerItem?.id ?? '');
    this.formMovTipo.set(primerTipo.tipo);
    this.formMovCantidad.set(10);
    this.formMovOrigen.set(this.config().origenesSugeridos[0] ?? '');
    this.formMovDestino.set(this.config().destinosSugeridos[0] ?? '');
    this.formMovRef.set('');
    this.formMovObs.set('');
    this.formMovLoteId.set(item ? this.almacenService.obtenerLoteSugeridoFefo(item)?.id ?? '' : '');
    this.formMovNuevoLote.set(false);
    this.formMovAsunto.set('');
    this.formMovConfirmadoPor.set('');
    this.formMovConfirmacion.set(false);
    this.modalMovimientoAbierto.set(true);
  }

  protected guardarMovimiento(): void {
    const res = this.almacenService.registrarMovimiento({
      subAreaId: this.subAreaId(),
      itemId: this.formMovItemId(),
      tipo: this.formMovTipo(),
      cantidad: Number(this.formMovCantidad()),
      loteId: this.formMovLoteId(),
      crearNuevoLote: this.formMovNuevoLote(),
      nuevoLoteCodigo: this.formMovNuevoLoteCodigo(),
      nuevoLoteVencimiento: this.formMovNuevoLoteVencimiento(),
      origen: this.formMovOrigen(),
      destino: this.formMovDestino(),
      documentoReferencia: this.formMovRef(),
      observaciones: this.formMovObs(),
      asunto: this.formMovAsunto(),
      confirmadoPor: this.formMovConfirmadoPor(),
    });

    this.mostrarAviso(res.ok ? 'ok' : 'error', res.mensaje);
    if (res.ok) {
      this.modalMovimientoAbierto.set(false);
      if (res.data) {
        this.documentoGenerado.set(res.data);
      }
    }
  }

  protected seleccionarItemMovimiento(id: string): void {
    this.formMovItemId.set(id);
    const item = this.itemsSubArea().find((i) => i.id === id);
    this.formMovLoteId.set(item ? this.almacenService.obtenerLoteSugeridoFefo(item)?.id ?? '' : '');
  }

  protected exportarKardex(): void {
    const item = this.itemsSubArea().find((i) => i.id === this.filtroKardexItemId());
    if (item) this.almacenService.exportarKardexCsv({ item, fechaDesde: this.kardexDesde(), fechaHasta: this.kardexHasta(), resumen: this.almacenService.calcularKardex({ subAreaId: item.subAreaId, itemId: item.id, fechaDesde: this.kardexDesde(), fechaHasta: this.kardexHasta(), loteCodigo: this.filtroKardexLote() || 'todos' }) });
  }

  // ---- Gestión de Requerimientos (Programación) ----
  protected abrirModalRequerimiento(item?: ItemInventario): void {
    if (!this.puedeEditar()) {
      this.mostrarAviso(
        'error',
        `Acceso denegado (403): solo Programación o el Jefe de Almacén pueden crear requerimientos.`,
      );
      return;
    }
    if (item && (item.subAreaId === 'material-medico' || item.subAreaId === 'medicamentos')) {
      this.formReqDestino.set(item.subAreaId);
      this.formReqNombre.set(item.nombre);
      this.formReqPresentacion.set(item.presentacion);
      this.formReqStockActual.set(item.stock);
      this.formReqConsumoMensual.set(Math.max(1, item.consumoMensual));
      this.formReqPrecio.set(item.precioUnitario);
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

  protected exportarInventarioCsv(): void {
    this.almacenService.exportarInventarioCsv(this.subAreaId());
    this.mostrarAviso('ok', `Inventario de ${this.config().titulo} exportado en formato CSV/Excel.`);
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

  protected cerrarModalItem(): void {
    this.modalItemAbierto.set(false);
  }

  protected cerrarModalMovimiento(): void {
    this.modalMovimientoAbierto.set(false);
  }

  protected cerrarModalReq(): void {
    this.modalReqAbierto.set(false);
  }

  private cerrarTodosLosModales(): void {
    this.modalItemAbierto.set(false);
    this.modalMovimientoAbierto.set(false);
    this.modalReqAbierto.set(false);
    this.documentoGenerado.set(null);
  }

  private mostrarAviso(tipo: 'ok' | 'error', mensaje: string): void {
    this.aviso.set({ tipo, mensaje });
  }
}
