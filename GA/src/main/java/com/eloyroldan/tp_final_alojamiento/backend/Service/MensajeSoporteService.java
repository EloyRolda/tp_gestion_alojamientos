/// Mensajes de las conversaciones con soporte. Solo toca su propio repositorio:
/// la conversacion la maneja SoporteService
package com.eloyroldan.tp_final_alojamiento.backend.Service;

import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.MensajeSoporteDTO;
import com.eloyroldan.tp_final_alojamiento.backend.Model.ConversacionSoporte;
import com.eloyroldan.tp_final_alojamiento.backend.Model.MensajeSoporte;
import com.eloyroldan.tp_final_alojamiento.backend.Model.Usuario;
import com.eloyroldan.tp_final_alojamiento.backend.Enum.TIPOUSUARIO;
import com.eloyroldan.tp_final_alojamiento.backend.Repository.MensajeSoporteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class MensajeSoporteService {

    private final MensajeSoporteRepository mensajeSoporteRepository;

    public MensajeSoporte crear(ConversacionSoporte conversacion, Usuario autor, String texto) {
        return mensajeSoporteRepository.save(MensajeSoporte.builder()
                .conversacion(conversacion)
                .autor(autor)
                .texto(texto)
                .leido(false)
                .build());
    }

    public List<MensajeSoporteDTO> listar(Long idConversacion) {
        return mensajeSoporteRepository.findDeConversacion(idConversacion).stream()
                .map(MensajeSoporteService::toDTO)
                .toList();
    }

    public void marcarLeidosDelUsuario(Long idConversacion, Long idUsuario) {
        mensajeSoporteRepository.marcarLeidosDelUsuario(idConversacion, idUsuario);
    }

    public void marcarLeidosDeSoporte(Long idConversacion, Long idUsuario) {
        mensajeSoporteRepository.marcarLeidosDeSoporte(idConversacion, idUsuario);
    }

    /// Texto del ultimo mensaje de cada conversacion (una sola consulta)
    public Map<Long, String> ultimosTextos(Collection<Long> idsConversaciones) {
        if (idsConversaciones.isEmpty()) return Map.of();
        return mensajeSoporteRepository.findUltimos(idsConversaciones).stream()
                .collect(Collectors.toMap(m -> m.getConversacion().getIdConversacion(), MensajeSoporte::getTexto));
    }

    /// Mensajes del usuario que soporte todavia no leyo, por conversacion
    public Map<Long, Long> sinLeerDelUsuario(Collection<Long> idsConversaciones) {
        Map<Long, Long> resultado = new HashMap<>();
        if (idsConversaciones.isEmpty()) return resultado;
        for (Object[] fila : mensajeSoporteRepository.contarSinLeerDelUsuario(idsConversaciones)) {
            resultado.put((Long) fila[0], (Long) fila[1]);
        }
        return resultado;
    }

    public static MensajeSoporteDTO toDTO(MensajeSoporte m) {
        Usuario autor = m.getAutor();
        return new MensajeSoporteDTO(
                m.getIdMensaje(),
                autor.getId(),
                autor.getNombre() + " " + autor.getApellido(),
                autor.getFotoUrl(),
                autor.getTipo() == TIPOUSUARIO.ADMIN,
                m.getTexto(),
                m.getFechaEnvio(),
                m.isLeido()
        );
    }
}
