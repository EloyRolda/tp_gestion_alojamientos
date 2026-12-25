/// Datos para enviar una advertencia: motivo de la lista fija y detalle opcional
package com.eloyroldan.tp_final_alojamiento.backend.DTO;

import com.eloyroldan.tp_final_alojamiento.backend.Enum.MOTIVOREPORTE;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AdvertenciaRegistroDTO {

    @NotNull(message = "Elegí un motivo.")
    private MOTIVOREPORTE motivo;

    @Size(max = 500, message = "El detalle no puede superar los 500 caracteres.")
    private String detalle;
}
