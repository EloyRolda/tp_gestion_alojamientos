import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SoporteService } from '../../../core/services/soporte.service';
import { ResumenSoporte } from '../../../core/models/soporte.model';
import { extraerMensajeError } from '../../../core/utils/http-error.util';
import { Avatar } from '../../../shared/avatar/avatar';
import { Esqueleto } from '../../../shared/esqueleto/esqueleto';
import { Vacio } from '../../../shared/vacio/vacio';

/// Bandeja de soporte del admin (SCRUM-100): una fila por usuario, las abiertas
/// primero y, dentro de ellas, las que tienen mensajes sin leer
@Component({
  selector: 'app-soporte-bandeja',
  standalone: true,
  imports: [DatePipe, RouterLink, Avatar, Esqueleto, Vacio],
  template: `
    <section class="stack">
      <div class="page-header">
        <div>
          <h1>Soporte</h1>
          <p class="text-muted">Consultas directas de clientes y anfitriones.</p>
        </div>
      </div>

      @if (cargando()) {
        <app-esqueleto />
      } @else if (error()) {
        <p class="text-danger">{{ error() }}</p>
      } @else if (conversaciones().length === 0) {
        <app-vacio titulo="No hay consultas" texto="Cuando alguien escriba a soporte, la conversación aparece acá." />
      } @else {
        <div class="soporte-lista">
          @for (c of conversaciones(); track c.id) {
            <a class="soporte-fila" [class.soporte-fila--resuelta]="c.estado === 'RESUELTA'" [routerLink]="['/admin/soporte', c.id]">
              <app-avatar [fotoUrl]="c.fotoUsuario" [nombre]="c.nombreUsuario" [tamanio]="44" />
              <div class="soporte-fila__cuerpo">
                <div class="soporte-fila__arriba">
                  <strong>{{ c.nombreUsuario }}</strong>
                  <span class="text-muted">{{ c.tipoUsuario === 'ANFITRION' ? 'Anfitrión' : 'Cliente' }}</span>
                  <span class="chip" [class.chip--pendiente]="c.estado === 'ABIERTA'">{{ c.estado === 'ABIERTA' ? 'Abierta' : 'Resuelta' }}</span>
                </div>
                <span class="soporte-fila__texto">{{ c.ultimoTexto }}</span>
              </div>
              <div class="soporte-fila__lado">
                <span class="text-muted">{{ c.fechaUltimo | date: 'dd/MM HH:mm' }}</span>
                @if (c.sinLeer > 0) {
                  <span class="soporte-fila__sin-leer" [attr.aria-label]="c.sinLeer + ' sin leer'">{{ c.sinLeer }}</span>
                }
              </div>
            </a>
          }
        </div>
      }
    </section>
  `,
  styles: `
    .soporte-lista {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .soporte-fila {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-3);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-sm);
      background: var(--color-surface);
      color: var(--color-text);
      text-decoration: none;
    }
    .soporte-fila:hover {
      border-color: var(--color-tomate-fuerte);
      box-shadow: var(--sombra);
    }
    .soporte-fila--resuelta {
      opacity: 0.75;
    }
    .soporte-fila app-avatar {
      flex-shrink: 0;
    }
    .soporte-fila__cuerpo {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .soporte-fila__arriba {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
    }
    .soporte-fila__texto {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--color-text-muted);
    }
    .soporte-fila__lado {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 0.35rem;
      font-size: 0.85rem;
    }
    .soporte-fila__sin-leer {
      min-width: 24px;
      height: 24px;
      padding: 0 6px;
      border-radius: 999px;
      display: grid;
      place-items: center;
      background: var(--color-tomate-fuerte);
      color: var(--color-surface);
      font-weight: 700;
    }
  `,
})
export class SoporteBandeja implements OnInit {
  private readonly soporte = inject(SoporteService);

  protected readonly conversaciones = signal<ResumenSoporte[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.soporte.bandeja().subscribe({
      next: (lista) => {
        this.conversaciones.set(lista);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(extraerMensajeError(err));
        this.cargando.set(false);
      },
    });
  }
}
