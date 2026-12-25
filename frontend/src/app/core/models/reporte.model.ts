/// Espejos de los enums y DTOs de reportes del backend (RF44). El "codigo" de un
/// motivo es el nombre del enum, y "aplicaA" dice para que objetivo sirve cada uno.
import { EstadoReserva } from './reserva.model';

/// Espejo de TIPOREPORTE.
export type TipoReporte = 'ALOJAMIENTO' | 'USUARIO';

/// Espejo de ESTADOREPORTE.
export type EstadoReporte = 'PENDIENTE' | 'RESUELTO';

/// Espejo de ACCIONMODERACION (la usa la pantalla de moderacion, SCRUM-79).
export type AccionModeracion = 'DESCARTAR' | 'OCULTAR_ALOJAMIENTO' | 'DESACTIVAR_USUARIO';

/// A que tipo de objetivo aplica un motivo.
export type CategoriaReporte = 'CLIENTE' | 'ANFITRION' | 'ALOJAMIENTO';

/// Espejo de MotivoReporteDTO.
export interface MotivoReporte {
  codigo: string;
  etiqueta: string;
  aplicaA: CategoriaReporte[];
}

/// Espejo de ReporteRegistroDTO.
export interface ReporteRegistro {
  tipo: TipoReporte;
  idObjetivo: number;
  /// Nombre del enum MOTIVOREPORTE (ej: 'TRATO_OFENSIVO').
  motivo: string;
  /// Obligatorio cuando el motivo es 'OTRO' (lo valida el backend).
  detalle?: string | null;
}

/// Espejo de ReporteResponseDTO.
export interface Reporte {
  idReporte: number;
  tipo: TipoReporte;
  idObjetivo: number;
  motivo: string;
  etiquetaMotivo: string | null;
  detalle: string | null;
  estado: EstadoReporte;
  fechaCreacion: string;
}

/// Espejo de ReporteAdminDTO: una fila del listado de moderacion (SCRUM-79), con
/// los nombres del autor y del objetivo ya resueltos por el backend.
export interface ReporteAdmin {
  id: number;
  tipo: TipoReporte;
  idObjetivo: number;
  /// Titulo del alojamiento o "Nombre Apellido" de la persona reportada.
  nombreObjetivo: string;
  idAutor: number;
  nombreAutor: string;
  motivo: string;
  etiquetaMotivo: string | null;
  detalle: string | null;
  estado: EstadoReporte;
  /// Null mientras el reporte esta pendiente.
  accionTomada: AccionModeracion | null;
  fechaCreacion: string;
  /// Null mientras el reporte esta pendiente.
  fechaResolucion: string | null;
}

/// Reserva que une a quien reporta con el reportado (detalle del reporte)
export interface ReservaCompartida {
  idReserva: number;
  tituloAlojamiento: string;
  nombreCliente: string;
  nombreAnfitrion: string;
  fechaInicio: string;
  fechaFin: string;
  estado: EstadoReserva;
}

/// Resumen del alojamiento reportado
export interface AlojamientoReportado {
  idAlojamiento: number;
  titulo: string;
  idAnfitrion: number;
  nombreAnfitrion: string;
  activo: boolean;
  precioNoche: number;
}

/// Espejo de ReporteDetalleDTO: el reporte con su contexto para moderar
export interface ReporteDetalle {
  reporte: ReporteAdmin;
  alojamiento: AlojamientoReportado | null;
  reservas: ReservaCompartida[];
}

/// Espejo de ReportesUsuarioDTO: lo que hizo y lo que recibio una persona (SCRUM-101)
export interface ReportesUsuario {
  hechos: ReporteAdmin[];
  recibidos: ReporteAdmin[];
}
