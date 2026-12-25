import { Component, DestroyRef, ElementRef, computed, inject, input, signal, viewChild, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, catchError, of, switchMap, timer } from 'rxjs';
import { SoporteService } from '../../core/services/soporte.service';
import { ConversacionSoporte } from '../../core/models/soporte.model';
import { AvisoService } from '../../core/services/aviso.service';
import { extraerMensajeError } from '../../core/utils/http-error.util';
import { Avatar } from '../avatar/avatar';
import { Kaza } from '../kaza/kaza';
import { ErrorCampo } from '../error-campo/error-campo';

/// Chat con soporte (SCRUM-100), el mismo para las dos puntas: en modo "usuario"
/// es la conversacion propia (/soporte); en modo "admin" es la conversacion de
/// un usuario vista por el equipo, con el boton para marcarla resuelta
/// Se actualiza cada 5 segundos mientras esta abierta, como los mensajes de reserva
@Component({
  selector: 'app-chat-soporte',
  standalone: true,
  imports: [DatePipe, FormsModule, Avatar, Kaza, ErrorCampo],
  templateUrl: './chat-soporte.html',
  styleUrl: './chat-soporte.css',
})
export class ChatSoporte implements OnInit {
  private readonly soporte = inject(SoporteService);
  private readonly aviso = inject(AvisoService);
  private readonly destroyRef = inject(DestroyRef);

  readonly modo = input<'usuario' | 'admin'>('usuario');
  /// Solo en modo admin: la conversacion a mostrar
  readonly idConversacion = input<number | null>(null);

  readonly conversacion = signal<ConversacionSoporte | null>(null);
  readonly cargando = signal(true);
  readonly errorCarga = signal<string | null>(null);
  readonly texto = signal('');
  readonly enviando = signal(false);
  readonly errorEnvio = signal<string | null>(null);
  readonly resolviendo = signal(false);

  readonly mensajes = computed(() => this.conversacion()?.mensajes ?? []);
  private readonly lista = viewChild<ElementRef<HTMLElement>>('lista');

  ngOnInit(): void {
    timer(0, 5000)
      .pipe(
        switchMap(() =>
          this.cargar().pipe(
            catchError((err) => {
              this.errorCarga.set(extraerMensajeError(err));
              return of(undefined);
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((c) => {
        if (c !== undefined) {
          const antes = this.mensajes().length;
          this.conversacion.set(c);
          this.errorCarga.set(null);
          if (c && this.hayNoLeidosDeLaOtraParte(c)) this.marcarLeidos();
          if (c && c.mensajes.length > antes) this.bajarAlFinal();
        }
        this.cargando.set(false);
      });
  }

  /// Mensaje propio: del usuario en modo usuario, del equipo en modo admin
  esPropio(deSoporte: boolean): boolean {
    return this.modo() === 'admin' ? deSoporte : !deSoporte;
  }

  enviar(): void {
    const texto = this.texto().trim();
    if (!texto || this.enviando()) return;
    this.enviando.set(true);
    this.errorEnvio.set(null);
    const id = this.idConversacion();
    const pedido = this.modo() === 'admin' && id != null ? this.soporte.responder(id, texto) : this.soporte.escribir(texto);
    pedido.subscribe({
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

  alTeclear(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.enviar();
    }
  }

  marcarResuelta(): void {
    const id = this.idConversacion();
    if (id == null) return;
    this.resolviendo.set(true);
    this.soporte.resolver(id).subscribe({
      next: (c) => {
        this.resolviendo.set(false);
        this.conversacion.set(c);
        this.aviso.mostrar('Conversación resuelta', ['Si la persona vuelve a escribir, se reabre sola.']);
      },
      error: (err) => {
        this.resolviendo.set(false);
        this.errorEnvio.set(extraerMensajeError(err));
      },
    });
  }

  private cargar(): Observable<ConversacionSoporte | null> {
    const id = this.idConversacion();
    return this.modo() === 'admin' && id != null ? this.soporte.conversacion(id) : this.soporte.mia();
  }

  private refrescar(): void {
    this.cargar().subscribe({
      next: (c) => {
        this.conversacion.set(c);
        this.bajarAlFinal();
      },
      error: (err) => this.errorCarga.set(extraerMensajeError(err)),
    });
  }

  private hayNoLeidosDeLaOtraParte(c: ConversacionSoporte): boolean {
    return c.mensajes.some((m) => !this.esPropio(m.deSoporte) && !m.leido);
  }

  private marcarLeidos(): void {
    const id = this.idConversacion();
    const pedido = this.modo() === 'admin' && id != null ? this.soporte.marcarLeidos(id) : this.soporte.marcarLeidosMia();
    pedido.subscribe({ error: () => undefined });
  }

  private bajarAlFinal(): void {
    requestAnimationFrame(() => {
      const el = this.lista()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }
}
