/// Conversacion con soporte completa, para el usuario o para el admin
package com.eloyroldan.tp_final_alojamiento.backend.DTO.Response;

import com.eloyroldan.tp_final_alojamiento.backend.Enum.ESTADOSOPORTE;
import com.eloyroldan.tp_final_alojamiento.backend.Enum.TIPOUSUARIO;

import java.util.List;

public record ConversacionSoporteDTO(
        Long id,
        Long idUsuario,
        String nombreUsuario,
        String fotoUsuario,
        TIPOUSUARIO tipoUsuario,
        ESTADOSOPORTE estado,
        List<MensajeSoporteDTO> mensajes
) {}
