package com.eloyroldan.tp_final_alojamiento.backend.RestController;

import com.eloyroldan.tp_final_alojamiento.backend.DTO.InterpretarBusquedaDTO;
import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.FiltrosBusquedaDTO;
import com.eloyroldan.tp_final_alojamiento.backend.Service.BusquedaService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/// Endpoint publico para interpretar busquedas en lenguaje natural
@RestController
@RequestMapping("/Busqueda")
@RequiredArgsConstructor
public class BusquedaController {

    private final BusquedaService busquedaService;

    @PostMapping("/interpretar")
    public ResponseEntity<FiltrosBusquedaDTO> interpretar(@Valid @RequestBody InterpretarBusquedaDTO dto,
                                                          HttpServletRequest request) {
        String ip = obtenerIp(request);
        FiltrosBusquedaDTO filtros = busquedaService.interpretar(dto.getTexto(), ip);
        return ResponseEntity.ok(filtros);
    }

    private String obtenerIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isBlank()) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
