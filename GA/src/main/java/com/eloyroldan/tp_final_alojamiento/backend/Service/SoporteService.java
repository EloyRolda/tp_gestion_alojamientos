/// Linea directa con soporte (SCRUM-100): cada usuario tiene una conversacion con
/// el equipo de administradores, fuera de una reserva. Los mensajes los guarda
/// MensajeSoporteService; aca vive la conversacion y su estado
package com.eloyroldan.tp_final_alojamiento.backend.Service;

import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.ConversacionSoporteDTO;
import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.MensajeSoporteDTO;
import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.ResumenSoporteDTO;
import com.eloyroldan.tp_final_alojamiento.backend.Enum.ESTADOSOPORTE;
import com.eloyroldan.tp_final_alojamiento.backend.Evento.MensajeSoporteRecibido;
import com.eloyroldan.tp_final_alojamiento.backend.Exception.IdNoEncontradoException;
import com.eloyroldan.tp_final_alojamiento.backend.Model.ConversacionSoporte;
import com.eloyroldan.tp_final_alojamiento.backend.Model.MensajeSoporte;
import com.eloyroldan.tp_final_alojamiento.backend.Model.Usuario;
import com.eloyroldan.tp_final_alojamiento.backend.Repository.ConversacionSoporteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class SoporteService {

    private final ConversacionSoporteRepository conversacionSoporteRepository;
    private final MensajeSoporteService mensajeSoporteService;
    private final ApplicationEventPublisher publicador;

    //------------------------ USUARIO ------------------------

    /// La conversacion del usuario, o vacio si todavia no escribio nunca
    public Optional<ConversacionSoporteDTO> deUsuario(Usuario usuario) {
        return conversacionSoporteRepository.findDeUsuario(usuario.getId()).map(this::toDTO);
    }

    /// El usuario escribe: crea la conversacion si no existe y la reabre si estaba resuelta
    public MensajeSoporteDTO escribirComoUsuario(Usuario usuario, String texto) {
        ConversacionSoporte conversacion = conversacionSoporteRepository.findDeUsuario(usuario.getId())
                .orElseGet(() -> ConversacionSoporte.builder().usuario(usuario).build());
        conversacion.setEstado(ESTADOSOPORTE.ABIERTA);
        conversacion.setFechaUltimoMensaje(LocalDateTime.now());
        conversacion = conversacionSoporteRepository.save(conversacion);

        MensajeSoporte mensaje = mensajeSoporteService.crear(conversacion, usuario, texto.trim());
        publicador.publishEvent(new MensajeSoporteRecibido(
                conversacion.getIdConversacion(), usuario.getId(), nombre(usuario), true));
        return MensajeSoporteService.toDTO(mensaje);
    }

    public void marcarLeidosComoUsuario(Usuario usuario) {
        conversacionSoporteRepository.findDeUsuario(usuario.getId()).ifPresent(c ->
                mensajeSoporteService.marcarLeidosDeSoporte(c.getIdConversacion(), usuario.getId()));
    }

    //------------------------ ADMIN ------------------------

    /// Bandeja: abiertas primero, dentro de cada grupo las que tienen mensajes
    /// sin leer y despues las mas recientes. Todo en consultas agrupadas (sin N+1)
    public List<ResumenSoporteDTO> bandeja() {
        List<ConversacionSoporte> conversaciones = conversacionSoporteRepository.findParaBandeja();
        List<Long> ids = conversaciones.stream().map(ConversacionSoporte::getIdConversacion).toList();
        Map<Long, String> ultimos = mensajeSoporteService.ultimosTextos(ids);
        Map<Long, Long> sinLeer = mensajeSoporteService.sinLeerDelUsuario(ids);

        return conversaciones.stream()
                .map(c -> {
                    Usuario u = c.getUsuario();
                    return new ResumenSoporteDTO(
                            c.getIdConversacion(),
                            u.getId(),
                            nombre(u),
                            u.getFotoUrl(),
                            u.getTipo(),
                            c.getEstado(),
                            ultimos.getOrDefault(c.getIdConversacion(), ""),
                            c.getFechaUltimoMensaje(),
                            sinLeer.getOrDefault(c.getIdConversacion(), 0L));
                })
                .sorted(Comparator
                        .comparing((ResumenSoporteDTO r) -> r.estado() == ESTADOSOPORTE.ABIERTA).reversed()
                        .thenComparing((ResumenSoporteDTO r) -> r.sinLeer() > 0, Comparator.reverseOrder())
                        .thenComparing(ResumenSoporteDTO::fechaUltimo, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }

    public ConversacionSoporteDTO paraAdmin(Long idConversacion) {
        return toDTO(obtener(idConversacion));
    }

    /// Un admin responde: si estaba resuelta, vuelve a quedar abierta
    public MensajeSoporteDTO responder(Long idConversacion, Usuario admin, String texto) {
        ConversacionSoporte conversacion = obtener(idConversacion);
        conversacion.setEstado(ESTADOSOPORTE.ABIERTA);
        conversacion.setFechaUltimoMensaje(LocalDateTime.now());
        conversacionSoporteRepository.save(conversacion);

        MensajeSoporte mensaje = mensajeSoporteService.crear(conversacion, admin, texto.trim());
        Usuario usuario = conversacion.getUsuario();
        publicador.publishEvent(new MensajeSoporteRecibido(
                conversacion.getIdConversacion(), usuario.getId(), nombre(usuario), false));
        return MensajeSoporteService.toDTO(mensaje);
    }

    public ConversacionSoporteDTO resolver(Long idConversacion) {
        ConversacionSoporte conversacion = obtener(idConversacion);
        conversacion.setEstado(ESTADOSOPORTE.RESUELTA);
        return toDTO(conversacionSoporteRepository.save(conversacion));
    }

    public void marcarLeidosComoAdmin(Long idConversacion) {
        ConversacionSoporte conversacion = obtener(idConversacion);
        mensajeSoporteService.marcarLeidosDelUsuario(idConversacion, conversacion.getUsuario().getId());
    }

    //------------------------ AUXILIARES ------------------------

    private ConversacionSoporte obtener(Long idConversacion) {
        return conversacionSoporteRepository.findConUsuario(idConversacion)
                .orElseThrow(() -> new IdNoEncontradoException("La conversación de soporte no existe."));
    }

    private ConversacionSoporteDTO toDTO(ConversacionSoporte c) {
        Usuario u = c.getUsuario();
        return new ConversacionSoporteDTO(
                c.getIdConversacion(),
                u.getId(),
                nombre(u),
                u.getFotoUrl(),
                u.getTipo(),
                c.getEstado(),
                mensajeSoporteService.listar(c.getIdConversacion()));
    }

    private static String nombre(Usuario u) {
        return u.getNombre() + " " + u.getApellido();
    }
}
