/// Reserva que une a quien reporta con el reportado: el admin la usa para ver
/// fechas, estado y abrir la conversacion antes de moderar
package com.eloyroldan.tp_final_alojamiento.backend.DTO.Response;

import com.eloyroldan.tp_final_alojamiento.backend.Enum.ESTADORESERVA;

import java.time.LocalDate;

public record ReservaCompartidaDTO(
        Long idReserva,
        String tituloAlojamiento,
        String nombreCliente,
        String nombreAnfitrion,
        LocalDate fechaInicio,
        LocalDate fechaFin,
        ESTADORESERVA estado
) {}
