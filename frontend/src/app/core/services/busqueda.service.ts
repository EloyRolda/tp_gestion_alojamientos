import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FiltrosBusqueda } from '../models/busqueda.model';
import { API_BASE_URL } from '../config/api.config';

/// Servicio para llamar al endpoint publico que traduce una busqueda escrita
/// con palabras comunes a los filtros de la pantalla de busqueda
@Injectable({ providedIn: 'root' })
export class BusquedaService {
  private readonly http = inject(HttpClient);

  interpretar(texto: string): Observable<FiltrosBusqueda> {
    return this.http.post<FiltrosBusqueda>(`${API_BASE_URL}/Busqueda/interpretar`, { texto });
  }
}
