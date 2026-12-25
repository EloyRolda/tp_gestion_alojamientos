/// Reportes que hizo un usuario y los que recibio, para su ficha de moderacion
package com.eloyroldan.tp_final_alojamiento.backend.DTO.Response;

import java.util.List;

public record ReportesUsuarioDTO(
        List<ReporteAdminDTO> hechos,
        List<ReporteAdminDTO> recibidos
) {}
