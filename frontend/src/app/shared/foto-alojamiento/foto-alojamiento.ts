import { Component, effect, inject, input, signal } from '@angular/core';
import { AlojamientoService } from '../../core/services/alojamiento.service';
import { Kaza } from '../kaza/kaza';

/// Foto principal de un alojamiento a partir de su id: la usa el detalle de la
/// reserva (cliente y anfitrion) para la columna del resumen, junto al chat
/// Sin foto, o mientras carga, muestra a Kaza sobre un fondo suave
@Component({
  selector: 'app-foto-alojamiento',
  standalone: true,
  imports: [Kaza],
  template: `
    @if (url()) {
      <img [src]="url()" [alt]="'Foto de ' + titulo()" loading="lazy" />
    } @else {
      <div class="foto-alojamiento__vacia"><app-kaza variante="trazo" /></div>
    }
  `,
  styles: `
    :host {
      display: block;
      overflow: hidden;
      border-radius: var(--radius);
      aspect-ratio: 16 / 10;
      background: var(--color-bg-muted);
    }
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .foto-alojamiento__vacia {
      height: 100%;
      display: grid;
      place-items: center;
    }
    .foto-alojamiento__vacia app-kaza {
      width: 72px;
      opacity: 0.35;
    }
  `,
})
export class FotoAlojamiento {
  private readonly alojamientoService = inject(AlojamientoService);

  readonly idAlojamiento = input.required<number>();
  readonly titulo = input<string>('el alojamiento');

  protected readonly url = signal<string | null>(null);

  constructor() {
    effect(() => {
      const id = this.idAlojamiento();
      this.alojamientoService.obtener(id).subscribe({
        next: (a) => this.url.set(a.imagenPrincipal),
        error: () => this.url.set(null),
      });
    });
  }
}
