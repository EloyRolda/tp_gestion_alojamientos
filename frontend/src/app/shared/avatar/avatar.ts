/// Componente standalone de avatar: muestra foto circular o iniciales sobre dorado
import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-avatar',
  standalone: true,
  template: `
    @if (fotoUrl()) {
      <img
        [src]="fotoUrl()"
        [alt]="'Foto de ' + nombre()"
        [style.width.px]="tamanio()"
        [style.height.px]="tamanio()"
        class="avatar__img"
      />
    } @else {
      <span
        class="avatar__iniciales"
        [style.width.px]="tamanio()"
        [style.height.px]="tamanio()"
        [style.font-size.px]="tamanio() * 0.4"
      >{{ iniciales() }}</span>
    }
  `,
  styles: [`
    .avatar__img {
      border-radius: 50%;
      object-fit: cover;
      display: block;
    }

    .avatar__iniciales {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      background: var(--color-dorado-suave);
      color: var(--color-ink);
      font-weight: 600;
      line-height: 1;
    }
  `],
})
export class Avatar {
  readonly fotoUrl = input<string | null | undefined>(null);
  readonly nombre = input.required<string>();
  readonly tamanio = input<number>(32);

  protected readonly iniciales = computed(() => {
    const partes = this.nombre().trim().split(/\s+/);
    const primera = partes[0]?.[0] ?? '';
    const ultima = partes.length > 1 ? partes[partes.length - 1][0] ?? '' : '';
    return (primera + ultima).toUpperCase();
  });
}
