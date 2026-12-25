import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MensajeService } from '../../../core/services/mensaje.service';
import { ResumenConversacion } from '../../../core/models/mensaje.model';
import { Esqueleto } from '../../../shared/esqueleto/esqueleto';
import { Vacio } from '../../../shared/vacio/vacio';
import { Avatar } from '../../../shared/avatar/avatar';
import { Kaza } from '../../../shared/kaza/kaza';
import { SoporteService } from '../../../core/services/soporte.service';
import { ConversacionSoporte } from '../../../core/models/soporte.model';

/// Bandeja de mensajes: una fila por conversación activa.
@Component({
  selector: 'app-bandeja',
  standalone: true,
  imports: [RouterLink, DatePipe, Esqueleto, Vacio, Avatar, Kaza],
  templateUrl: './bandeja.html',
  styleUrl: './bandeja.css',
})
export class Bandeja implements OnInit {
  private readonly mensajeService = inject(MensajeService);
  private readonly soporteService = inject(SoporteService);

  readonly cargando = signal(true);
  readonly errorCarga = signal<string | null>(null);
  readonly conversaciones = signal<ResumenConversacion[]>([]);
  /// Conversacion con soporte, si el usuario alguna vez escribio (SCRUM-100)
  readonly soporte = signal<ConversacionSoporte | null>(null);

  ngOnInit(): void {
    this.soporteService.mia().subscribe({
      next: (c) => this.soporte.set(c),
      error: () => this.soporte.set(null),
    });
    this.mensajeService.misConversaciones().subscribe({
      next: (res) => {
        this.conversaciones.set(res);
        this.cargando.set(false);
      },
      error: () => {
        this.errorCarga.set('No se pudieron cargar los mensajes.');
        this.cargando.set(false);
      },
    });
  }

  /// Mensajes de soporte que el usuario todavia no leyo
  sinLeerSoporte(c: ConversacionSoporte): number {
    return c.mensajes.filter((m) => m.deSoporte && !m.leido).length;
  }

  textoRecortado(texto: string): string {
    if (texto.length <= 80) {
      return texto;
    }
    return texto.slice(0, 80) + '…';
  }

  enlace(conversacion: ResumenConversacion): string[] {
    return conversacion.soyAnfitrion
      ? ['/anfitrion/reservas', String(conversacion.idReserva)]
      : ['/mis-reservas', String(conversacion.idReserva)];
  }
}
