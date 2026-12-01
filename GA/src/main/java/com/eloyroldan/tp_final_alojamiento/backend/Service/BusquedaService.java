package com.eloyroldan.tp_final_alojamiento.backend.Service;

import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.FiltrosBusquedaDTO;
import com.eloyroldan.tp_final_alojamiento.backend.Exception.DemasiadasConsultasException;
import com.eloyroldan.tp_final_alojamiento.backend.Exception.ParametroInvalidoException;
import com.eloyroldan.tp_final_alojamiento.backend.Model.Servicio.Servicio;
import com.eloyroldan.tp_final_alojamiento.backend.Service.Busqueda.InterpreteBusqueda;
import com.eloyroldan.tp_final_alojamiento.backend.Service.Servicio.ServicioService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.text.Normalizer;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/// Servicio para interpretar busquedas en lenguaje natural y limitar por IP
@Service
@RequiredArgsConstructor
public class BusquedaService {

    private static final int MAX_CONSULTAS_POR_MINUTO = 10;
    private static final Duration VENTANA = Duration.ofMinutes(1);
    private static final int MAX_HUESPEDES = 50;

    private final ServicioService servicioService;
    private final InterpreteBusqueda interpreteBusqueda;
    private final ConcurrentHashMap<String, Deque<Instant>> consultasPorIp = new ConcurrentHashMap<>();

    public FiltrosBusquedaDTO interpretar(String texto, String ip) {
        validarTexto(texto);
        registrarConsulta(ip);

        List<Servicio> catalogo = servicioService.listarTodos();
        List<String> nombresCatalogo = catalogo.stream()
                .map(Servicio::getNombreServicio)
                .toList();

        FiltrosBusquedaDTO filtros = interpreteBusqueda.interpretar(texto, nombresCatalogo);
        sanearFiltros(filtros, catalogo);
        return filtros;
    }

    private void validarTexto(String texto) {
        if (texto == null || texto.isBlank() || texto.length() < 3 || texto.length() > 300) {
            throw new ParametroInvalidoException("El texto de busqueda debe tener entre 3 y 300 caracteres.");
        }
    }

    private void registrarConsulta(String ip) {
        Instant ahora = Instant.now();
        Deque<Instant> instantes = consultasPorIp.computeIfAbsent(ip, k -> new ArrayDeque<>());
        synchronized (instantes) {
            while (!instantes.isEmpty() && Duration.between(instantes.peekFirst(), ahora).compareTo(VENTANA) >= 0) {
                instantes.pollFirst();
            }
            if (instantes.size() >= MAX_CONSULTAS_POR_MINUTO) {
                throw new DemasiadasConsultasException("Hiciste muchas búsquedas seguidas. Esperá un minuto.");
            }
            instantes.addLast(ahora);
        }
    }

    private void sanearFiltros(FiltrosBusquedaDTO filtros, List<Servicio> catalogo) {
        Double precioMin = filtros.getPrecioMin();
        Double precioMax = filtros.getPrecioMax();
        Integer huespedes = filtros.getHuespedes();

        if (precioMin != null && precioMin < 0) {
            filtros.setPrecioMin(null);
        }
        if (precioMax != null && precioMax < 0) {
            filtros.setPrecioMax(null);
        }
        if (huespedes != null && (huespedes < 1 || huespedes > MAX_HUESPEDES)) {
            filtros.setHuespedes(null);
        }

        if (filtros.getPrecioMin() != null && filtros.getPrecioMax() != null
                && filtros.getPrecioMin() > filtros.getPrecioMax()) {
            double aux = filtros.getPrecioMin();
            filtros.setPrecioMin(filtros.getPrecioMax());
            filtros.setPrecioMax(aux);
        }

        Set<Long> ids = new LinkedHashSet<>();
        List<String> nombresValidos = new ArrayList<>();
        if (filtros.getNombresServicios() != null) {
            for (String nombre : filtros.getNombresServicios()) {
                String normalizado = normalizar(nombre);
                for (Servicio servicio : catalogo) {
                    if (normalizar(servicio.getNombreServicio()).equals(normalizado)) {
                        ids.add(servicio.getIdServicio());
                        nombresValidos.add(servicio.getNombreServicio());
                        break;
                    }
                }
            }
        }

        filtros.setServicios(new ArrayList<>(ids));
        filtros.setNombresServicios(nombresValidos);
    }

    private String normalizar(String texto) {
        return Normalizer.normalize(texto, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT);
    }
}
