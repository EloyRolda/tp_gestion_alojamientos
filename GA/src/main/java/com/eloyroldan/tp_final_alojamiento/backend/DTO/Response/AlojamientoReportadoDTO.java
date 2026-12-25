/// Resumen del alojamiento reportado para el detalle del reporte
package com.eloyroldan.tp_final_alojamiento.backend.DTO.Response;

import java.math.BigDecimal;

public record AlojamientoReportadoDTO(
        Long idAlojamiento,
        String titulo,
        Long idAnfitrion,
        String nombreAnfitrion,
        boolean activo,
        BigDecimal precioNoche
) {}
