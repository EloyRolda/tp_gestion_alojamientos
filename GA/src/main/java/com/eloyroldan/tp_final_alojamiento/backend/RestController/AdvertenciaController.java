/// Advertencias de moderacion a un usuario (SCRUM-101), solo para administradores
package com.eloyroldan.tp_final_alojamiento.backend.RestController;

import com.eloyroldan.tp_final_alojamiento.backend.DTO.AdvertenciaRegistroDTO;
import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.AdvertenciaDTO;
import com.eloyroldan.tp_final_alojamiento.backend.Service.AdvertenciaService;
import com.eloyroldan.tp_final_alojamiento.backend.Service.UsuarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/Advertencia")
@RequiredArgsConstructor
public class AdvertenciaController {

    private final AdvertenciaService advertenciaService;
    private final UsuarioService usuarioService;

    @GetMapping("/usuario/{idUsuario}")
    public List<AdvertenciaDTO> listar(@PathVariable Long idUsuario) {
        return advertenciaService.listar(idUsuario);
    }

    @PostMapping("/usuario/{idUsuario}")
    public ResponseEntity<AdvertenciaDTO> enviar(@PathVariable Long idUsuario,
                                                 @Valid @RequestBody AdvertenciaRegistroDTO dto,
                                                 Authentication auth) {
        AdvertenciaDTO creada = advertenciaService.enviar(idUsuario, dto.getMotivo(), dto.getDetalle(),
                usuarioService.obtenerPorIdentificador(auth.getName()));
        return ResponseEntity.status(HttpStatus.CREATED).body(creada);
    }
}
