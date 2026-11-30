/// Modelo de datos para la conversación de una reserva (SCRUM-86/RF43).
import { EstadoReserva } from './reserva.model';

export interface Mensaje {
  id: number;
  idAutor: number;
  nombreAutor: string;
  texto: string;
  fecha: string;
  leido: boolean;
  propio: boolean;
  fotoAutor?: string | null;
}

export interface Conversacion {
  idReserva: number;
  tituloAlojamiento: string;
  nombreOtraParte: string;
  estadoReserva: EstadoReserva;
  puedeEscribir: boolean;
  mensajes: Mensaje[];
}

export interface ResumenConversacion {
  idReserva: number;
  tituloAlojamiento: string;
  nombreOtraParte: string;
  soyAnfitrion: boolean;
  ultimoTexto: string;
  fechaUltimo: string;
  sinLeer: number;
}
