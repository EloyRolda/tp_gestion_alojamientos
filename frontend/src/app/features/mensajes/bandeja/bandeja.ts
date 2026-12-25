import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MensajeService } from '../../../core/services/mensaje.service';
import { ResumenConversacion } from '../../../core/models/mensaje.model';
import { Esqueleto } from '../../../shared/esqueleto/esqueleto';
import { Vacio } from '../../../shared/vacio/vacio';

/// Bandeja de mensajes: una fila por conversación activa.
import { Avatar } from '../../../shared/avatar/avatar';
@Component({
  selector: 'app-bandeja',
  standalone: true,
  imports: [RouterLink, DatePipe, Esqueleto, Vacio, Avatar],
  templateUrl: './bandeja.html',
  styleUrl: './bandeja.css',
})
export class Bandeja implements OnInit {
  private readonly mensajeService = inject(MensajeService);

  readonly cargando = signal(true);
  readonly errorCarga = signal<string | null>(null);
  readonly conversaciones = signal<ResumenConversacion[]>([]);

  ngOnInit(): void {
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
