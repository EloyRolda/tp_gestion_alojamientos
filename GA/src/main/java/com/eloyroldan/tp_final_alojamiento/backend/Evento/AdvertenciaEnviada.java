/// Se publica cuando la moderacion advierte a un usuario: se le avisa en la
/// campana y por correo
package com.eloyroldan.tp_final_alojamiento.backend.Evento;

public record AdvertenciaEnviada(
        Long idUsuario,
        String etiquetaMotivo,
        String detalle
) {}
