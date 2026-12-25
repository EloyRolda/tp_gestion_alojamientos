/// Endpoints de la linea directa con soporte (SCRUM-100). "/mia" es la conversacion
/// del usuario autenticado; el resto es la bandeja y las respuestas del admin
package com.eloyroldan.tp_final_alojamiento.backend.RestController;

import com.eloyroldan.tp_final_alojamiento.backend.DTO.MensajeRegistroDTO;
import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.ConversacionSoporteDTO;
import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.MensajeSoporteDTO;
import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.ResumenSoporteDTO;
import com.eloyroldan.tp_final_alojamiento.backend.Service.SoporteService;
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
@RequestMapping("/Soporte")
@RequiredArgsConstructor
public class SoporteController {

    private final SoporteService soporteService;
    private final UsuarioService usuarioService;

    /// La conversacion propia; 204 si todavia no escribio nunca
    @GetMapping("/mia")
    public ResponseEntity<ConversacionSoporteDTO> mia(Authentication auth) {
        return soporteService.deUsuario(usuarioService.obtenerPorIdentificador(auth.getName()))
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PostMapping("/mia/mensajes")
    public ResponseEntity<MensajeSoporteDTO> escribir(@Valid @RequestBody MensajeRegistroDTO dto, Authentication auth) {
        MensajeSoporteDTO mensaje = soporteService.escribirComoUsuario(
                usuarioService.obtenerPorIdentificador(auth.getName()), dto.getTexto());
        return ResponseEntity.status(HttpStatus.CREATED).body(mensaje);
    }

    @PostMapping("/mia/leidos")
    public ResponseEntity<Void> leidosUsuario(Authentication auth) {
        soporteService.marcarLeidosComoUsuario(usuarioService.obtenerPorIdentificador(auth.getName()));
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public List<ResumenSoporteDTO> bandeja() {
        return soporteService.bandeja();
    }

    @GetMapping("/{id}")
    public ConversacionSoporteDTO conversacion(@PathVariable Long id) {
        return soporteService.paraAdmin(id);
    }

    @PostMapping("/{id}/mensajes")
    public ResponseEntity<MensajeSoporteDTO> responder(@PathVariable Long id,
                                                       @Valid @RequestBody MensajeRegistroDTO dto,
                                                       Authentication auth) {
        MensajeSoporteDTO mensaje = soporteService.responder(
                id, usuarioService.obtenerPorIdentificador(auth.getName()), dto.getTexto());
        return ResponseEntity.status(HttpStatus.CREATED).body(mensaje);
    }

    @PostMapping("/{id}/resolver")
    public ConversacionSoporteDTO resolver(@PathVariable Long id) {
        return soporteService.resolver(id);
    }

    @PostMapping("/{id}/leidos")
    public ResponseEntity<Void> leidosAdmin(@PathVariable Long id) {
        soporteService.marcarLeidosComoAdmin(id);
        return ResponseEntity.noContent().build();
    }
}
