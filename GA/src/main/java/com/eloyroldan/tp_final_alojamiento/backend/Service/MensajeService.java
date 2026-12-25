/// Lógica de negocio de mensajes por reserva.
/// Solo participan cliente y anfitrión de la reserva. Se lee siempre y se
/// escribe únicamente con la reserva abierta (SOLICITADA o CONFIRMADA).
package com.eloyroldan.tp_final_alojamiento.backend.Service;

import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.ConversacionDTO;
import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.ConversacionModeracionDTO;
import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.MensajeDTO;
import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.ParticipantesReservaDTO;
import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.ResumenConversacionDTO;
import com.eloyroldan.tp_final_alojamiento.backend.Enum.ESTADORESERVA;
import com.eloyroldan.tp_final_alojamiento.backend.Evento.MensajeRecibido;
import com.eloyroldan.tp_final_alojamiento.backend.Exception.ParametroInvalidoException;
import com.eloyroldan.tp_final_alojamiento.backend.Model.Mensaje;
import com.eloyroldan.tp_final_alojamiento.backend.Model.Reserva;
import com.eloyroldan.tp_final_alojamiento.backend.Model.Usuario;
import com.eloyroldan.tp_final_alojamiento.backend.Repository.MensajeRepository;
import com.eloyroldan.tp_final_alojamiento.backend.Service.Galeria.GaleriaService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class MensajeService {

    private final MensajeRepository mensajeRepository;
    private final ReservaService reservaService;
    private final UsuarioService usuarioService;
    private final ApplicationEventPublisher publicador;
    private final AccesoConversacionService accesoConversacionService;
    private final GaleriaService galeriaService;

    public ConversacionDTO conversacion(Long idReserva, Long idUsuario) {
        ParticipantesReservaDTO p = reservaService.participantes(idReserva);
        validarParticipante(p, idUsuario);

        List<Mensaje> mensajes = mensajeRepository.findConversacion(idReserva);

        List<MensajeDTO> mensajesDTO = mensajes.stream()
                .map(m -> toMensajeDTO(m, idUsuario))
                .toList();

        String nombreOtraParte;
        String fotoOtraParte;
        if (idUsuario.equals(p.idCliente())) {
            nombreOtraParte = p.nombreAnfitrion();
            fotoOtraParte = p.fotoAnfitrion();
        } else {
            nombreOtraParte = p.nombreCliente();
            fotoOtraParte = p.fotoCliente();
        }

        boolean puedeEscribir = p.estado() == ESTADORESERVA.SOLICITADA
                || p.estado() == ESTADORESERVA.CONFIRMADA;

        return new ConversacionDTO(
                p.idReserva(),
                p.tituloAlojamiento(),
                nombreOtraParte,
                p.estado(),
                puedeEscribir,
                mensajesDTO,
                fotoOtraParte
        );
    }

    /// Conversacion en solo lectura para la moderacion. No marca nada como leido
    /// para cliente ni anfitrion, y cada acceso queda registrado
    public ConversacionModeracionDTO conversacionParaModeracion(Long idReserva, Long idAdmin) {
        ParticipantesReservaDTO p = reservaService.participantes(idReserva);
        accesoConversacionService.registrar(idAdmin, idReserva);

        // "propio" marca los mensajes del cliente; el front ubica a cada uno de su lado
        List<MensajeDTO> mensajes = mensajeRepository.findConversacion(idReserva).stream()
                .map(m -> toMensajeDTO(m, p.idCliente()))
                .toList();

        return new ConversacionModeracionDTO(
                p.idReserva(),
                p.tituloAlojamiento(),
                p.estado(),
                p.idCliente(),
                p.nombreCliente(),
                p.idAnfitrion(),
                p.nombreAnfitrion(),
                mensajes
        );
    }

    public MensajeDTO enviar(Long idReserva, Long idUsuario, String texto) {
        ParticipantesReservaDTO p = reservaService.participantes(idReserva);
        validarParticipante(p, idUsuario);

        validarAbiertaParaEscribir(p.estado());

        String textoLimpio = texto == null ? "" : texto.trim();
        if (textoLimpio.isEmpty()) {
            throw new ParametroInvalidoException("Escribí un mensaje.");
        }
        if (textoLimpio.length() > 1000) {
            throw new ParametroInvalidoException("El mensaje no puede superar los 1000 caracteres.");
        }

        Reserva reserva = reservaService.obtenerPorId(idReserva);
        Usuario autor = usuarioService.obtenerPorId(idUsuario);

        Mensaje mensaje = Mensaje.builder()
                .reserva(reserva)
                .autor(autor)
                .texto(textoLimpio)
                .build();

        Mensaje guardado = mensajeRepository.save(mensaje);

        Long idDestinatario;
        boolean destinatarioEsAnfitrion;
        if (idUsuario.equals(p.idCliente())) {
            idDestinatario = p.idAnfitrion();
            destinatarioEsAnfitrion = true;
        } else {
            idDestinatario = p.idCliente();
            destinatarioEsAnfitrion = false;
        }

        publicador.publishEvent(new MensajeRecibido(
                guardado.getIdMensaje(),
                idReserva,
                idDestinatario,
                destinatarioEsAnfitrion,
                nombreCompleto(autor),
                p.tituloAlojamiento()
        ));

        return toMensajeDTO(guardado, idUsuario);
    }

    public void marcarLeidos(Long idReserva, Long idUsuario) {
        ParticipantesReservaDTO p = reservaService.participantes(idReserva);
        validarParticipante(p, idUsuario);
        mensajeRepository.marcarLeidosDeOtroAutor(idReserva, idUsuario);
    }

    public void borrarPorReserva(Long idReserva) {
        mensajeRepository.deleteByReserva_IdReserva(idReserva);
    }

    public void borrarPorAlojamiento(Long idAlojamiento) {
        mensajeRepository.borrarPorAlojamiento(idAlojamiento);
    }

    public List<ResumenConversacionDTO> misConversaciones(Long idUsuario) {
        List<Mensaje> mensajes = mensajeRepository.findParaBandeja(idUsuario);

        Map<Long, List<Mensaje>> porReserva = mensajes.stream()
                .collect(Collectors.groupingBy(m -> m.getReserva().getIdReserva()));

        // Foto principal de cada alojamiento en una sola consulta (sin N+1)
        Set<Long> idsAlojamientos = mensajes.stream()
                .map(m -> m.getReserva().getAlojamiento().getIdAlojamiento())
                .collect(Collectors.toSet());
        Map<Long, String> imagenes = idsAlojamientos.isEmpty()
                ? Map.of()
                : galeriaService.imagenPrincipalPorAlojamiento(idsAlojamientos);

        return porReserva.values().stream()
                .map(lista -> {
                    Mensaje ultimo = lista.get(0);
                    Reserva reserva = ultimo.getReserva();
                    Usuario anfitrion = reserva.getAlojamiento().getAnfitrion();
                    boolean soyAnfitrion = anfitrion.getId().equals(idUsuario);
                    Usuario otraParte = soyAnfitrion ? reserva.getCliente() : anfitrion;
                    long sinLeer = lista.stream()
                            .filter(m -> !m.getAutor().getId().equals(idUsuario) && !m.isLeido())
                            .count();
                    return new ResumenConversacionDTO(
                            reserva.getIdReserva(),
                            reserva.getAlojamiento().getTitulo(),
                            nombreCompleto(otraParte),
                            soyAnfitrion,
                            ultimo.getTexto(),
                            ultimo.getFechaEnvio(),
                            sinLeer,
                            otraParte.getFotoUrl(),
                            imagenes.get(reserva.getAlojamiento().getIdAlojamiento())
                    );
                })
                // Primero las que tienen algo sin leer (sin importar cuantos) y, dentro de
                // cada grupo, de la mas reciente a la mas vieja.
                .sorted(Comparator
                        .comparing((ResumenConversacionDTO c) -> c.sinLeer() > 0).reversed()
                        .thenComparing(ResumenConversacionDTO::fechaUltimo, Comparator.reverseOrder()))
                .toList();
    }

    private void validarParticipante(ParticipantesReservaDTO p, Long idUsuario) {
        if (!idUsuario.equals(p.idCliente()) && !idUsuario.equals(p.idAnfitrion())) {
            throw new ParametroInvalidoException("No participás de esta reserva.");
        }
    }

    private void validarAbiertaParaEscribir(ESTADORESERVA estado) {
        if (estado != ESTADORESERVA.SOLICITADA && estado != ESTADORESERVA.CONFIRMADA) {
            throw new ParametroInvalidoException("La reserva está cerrada: podés leer los mensajes, pero no escribir.");
        }
    }

    private MensajeDTO toMensajeDTO(Mensaje m, Long idUsuario) {
        Usuario autor = m.getAutor();
        return new MensajeDTO(
                m.getIdMensaje(),
                autor.getId(),
                nombreCompleto(autor),
                m.getTexto(),
                m.getFechaEnvio(),
                m.isLeido(),
                autor.getId().equals(idUsuario),
                autor.getFotoUrl()
        );
    }

    private String nombreCompleto(Usuario u) {
        return u.getNombre() + " " + u.getApellido();
    }
}
