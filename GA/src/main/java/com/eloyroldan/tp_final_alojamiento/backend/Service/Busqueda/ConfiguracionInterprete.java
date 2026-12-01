package com.eloyroldan.tp_final_alojamiento.backend.Service.Busqueda;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

/// Configura el bean del interprete segun la clave configurada
@Configuration
public class ConfiguracionInterprete {

    @Bean
    public InterpreteBusqueda interpreteBusqueda(RestClient.Builder restClientBuilder,
                                                 ObjectMapper objectMapper,
                                                 @Value("${interprete.url}") String url,
                                                 @Value("${interprete.modelo}") String modelo,
                                                 @Value("${interprete.clave}") String clave) {
        if (clave != null && !clave.isBlank()
                && url != null && !url.isBlank()
                && modelo != null && !modelo.isBlank()) {
            return new InterpreteModeloLenguaje(restClientBuilder, objectMapper, url, modelo, clave);
        }
        return new InterpreteNulo();
    }
}
