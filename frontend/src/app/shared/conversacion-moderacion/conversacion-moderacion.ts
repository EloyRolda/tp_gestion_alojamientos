import { Component, effect, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MensajeService } from '../../core/services/mensaje.service';
import { ConversacionModeracion } from '../../core/models/mensaje.model';
import { extraerMensajeError } from '../../core/utils/http-error.util';
import { Avatar } from '../avatar/avatar';

/// Conversacion de una reserva en solo lectura, para que el administrador evalue
/// un conflicto (detalle de reserva y detalle de reporte). Abrirla queda
/// registrado en el backend y no marca nada como leido para las partes
@Component({
  selector: 'app-conversacion-moderacion',
  standalone: true,
  imports: [DatePipe, Avatar],
  template: `
    <section class="stack card">
      <h2>Conversación de la reserva</h2>
      <p class="moderacion__aviso" role="note">
        Estás viendo una conversación privada. Usala solo para resolver un conflicto: cada acceso queda registrado.
      </p>

      @if (cargando()) {
        <p class="text-muted">Cargando mensajes…</p>
      } @else if (error()) {
        <p class="text-danger">{{ error() }}</p>
      } @else if (conversacion(); as c) {
        <p class="text-muted moderacion__partes">
          <span class="moderacion__etiqueta moderacion__etiqueta--cliente">Cliente: {{ c.nombreCliente }}</span>
          <span class="moderacion__etiqueta moderacion__etiqueta--anfitrion">Anfitrión: {{ c.nombreAnfitrion }}</span>
        </p>
        @if (c.mensajes.length === 0) {
          <p class="text-muted">No intercambiaron mensajes en esta reserva.</p>
        } @else {
          <div class="moderacion__lista">
            @for (m of c.mensajes; track m.id) {
              <div class="mensaje" [class.mensaje--cliente]="m.propio" [class.mensaje--anfitrion]="!m.propio">
                <div class="mensaje__quien">
                  <app-avatar [fotoUrl]="m.fotoAutor" [nombre]="m.nombreAutor" [tamanio]="28" />
                  <span class="mensaje__autor">{{ m.nombreAutor }} · {{ m.propio ? 'cliente' : 'anfitrión' }}</span>
                </div>
                <div class="mensaje__globo">{{ m.texto }}</div>
                <span class="mensaje__hora">{{ m.fecha | date: 'dd/MM/yyyy HH:mm' }}</span>
              </div>
            }
          </div>
        }
      }
    </section>
  `,
  styles: `
    .moderacion__aviso {
      margin: 0;
      padding: var(--space-2) var(--space-3);
      border-radius: var(--radius-sm);
      background: var(--color-dorado-suave);
      color: var(--color-text);
      font-size: 0.9rem;
    }
    .moderacion__partes {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
      margin: 0;
    }
    .moderacion__etiqueta {
      padding: 2px 10px;
      border-radius: 999px;
      font-size: 0.85rem;
      border: 1px solid var(--color-border);
    }
    .moderacion__etiqueta--cliente {
      background: var(--color-bg-muted);
    }
    .moderacion__etiqueta--anfitrion {
      background: var(--color-azul-suave);
    }
    .moderacion__lista {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      max-height: 420px;
      overflow-y: auto;
      padding: 0.25rem;
    }
    .mensaje {
      display: flex;
      flex-direction: column;
      max-width: 85%;
    }
    .mensaje--cliente {
      align-self: flex-start;
      align-items: flex-start;
    }
    .mensaje--anfitrion {
      align-self: flex-end;
      align-items: flex-end;
    }
    .mensaje__quien {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      margin-bottom: 0.25rem;
    }
    .mensaje__autor,
    .mensaje__hora {
      font-size: 0.8rem;
      color: var(--color-text-muted);
    }
    .mensaje__globo {
      padding: 0.5rem 0.75rem;
      border-radius: 1rem;
      white-space: pre-wrap;
      border: 1px solid var(--color-border);
    }
    .mensaje--cliente .mensaje__globo {
      background: var(--color-bg-muted);
    }
    .mensaje--anfitrion .mensaje__globo {
      background: var(--color-azul-suave);
    }
  `,
})
export class ConversacionModeracionComponent {
  private readonly mensajeService = inject(MensajeService);

  readonly idReserva = input.required<number>();

  readonly conversacion = signal<ConversacionModeracion | null>(null);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);

  constructor() {
    effect(() => {
      const id = this.idReserva();
      this.cargando.set(true);
      this.error.set(null);
      this.mensajeService.conversacionModeracion(id).subscribe({
        next: (c) => {
          this.conversacion.set(c);
          this.cargando.set(false);
        },
        error: (err) => {
          this.error.set(extraerMensajeError(err));
          this.cargando.set(false);
        },
      });
    });
  }
}
