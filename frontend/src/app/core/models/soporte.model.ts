/// Espejos de los DTOs de la linea directa con soporte (SCRUM-100)
import { TipoUsuario } from './usuario.model';

export type EstadoSoporte = 'ABIERTA' | 'RESUELTA';

export interface MensajeSoporte {
  id: number;
  idAutor: number;
  nombreAutor: string;
  fotoAutor: string | null;
  /// true si lo escribio el equipo de soporte (un administrador)
  deSoporte: boolean;
  texto: string;
  fecha: string;
  leido: boolean;
}

export interface ConversacionSoporte {
  id: number;
  idUsuario: number;
  nombreUsuario: string;
  fotoUsuario: string | null;
  tipoUsuario: TipoUsuario;
  estado: EstadoSoporte;
  mensajes: MensajeSoporte[];
}

export interface ResumenSoporte {
  id: number;
  idUsuario: number;
  nombreUsuario: string;
  fotoUsuario: string | null;
  tipoUsuario: TipoUsuario;
  estado: EstadoSoporte;
  ultimoTexto: string;
  fechaUltimo: string;
  sinLeer: number;
}
