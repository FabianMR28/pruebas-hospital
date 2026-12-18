import { Component, HostListener, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-modal',
  template: `
    @if (abierto()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
      >
        <!-- Fondo oscuro sutil -->
        <div
          class="fixed inset-0 bg-slate-950/50 backdrop-blur-xs transition-opacity"
          (click)="cerrar.emit()"
        ></div>

        <!-- Contenedor del modal (blanco con detalle guinda) -->
        <div
          class="relative z-10 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          [class]="claseTamano()"
        >
          <div class="h-1.5 w-full bg-guinda-700"></div>
          <div class="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
            <div>
              <h2 class="text-lg font-semibold text-slate-900">{{ titulo() }}</h2>
              @if (subtitulo()) {
                <p class="mt-0.5 text-sm text-guinda-700 font-medium">{{ subtitulo() }}</p>
              }
            </div>
            <button
              type="button"
              (click)="cerrar.emit()"
              aria-label="Cerrar modal"
              class="rounded-lg p-1.5 text-slate-400 transition hover:bg-guinda-50 hover:text-guinda-700"
            >
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div class="px-6 py-5">
            <ng-content />
          </div>
        </div>
      </div>
    }
  `,
})
export class Modal {
  readonly abierto = input(false);
  readonly titulo = input('');
  readonly subtitulo = input('');
  readonly tamano = input<'sm' | 'md' | 'lg'>('md');
  readonly cerrar = output<void>();

  protected readonly claseTamano = computed(() => {
    switch (this.tamano()) {
      case 'sm':
        return 'max-w-md';
      case 'lg':
        return 'max-w-2xl';
      default:
        return 'max-w-lg';
    }
  });

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.abierto()) {
      this.cerrar.emit();
    }
  }
}
