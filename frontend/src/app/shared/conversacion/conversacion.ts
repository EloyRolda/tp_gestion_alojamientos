import { Component, DestroyRef, ElementRef, OnInit, inject, input, signal, computed, ViewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { timer, switchMap, catchError, of } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MensajeService } from '../../core/services/mensaje.service';
import { Conversacion as ConversacionModel } from '../../core/models/mensaje.model';
import { extraerMensajeError } from '../../core/utils/http-error.util';
import { ErrorCampo } from '../error-campo/error-campo';
import { Avatar } from '../avatar/avatar';

/// Componente standalone que muestra la conversación de una reserva y permite
/// escribir mensajes mientras esté abierta. Se actualiza sola cada 5 segundos.
import { Kaza } from '../kaza/kaza';
@Component({
  selector: 'app-conversacion',
  standalone: true,
  imports: [DatePipe, FormsModule, ErrorCampo, Avatar, Kaza],
  templateUrl: './conversacion.html',
  styleUrl: './conversacion.css',
})
export class Conversacion implements OnInit {
  readonly idReserva = input.required<number>();

  private readonly mensajeService = inject(MensajeService);
  private readonly destroyRef = inject(DestroyRef);

  readonly conversacion = signal<ConversacionModel | null>(null);
  readonly mensajes = computed(() => this.conversacion()?.mensajes ?? []);
  readonly nombreOtraParte = computed(() => this.conversacion()?.nombreOtraParte ?? '');
  readonly puedeEscribir = computed(() => this.conversacion()?.puedeEscribir ?? false);

  readonly cargando = signal(true);
  readonly errorCarga = signal<string | null>(null);

  readonly texto = signal('');
  readonly enviando = signal(false);
  readonly errorEnvio = signal<string | null>(null);

  @ViewChild('lista') lista?: ElementRef<HTMLElement>;

  ngOnInit(): void {
    const id = this.idReserva();

    this.marcarLeidos(id).subscribe();

    timer(0, 5000)
      .pipe(
        switchMap(() =>
          this.mensajeService.conversacion(id).pipe(
            catchError((err) => {
              this.errorCarga.set(extraerMensajeError(err));
              return of(null);
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((conversacion) => {
        if (conversacion) {
          const eraPrimerCarga = !this.conversacion();
          // Si llegaron mensajes nuevos desde la ultima consulta, tambien se baja al final.
          const llegaronNuevos = conversacion.mensajes.length > this.mensajes().length;

          this.conversacion.set(conversacion);
          this.errorCarga.set(null);

          if (this.tieneMensajesSinLeerDeOtro(conversacion)) {
            this.marcarLeidos(id).subscribe();
          }

          if (eraPrimerCarga || llegaronNuevos) {
            this.scrollAlFinal();
          }
        }
        this.cargando.set(false);
      });
  }

  enviar(): void {
    const texto = this.texto().trim();
    if (!texto || this.enviando()) return;

    this.enviando.set(true);
    this.errorEnvio.set(null);

    this.mensajeService.enviar(this.idReserva(), texto).subscribe({
      next: () => {
        this.texto.set('');
        this.enviando.set(false);
        this.refrescar();
      },
      error: (err) => {
        this.enviando.set(false);
        this.errorEnvio.set(extraerMensajeError(err));
      },
    });
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.enviar();
    }
  }

  private refrescar(): void {
    this.mensajeService.conversacion(this.idReserva()).subscribe({
      next: (conversacion) => {
        this.conversacion.set(conversacion);
        this.scrollAlFinal();
      },
      error: (err) => {
        this.errorCarga.set(extraerMensajeError(err));
      },
    });
  }

  private marcarLeidos(idReserva: number) {
    return this.mensajeService.marcarLeidos(idReserva);
  }

  private tieneMensajesSinLeerDeOtro(conversacion: ConversacionModel): boolean {
    return conversacion.mensajes.some((m) => !m.propio && !m.leido);
  }

  private scrollAlFinal(): void {
    requestAnimationFrame(() => {
      const el = this.lista?.nativeElement;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    });
  }
}
