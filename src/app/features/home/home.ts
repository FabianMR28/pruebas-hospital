import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  template: `
    <main class="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <section class="max-w-xl w-full rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-xl">
        <h1 class="text-3xl font-bold tracking-tight text-white">Prototipos Angular</h1>
        <p class="mt-3 text-slate-300">
          Proyecto inicializado con componentes standalone, routing, Tailwind CSS y arquitectura en
          <code class="rounded bg-slate-800 px-1.5 py-0.5 text-sm text-sky-400">core</code>,
          <code class="rounded bg-slate-800 px-1.5 py-0.5 text-sm text-sky-400">shared</code> y
          <code class="rounded bg-slate-800 px-1.5 py-0.5 text-sm text-sky-400">features</code>.
        </p>
      </section>
    </main>
  `,
})
export class Home {}
