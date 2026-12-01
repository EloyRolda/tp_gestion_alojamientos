package com.eloyroldan.tp_final_alojamiento.backend.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/// DTO de entrada para interpretar una busqueda
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InterpretarBusquedaDTO {

    @NotBlank
    @Size(min = 3, max = 300, message = "Escribí entre 3 y 300 caracteres.")
    private String texto;
}
