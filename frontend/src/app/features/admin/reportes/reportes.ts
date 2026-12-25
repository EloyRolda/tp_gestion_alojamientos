/// Pantalla «Reportes» del administrador (RF44 / SCRUM-79): lista los reportes de
/// los usuarios (pendientes primero) y deja filtrar por estado. Cada caso se
/// resuelve desde su detalle (SCRUM-97), donde se ve el contexto antes de decidir
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AccionModeracion, ReporteAdmin } from '../../../core/models/reporte.model';
import { ReporteService } from '../../../core/services/reporte.service';
import { crearPaginado } from '../../../core/utils/paginado.util';
import { Esqueleto } from '../../../shared/esqueleto/esqueleto';
import { Paginador } from '../../../shared/paginador/paginador';
import { Vacio } from '../../../shared/vacio/vacio';

/// Valores del selector de estado; 'TODOS' no es un estado del backend, es "sin filtro".
type FiltroReportes = 'PENDIENTE' | 'RESUELTO' | 'TODOS';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [DatePipe, RouterLink, Esqueleto, Vacio, Paginador],
  templateUrl: './reportes.html',
  styleUrl: './reportes.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Reportes implements OnInit {
  private readonly reporteService = inject(ReporteService);

  /// Por defecto se entra a ver lo que falta resolver.
  protected readonly filtro = signal<FiltroReportes>('PENDIENTE');
  protected readonly reportes = signal<ReporteAdmin[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');

  protected readonly paginado = crearPaginado(this.reportes, () => this.filtro());

  ngOnInit(): void {
    this.cargar();
  }

  protected cambiarFiltro(valor: string): void {
    this.filtro.set(valor as FiltroReportes);
    this.cargar();
  }

  /// Etiqueta en español de la accion ya tomada (columna Estado de un resuelto).
  protected etiquetaAccion(accion: AccionModeracion | null): string {
    switch (accion) {
      case 'OCULTAR_ALOJAMIENTO':
        return 'Se ocultó el alojamiento';
      case 'DESACTIVAR_USUARIO':
        return 'Se desactivó la cuenta';
      case 'DESCARTAR':
        return 'Se descartó el reporte';
      default:
        return '';
    }
  }

  private cargar(): void {
    this.cargando.set(true);
    this.error.set('');

    this.reporteService.listarAdmin(this.filtro()).subscribe({
      next: (lista) => {
        this.reportes.set(lista);
        this.cargando.set(false);
      },
      error: (err) => {
        this.reportes.set([]);
        this.error.set(mensajeDeError(err, 'No pudimos cargar los reportes.'));
        this.cargando.set(false);
      },
    });
  }

}

/// Mensaje del backend si lo mando; si no, el texto generico de la pantalla.
function mensajeDeError(err: unknown, porDefecto: string): string {
  const mensaje = (err as { error?: { message?: string } })?.error?.message;
  return typeof mensaje === 'string' && mensaje.trim() ? mensaje : porDefecto;
}
