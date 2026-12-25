/// Advertencia para el historial de la ficha del usuario
package com.eloyroldan.tp_final_alojamiento.backend.DTO.Response;

import java.time.LocalDateTime;

public record AdvertenciaDTO(
        Long id,
        String motivo,
        String etiquetaMotivo,
        String detalle,
        String nombreAdmin,
        LocalDateTime fecha
) {}
