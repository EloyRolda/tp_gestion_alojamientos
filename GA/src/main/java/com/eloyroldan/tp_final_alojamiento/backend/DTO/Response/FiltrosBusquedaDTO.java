package com.eloyroldan.tp_final_alojamiento.backend.DTO.Response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/// Filtros de busqueda devueltos por el interprete
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FiltrosBusquedaDTO {
    private String texto;
    private Double precioMin;
    private Double precioMax;
    private Integer huespedes;
    private List<Long> servicios;
    private List<String> nombresServicios;
    private boolean interpretado;
}
