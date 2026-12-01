package com.eloyroldan.tp_final_alojamiento.backend.Service.Busqueda;

import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.FiltrosBusquedaDTO;

import java.util.ArrayList;
import java.util.List;

/// Interprete nulo: devuelve la busqueda tal cual, sin filtros interpretados
public class InterpreteNulo implements InterpreteBusqueda {

    @Override
    public FiltrosBusquedaDTO interpretar(String texto, List<String> serviciosDisponibles) {
        return FiltrosBusquedaDTO.builder()
                .texto(texto)
                .precioMin(null)
                .precioMax(null)
                .huespedes(null)
                .servicios(new ArrayList<>())
                .nombresServicios(new ArrayList<>())
                .interpretado(false)
                .build();
    }
}
