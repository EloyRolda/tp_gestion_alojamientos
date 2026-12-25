/// Detalle de un reporte para moderar con contexto (SCRUM-97): quien reporta, sobre
/// que o quien, el motivo, el alojamiento reportado o las reservas que comparten
/// las partes (con su conversacion) y, al final, las acciones. Antes las acciones
/// estaban en la lista y se podia sancionar sin ver el caso
import { DatePipe, DecimalPipe, LowerCasePipe } from '@angular/common';
import { Component, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AccionModeracion, CategoriaReporte, ReporteDetalle } from '../../../core/models/reporte.model';
import { AvisoService } from '../../../core/services/aviso.service';
import { ConfirmacionService } from '../../../core/services/confirmacion.service';
import { ReporteService } from '../../../core/services/reporte.service';
import { MotivoSuspensionService } from '../../../core/services/motivo-suspension.service';
import { UsuarioService } from '../../../core/services/usuario.service';
import { AlojamientoService } from '../../../core/services/alojamiento.service';
import { extraerMensajeError } from '../../../core/utils/http-error.util';
import { Esqueleto } from '../../../shared/esqueleto/esqueleto';
import { Estado } from '../../../shared/estado/estado';
import { ConversacionModeracionComponent } from '../../../shared/conversacion-moderacion/conversacion-moderacion';

@Component({
  selector: 'app-detalle-reporte',
  standalone: true,
  imports: [DatePipe, DecimalPipe, LowerCasePipe, RouterLink, Esqueleto, Estado, ConversacionModeracionComponent],
  templateUrl: './detalle-reporte.html',
  styleUrl: './detalle-reporte.css',
})
export class DetalleReporte {
  private readonly reporteService = inject(ReporteService);
  private readonly avisos = inject(AvisoService);
  private readonly confirmacion = inject(ConfirmacionService);
  private readonly motivoSuspension = inject(MotivoSuspensionService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly alojamientoService = inject(AlojamientoService);

  readonly id = input.required<string>();

  protected readonly detalle = signal<ReporteDetalle | null>(null);
  protected readonly cargando = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly errorAccion = signal<string | null>(null);
  protected readonly resolviendo = signal(false);
  /// Reserva cuya conversacion esta abierta (se carga solo al pedirla: queda registrado)
  protected readonly conversacionAbierta = signal<number | null>(null);

  constructor() {
    effect(() => this.cargar(Number(this.id())));
  }

  protected alternarConversacion(idReserva: number): void {
    this.conversacionAbierta.update((actual) => (actual === idReserva ? null : idReserva));
  }

  protected async resolver(accion: AccionModeracion): Promise<void> {
    const d = this.detalle();
    if (!d) return;
    const reporte = d.reporte;

    const confirmado = await this.confirmacion.pedir({
      titulo: this.tituloAccion(accion),
      mensaje: [this.detalleConfirmacion(accion, reporte.nombreObjetivo)],
      aceptar: this.tituloAccion(accion),
      peligro: accion !== 'DESCARTAR',
    });
    if (!confirmado) return;

    let motivo: { motivo: string; detalle?: string } | null = null;
    if (accion !== 'DESCARTAR') {
      let categoria: CategoriaReporte = 'ALOJAMIENTO';
      if (accion === 'DESACTIVAR_USUARIO') {
        try {
          const u = await firstValueFrom(this.usuarioService.mostrar(reporte.idObjetivo));
          categoria = u.tipo === 'ANFITRION' ? 'ANFITRION' : 'CLIENTE';
        } catch {
          this.errorAccion.set('No pudimos determinar el tipo de la cuenta reportada.');
          return;
        }
      }
      motivo = await this.motivoSuspension.pedir({
        titulo: this.tituloAccion(accion),
        texto: `Elegí el motivo por el que se va a ${accion === 'OCULTAR_ALOJAMIENTO' ? 'ocultar el alojamiento' : 'desactivar la cuenta'}.`,
        categoria,
        motivoInicial: reporte.motivo,
      });
      if (!motivo) return;
    }

    this.resolviendo.set(true);
    this.errorAccion.set(null);
    this.reporteService.resolver(reporte.id, accion, motivo?.motivo, motivo?.detalle).subscribe({
      next: () => {
        this.resolviendo.set(false);
        this.avisos.mostrar('Reporte resuelto', [this.mensajeExito(accion)]);
        this.cargar(reporte.id);
      },
      error: (err) => {
        this.resolviendo.set(false);
        this.errorAccion.set(extraerMensajeError(err));
      },
    });
  }

  /// Vuelve a publicar un alojamiento ocultado por moderacion
  protected async republicar(): Promise<void> {
    const d = this.detalle();
    if (!d) return;
    const confirmado = await this.confirmacion.pedir({
      titulo: 'Volver a publicar',
      mensaje: [`¿Querés volver a publicar «${d.reporte.nombreObjetivo}»?`],
      aceptar: 'Volver a publicar',
    });
    if (!confirmado) return;
    this.resolviendo.set(true);
    this.errorAccion.set(null);
    this.alojamientoService.republicar(d.reporte.idObjetivo).subscribe({
      next: () => {
        this.resolviendo.set(false);
        this.avisos.mostrar('Publicación visible', ['La publicación volvió a estar visible.']);
        this.cargar(d.reporte.id);
      },
      error: (err) => {
        this.resolviendo.set(false);
        this.errorAccion.set(extraerMensajeError(err));
      },
    });
  }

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

  private cargar(id: number): void {
    this.cargando.set(true);
    this.error.set(null);
    this.reporteService.detalle(id).subscribe({
      next: (d) => {
        this.detalle.set(d);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(extraerMensajeError(err));
        this.cargando.set(false);
      },
    });
  }

  private tituloAccion(accion: AccionModeracion): string {
    switch (accion) {
      case 'OCULTAR_ALOJAMIENTO':
        return 'Ocultar alojamiento';
      case 'DESACTIVAR_USUARIO':
        return 'Desactivar usuario';
      default:
        return 'Descartar reporte';
    }
  }

  private detalleConfirmacion(accion: AccionModeracion, nombre: string): string {
    switch (accion) {
      case 'OCULTAR_ALOJAMIENTO':
        return `«${nombre}» va a dejar de aparecer en la búsqueda y los demás reportes pendientes sobre este alojamiento se van a cerrar con la misma acción.`;
      case 'DESACTIVAR_USUARIO':
        return `La cuenta de ${nombre} no va a poder ingresar y los demás reportes pendientes sobre esta persona se van a cerrar con la misma acción.`;
      default:
        return 'El reporte va a quedar resuelto como descartado y el alojamiento o la persona no se modifican.';
    }
  }

  private mensajeExito(accion: AccionModeracion): string {
    switch (accion) {
      case 'OCULTAR_ALOJAMIENTO':
        return 'El alojamiento quedó oculto y el reporte, resuelto.';
      case 'DESACTIVAR_USUARIO':
        return 'La cuenta quedó desactivada y el reporte, resuelto.';
      default:
        return 'El reporte quedó descartado.';
    }
  }
}
