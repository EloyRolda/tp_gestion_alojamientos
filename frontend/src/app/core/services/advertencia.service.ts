import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { Advertencia } from '../models/advertencia.model';

/// Advertencias de moderacion a un usuario (solo ADMIN, SCRUM-101)
@Injectable({ providedIn: 'root' })
export class AdvertenciaService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_BASE_URL}/Advertencia/usuario`;

  listar(idUsuario: number): Observable<Advertencia[]> {
    return this.http.get<Advertencia[]>(`${this.base}/${idUsuario}`);
  }

  enviar(idUsuario: number, motivo: string, detalle: string): Observable<Advertencia> {
    return this.http.post<Advertencia>(`${this.base}/${idUsuario}`, { motivo, detalle });
  }
}
