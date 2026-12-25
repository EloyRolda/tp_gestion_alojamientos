import { Component, effect, inject, input, output, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Usuario } from '../../../core/models/usuario.model';
import { ReporteAdmin } from '../../../core/models/reporte.model';
import { Advertencia } from '../../../core/models/advertencia.model';
import { UsuarioService } from '../../../core/services/usuario.service';
import { ReporteService } from '../../../core/services/reporte.service';
import { AdvertenciaService } from '../../../core/services/advertencia.service';
import { MotivoSuspensionService } from '../../../core/services/motivo-suspension.service';
import { BajaUsuarioService } from '../../../core/services/baja-usuario.service';
import { AvisoService } from '../../../core/services/aviso.service';
import { extraerMensajeError } from '../../../core/utils/http-error.util';

/// Seccion de moderacion de la ficha del usuario (SCRUM-101): estado de la cuenta,
/// advertencias, reportes hechos y recibidos y, con todo eso a la vista, las
/// acciones (advertir, suspender o reactivar). Antes se suspendia desde la lista
@Component({
  selector: 'app-moderacion-usuario',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './moderacion-usuario.html',
  styleUrl: './moderacion-usuario.css',
})
export class ModeracionUsuario {
  private readonly usuarioService = inject(UsuarioService);
  private readonly reporteService = inject(ReporteService);
  private readonly advertenciaService = inject(AdvertenciaService);
  private readonly motivoSuspension = inject(MotivoSuspensionService);
  private readonly baja = inject(BajaUsuarioService);
  private readonly aviso = inject(AvisoService);

  readonly usuario = input.required<Usuario>();
  /// Se emite despues de suspender o reactivar, para que la ficha recargue al usuario
  readonly cambio = output<void>();

  protected readonly advertencias = signal<Advertencia[]>([]);
  protected readonly hechos = signal<ReporteAdmin[]>([]);
  protected readonly recibidos = signal<ReporteAdmin[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly procesando = signal(false);

  constructor() {
    effect(() => this.cargar(this.usuario().id));
  }

  protected async advertir(): Promise<void> {
    const u = this.usuario();
    const motivo = await this.motivoSuspension.pedir({
      titulo: 'Enviar advertencia',
      texto: `${u.nombre} ${u.apellido} va a recibir un aviso y un correo con el motivo. La cuenta sigue activa.`,
      categoria: u.tipo === 'ANFITRION' ? 'ANFITRION' : 'CLIENTE',
    });
    if (!motivo) return;
    this.procesando.set(true);
    this.error.set(null);
    this.advertenciaService.enviar(u.id, motivo.motivo, motivo.detalle).subscribe({
      next: () => {
        this.procesando.set(false);
        this.aviso.mostrar('Advertencia enviada', [`${u.nombre} recibió el aviso en la app y por correo.`]);
        this.cargar(u.id);
      },
      error: (err) => {
        this.procesando.set(false);
        this.error.set(extraerMensajeError(err));
      },
    });
  }

  /// Suspender es en cascada (BajaUsuarioService): se pausan los alojamientos
  /// del anfitrion y se cancelan las reservas sin pago
  protected async suspender(): Promise<void> {
    const u = this.usuario();
    const plan = await this.baja.confirmarBaja(u);
    if (!plan) return;
    const motivo = await this.motivoSuspension.pedir({
      titulo: 'Motivo de la suspensión',
      texto: `Elegí el motivo por el cual vas a suspender a ${u.nombre} ${u.apellido}.`,
      categoria: u.tipo === 'ANFITRION' ? 'ANFITRION' : 'CLIENTE',
    });
    if (!motivo) return;
    this.procesando.set(true);
    this.error.set(null);
    this.usuarioService
      .actualizarComoAdmin({ id: u.id, activo: false, motivoSuspension: motivo.motivo, detalleSuspension: motivo.detalle })
      .subscribe({
        next: async () => {
          await this.baja.aplicarCascada(u, plan);
          this.procesando.set(false);
          this.cambio.emit();
        },
        error: (err) => {
          this.procesando.set(false);
          this.error.set(extraerMensajeError(err));
        },
      });
  }

  protected reactivar(): void {
    const u = this.usuario();
    this.procesando.set(true);
    this.error.set(null);
    this.usuarioService.actualizarComoAdmin({ id: u.id, activo: true }).subscribe({
      next: async () => {
        await this.baja.avisarReactivacion(u);
        this.procesando.set(false);
        this.cambio.emit();
      },
      error: (err) => {
        this.procesando.set(false);
        this.error.set(extraerMensajeError(err));
      },
    });
  }

  protected etiquetaAccion(r: ReporteAdmin): string {
    if (r.estado === 'PENDIENTE') return 'Pendiente';
    switch (r.accionTomada) {
      case 'OCULTAR_ALOJAMIENTO':
        return 'Se ocultó el alojamiento';
      case 'DESACTIVAR_USUARIO':
        return 'Se desactivó la cuenta';
      default:
        return 'Descartado';
    }
  }

  private cargar(id: number): void {
    this.cargando.set(true);
    forkJoin({
      advertencias: this.advertenciaService.listar(id),
      reportes: this.reporteService.deUsuario(id),
    }).subscribe({
      next: ({ advertencias, reportes }) => {
        this.advertencias.set(advertencias);
        this.hechos.set(reportes.hechos);
        this.recibidos.set(reportes.recibidos);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(extraerMensajeError(err));
        this.cargando.set(false);
      },
    });
  }
}
