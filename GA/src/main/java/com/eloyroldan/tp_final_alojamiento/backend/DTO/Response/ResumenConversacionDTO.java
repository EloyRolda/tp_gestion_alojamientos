/// Resumen de una conversación para la bandeja de Mensajes.
package com.eloyroldan.tp_final_alojamiento.backend.DTO.Response;

import java.time.LocalDateTime;

public record ResumenConversacionDTO(
        Long idReserva,
        String tituloAlojamiento,
        String nombreOtraParte,
        boolean soyAnfitrion,
        String ultimoTexto,
        LocalDateTime fechaUltimo,
        long sinLeer
) {}
