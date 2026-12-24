/// Conversacion de una reserva vista por la moderacion: los dos participantes con
/// nombre y foto, y los mensajes marcados como del cliente o del anfitrion
package com.eloyroldan.tp_final_alojamiento.backend.DTO.Response;

import com.eloyroldan.tp_final_alojamiento.backend.Enum.ESTADORESERVA;

import java.util.List;

public record ConversacionModeracionDTO(
        Long idReserva,
        String tituloAlojamiento,
        ESTADORESERVA estadoReserva,
        Long idCliente,
        String nombreCliente,
        Long idAnfitrion,
        String nombreAnfitrion,
        List<MensajeDTO> mensajes
) {}
