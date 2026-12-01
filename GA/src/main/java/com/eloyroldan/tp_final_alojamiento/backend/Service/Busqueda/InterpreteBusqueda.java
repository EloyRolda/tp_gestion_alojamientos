package com.eloyroldan.tp_final_alojamiento.backend.Service.Busqueda;

import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.FiltrosBusquedaDTO;

import java.util.List;

/// Interfaz para interpretar busquedas en lenguaje natural
public interface InterpreteBusqueda {
    FiltrosBusquedaDTO interpretar(String texto, List<String> serviciosDisponibles);
}
