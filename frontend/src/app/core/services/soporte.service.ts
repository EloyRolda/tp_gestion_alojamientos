import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { ConversacionSoporte, MensajeSoporte, ResumenSoporte } from '../models/soporte.model';

/// Llamadas de la linea directa con soporte (SCRUM-100): la conversacion propia
/// del usuario y, para el admin, la bandeja y las respuestas
@Injectable({ providedIn: 'root' })
export class SoporteService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_BASE_URL}/Soporte`;

  /// La conversacion propia, o null si el usuario todavia no escribio (204)
  mia(): Observable<ConversacionSoporte | null> {
    return this.http
      .get<ConversacionSoporte>(`${this.base}/mia`, { observe: 'response' })
      .pipe(map((r) => (r.status === 204 ? null : r.body)));
  }

  escribir(texto: string): Observable<MensajeSoporte> {
    return this.http.post<MensajeSoporte>(`${this.base}/mia/mensajes`, { texto });
  }

  marcarLeidosMia(): Observable<void> {
    return this.http.post<void>(`${this.base}/mia/leidos`, {});
  }

  bandeja(): Observable<ResumenSoporte[]> {
    return this.http.get<ResumenSoporte[]>(this.base);
  }

  conversacion(id: number): Observable<ConversacionSoporte> {
    return this.http.get<ConversacionSoporte>(`${this.base}/${id}`);
  }

  responder(id: number, texto: string): Observable<MensajeSoporte> {
    return this.http.post<MensajeSoporte>(`${this.base}/${id}/mensajes`, { texto });
  }

  resolver(id: number): Observable<ConversacionSoporte> {
    return this.http.post<ConversacionSoporte>(`${this.base}/${id}/resolver`, {});
  }

  marcarLeidos(id: number): Observable<void> {
    return this.http.post<void>(`${this.base}/${id}/leidos`, {});
  }
}
