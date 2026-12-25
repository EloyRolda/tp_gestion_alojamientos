/// Fila de la bandeja de soporte del admin
package com.eloyroldan.tp_final_alojamiento.backend.DTO.Response;

import com.eloyroldan.tp_final_alojamiento.backend.Enum.ESTADOSOPORTE;
import com.eloyroldan.tp_final_alojamiento.backend.Enum.TIPOUSUARIO;

import java.time.LocalDateTime;

public record ResumenSoporteDTO(
        Long id,
        Long idUsuario,
        String nombreUsuario,
        String fotoUsuario,
        TIPOUSUARIO tipoUsuario,
        ESTADOSOPORTE estado,
        String ultimoTexto,
        LocalDateTime fechaUltimo,
        long sinLeer
) {}
