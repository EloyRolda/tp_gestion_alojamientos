/// Advertencias de la moderacion (SCRUM-101): un paso previo a suspender la cuenta
/// Solo toca su propio repositorio; los nombres salen de UsuarioService
package com.eloyroldan.tp_final_alojamiento.backend.Service;

import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.AdvertenciaDTO;
import com.eloyroldan.tp_final_alojamiento.backend.Enum.MOTIVOREPORTE;
import com.eloyroldan.tp_final_alojamiento.backend.Enum.TIPOUSUARIO;
import com.eloyroldan.tp_final_alojamiento.backend.Evento.AdvertenciaEnviada;
import com.eloyroldan.tp_final_alojamiento.backend.Exception.ParametroInvalidoException;
import com.eloyroldan.tp_final_alojamiento.backend.Model.Advertencia;
import com.eloyroldan.tp_final_alojamiento.backend.Model.Usuario;
import com.eloyroldan.tp_final_alojamiento.backend.Repository.AdvertenciaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional
public class AdvertenciaService {

    private final AdvertenciaRepository advertenciaRepository;
    private final UsuarioService usuarioService;
    private final ApplicationEventPublisher publicador;

    public AdvertenciaDTO enviar(Long idUsuario, MOTIVOREPORTE motivo, String detalle, Usuario admin) {
        Usuario usuario = usuarioService.obtenerPorId(idUsuario);
        if (usuario.getTipo() == TIPOUSUARIO.ADMIN) {
            throw new ParametroInvalidoException("No se puede advertir a un administrador.");
        }
        String categoria = usuario.getTipo() == TIPOUSUARIO.ANFITRION ? "ANFITRION" : "CLIENTE";
        if (!motivo.aplicaA(categoria)) {
            throw new ParametroInvalidoException("Ese motivo no corresponde a este tipo de cuenta.");
        }
        String detalleLimpio = detalle == null || detalle.isBlank() ? null : detalle.trim();
        if (motivo == MOTIVOREPORTE.OTRO && detalleLimpio == null) {
            throw new ParametroInvalidoException("Contá el motivo en el detalle cuando elegís «Otro».");
        }

        Advertencia guardada = advertenciaRepository.save(Advertencia.builder()
                .idUsuario(idUsuario)
                .idAdmin(admin.getId())
                .motivo(motivo)
                .detalle(detalleLimpio)
                .build());
        publicador.publishEvent(new AdvertenciaEnviada(idUsuario, motivo.getEtiqueta(), detalleLimpio));
        return toDTO(guardada, Map.of(admin.getId(), admin.getNombre() + " " + admin.getApellido()));
    }

    public List<AdvertenciaDTO> listar(Long idUsuario) {
        List<Advertencia> lista = advertenciaRepository.findByIdUsuarioOrderByFechaDesc(idUsuario);
        Map<Long, String> admins = usuarioService.nombresPorIds(lista.stream().map(Advertencia::getIdAdmin).distinct().toList());
        return lista.stream().map(a -> toDTO(a, admins)).toList();
    }

    private static AdvertenciaDTO toDTO(Advertencia a, Map<Long, String> admins) {
        return new AdvertenciaDTO(
                a.getIdAdvertencia(),
                a.getMotivo().name(),
                a.getMotivo().getEtiqueta(),
                a.getDetalle(),
                admins.getOrDefault(a.getIdAdmin(), "Administración"),
                a.getFecha());
    }
}
