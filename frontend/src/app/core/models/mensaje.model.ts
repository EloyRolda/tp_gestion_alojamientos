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
  fotoOtraParte?: string | null;
}

export interface ResumenConversacion {
  idReserva: number;
  tituloAlojamiento: string;
  nombreOtraParte: string;
  soyAnfitrion: boolean;
  ultimoTexto: string;
  fechaUltimo: string;
  sinLeer: number;
  fotoOtraParte?: string | null;
  imagenAlojamiento?: string | null;
}

/// Conversacion vista por la moderacion: "propio" marca los mensajes del cliente
export interface ConversacionModeracion {
  idReserva: number;
  tituloAlojamiento: string;
  estadoReserva: EstadoReserva;
  idCliente: number;
  nombreCliente: string;
  idAnfitrion: number;
  nombreAnfitrion: string;
  mensajes: Mensaje[];
}
