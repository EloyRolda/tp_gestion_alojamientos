import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { Conversacion, ConversacionModeracion, Mensaje, ResumenConversacion } from '../models/mensaje.model';

/// Servicio para la conversación de una reserva (SCRUM-86/RF43).
@Injectable({ providedIn: 'root' })
export class MensajeService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_BASE_URL}/Mensaje`;

  misConversaciones(): Observable<ResumenConversacion[]> {
    return this.http.get<ResumenConversacion[]>(`${this.base}/conversaciones`);
  }

  /// Solo administradores: lectura de la conversacion para moderar (queda registrado)
  conversacionModeracion(idReserva: number): Observable<ConversacionModeracion> {
    return this.http.get<ConversacionModeracion>(`${this.base}/reserva/${idReserva}/moderacion`);
  }

  conversacion(idReserva: number): Observable<Conversacion> {
    return this.http.get<Conversacion>(`${this.base}/reserva/${idReserva}`);
  }

  enviar(idReserva: number, texto: string): Observable<Mensaje> {
    return this.http.post<Mensaje>(`${this.base}/reserva/${idReserva}`, { texto });
  }

  marcarLeidos(idReserva: number): Observable<void> {
    return this.http.post<void>(`${this.base}/reserva/${idReserva}/leidos`, {});
  }
}
