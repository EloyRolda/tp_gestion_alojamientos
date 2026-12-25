/// Detalle de un reporte para moderar con contexto: el reporte, el alojamiento
/// reportado (si corresponde) y las reservas que unen a las partes
package com.eloyroldan.tp_final_alojamiento.backend.DTO.Response;

import java.util.List;

public record ReporteDetalleDTO(
        ReporteAdminDTO reporte,
        AlojamientoReportadoDTO alojamiento,
        List<ReservaCompartidaDTO> reservas
) {}
