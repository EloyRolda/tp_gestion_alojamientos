/// Mensaje de soporte para la pantalla: "deSoporte" dice si lo escribio el equipo
package com.eloyroldan.tp_final_alojamiento.backend.DTO.Response;

import java.time.LocalDateTime;

public record MensajeSoporteDTO(
        Long id,
        Long idAutor,
        String nombreAutor,
        String fotoAutor,
        boolean deSoporte,
        String texto,
        LocalDateTime fecha,
        boolean leido
) {}
