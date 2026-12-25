/// Se publica con cada mensaje de soporte: si lo escribio el usuario se avisa a
/// los administradores; si respondio soporte, se avisa al usuario
package com.eloyroldan.tp_final_alojamiento.backend.Evento;

public record MensajeSoporteRecibido(
        Long idConversacion,
        Long idUsuario,
        String nombreUsuario,
        boolean escritoPorUsuario
) {}
