package com.eloyroldan.tp_final_alojamiento.backend.DTO;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/// DTO para inicio de sesion con Google
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginGoogleDTO {

    @NotBlank(message = "El token de Google no puede estar vacío.")
    private String credential;
}
