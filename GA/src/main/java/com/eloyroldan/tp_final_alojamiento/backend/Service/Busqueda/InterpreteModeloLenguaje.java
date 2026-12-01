package com.eloyroldan.tp_final_alojamiento.backend.Service.Busqueda;

import com.eloyroldan.tp_final_alojamiento.backend.DTO.Response.FiltrosBusquedaDTO;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/// Adaptador a un servicio de chat
@Slf4j
public class InterpreteModeloLenguaje implements InterpreteBusqueda {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;
    private final String modelo;
    private final String clave;

    public InterpreteModeloLenguaje(RestClient.Builder restClientBuilder,
                                    ObjectMapper objectMapper,
                                    String url,
                                    String modelo,
                                    String clave) {
        this.objectMapper = objectMapper;
        this.modelo = modelo;
        this.clave = clave;
        this.restClient = restClientBuilder
                .baseUrl(url)
                .requestFactory(crearRequestFactory())
                .build();
    }

    @Override
    public FiltrosBusquedaDTO interpretar(String texto, List<String> serviciosDisponibles) {
        try {
            Map<String, Object> body = crearBody(texto, serviciosDisponibles);
            String respuesta = restClient.post()
                    .uri("/chat/completions")
                    .header("Authorization", "Bearer " + clave)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            if (respuesta == null) {
                throw new RuntimeException("Respuesta vacia");
            }

            JsonNode raiz = objectMapper.readTree(respuesta);
            String contenido = raiz.path("choices").path(0).path("message").path("content").asText("");
            if (contenido.isBlank()) {
                throw new RuntimeException("Contenido vacio");
            }

            int inicio = contenido.indexOf('{');
            int fin = contenido.lastIndexOf('}');
            if (inicio < 0 || fin < inicio) {
                throw new RuntimeException("No se encontro JSON");
            }

            String jsonFiltros = contenido.substring(inicio, fin + 1);
            JsonNode filtros = objectMapper.readTree(jsonFiltros);

            FiltrosBusquedaDTO dto = new FiltrosBusquedaDTO();
            dto.setTexto(filtros.hasNonNull("texto") ? filtros.get("texto").asText() : null);
            if (filtros.hasNonNull("precioMin") && filtros.get("precioMin").isNumber()) {
                dto.setPrecioMin(filtros.get("precioMin").asDouble());
            }
            if (filtros.hasNonNull("precioMax") && filtros.get("precioMax").isNumber()) {
                dto.setPrecioMax(filtros.get("precioMax").asDouble());
            }
            if (filtros.hasNonNull("huespedes") && filtros.get("huespedes").isNumber()) {
                dto.setHuespedes(filtros.get("huespedes").asInt());
            }

            List<String> nombresServicios = new ArrayList<>();
            if (filtros.hasNonNull("servicios") && filtros.get("servicios").isArray()) {
                filtros.get("servicios").forEach(n -> {
                    if (n.isTextual()) {
                        nombresServicios.add(n.asText());
                    }
                });
            }

            dto.setServicios(new ArrayList<>());
            dto.setNombresServicios(nombresServicios);
            dto.setInterpretado(true);
            return dto;
        } catch (Exception e) {
            log.warn("No se pudo interpretar la busqueda con el modelo de lenguaje");
            return new InterpreteNulo().interpretar(texto, serviciosDisponibles);
        }
    }

    private SimpleClientHttpRequestFactory crearRequestFactory() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(10_000);
        factory.setReadTimeout(10_000);
        return factory;
    }

    private Map<String, Object> crearBody(String texto, List<String> serviciosDisponibles) {
        Map<String, Object> body = new HashMap<>();
        body.put("model", modelo);
        body.put("temperature", 0);
        body.put("response_format", Map.of("type", "json_object"));

        List<Map<String, String>> mensajes = List.of(
                Map.of("role", "system", "content", instrucciones(serviciosDisponibles)),
                Map.of("role", "user", "content", texto)
        );
        body.put("messages", mensajes);
        return body;
    }

    private String instrucciones(List<String> serviciosDisponibles) {
        String nombres = String.join(", ", serviciosDisponibles);
        return "Sos un interprete de busquedas de alojamientos. Devolve solo un JSON con esta estructura: " +
                "{\"texto\": string o null, \"precioMin\": number o null, \"precioMax\": number o null, " +
                "\"huespedes\": integer o null, \"servicios\": [string]}. " +
                "El texto es un lugar o palabra clave. Elegi servicios solo de esta lista: " + nombres + ". " +
                "No inventes valores. Si no hay un dato, usa null. Respondé solo el JSON, sin texto antes ni después.";
    }
}
