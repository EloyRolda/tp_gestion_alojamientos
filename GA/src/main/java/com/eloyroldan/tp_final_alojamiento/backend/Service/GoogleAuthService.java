package com.eloyroldan.tp_final_alojamiento.backend.Service;

import com.eloyroldan.tp_final_alojamiento.backend.Exception.ParametroInvalidoException;
import com.eloyroldan.tp_final_alojamiento.backend.Exception.UnautorizedExeption;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.Map;

/// Verifica el ID token de Google contra el endpoint de tokeninfo y lo
/// convierte en una CuentaGoogle con los datos normalizados que necesita
/// UsuarioService
@Service
public class GoogleAuthService {

    /// Resultado de verificar un token de Google Identity Services
    public record CuentaGoogle(String sub, String email, String nombre, String apellido) {}

    @Value("${google.client-id:}")
    private String googleClientId;

    public CuentaGoogle verificar(String credential) {
        // Sin client id configurado, el inicio con Google no esta disponible
        if (googleClientId == null || googleClientId.isBlank()) {
            throw new ParametroInvalidoException("El inicio con Google no está disponible.");
        }

        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(10_000);
        requestFactory.setReadTimeout(10_000);

        RestClient restClient = RestClient.builder()
                .baseUrl("https://oauth2.googleapis.com")
                .requestFactory(requestFactory)
                .build();

        try {
            ResponseEntity<Map> respuesta = restClient.get()
                    .uri(uriBuilder -> uriBuilder.path("/tokeninfo").queryParam("id_token", credential).build())
                    .retrieve()
                    .toEntity(Map.class);

            if (!respuesta.getStatusCode().is2xxSuccessful()) {
                throw new UnautorizedExeption("No pudimos validar tu cuenta de Google.");
            }

            Map<?, ?> body = respuesta.getBody();
            if (body == null) {
                throw new UnautorizedExeption("No pudimos validar tu cuenta de Google.");
            }

            String aud = String.valueOf(body.get("aud"));
            String iss = String.valueOf(body.get("iss"));
            String emailVerified = String.valueOf(body.get("email_verified"));
            String sub = String.valueOf(body.get("sub"));
            String email = String.valueOf(body.get("email"));
            String nombre = body.get("given_name") != null ? String.valueOf(body.get("given_name")) : null;
            String apellido = body.get("family_name") != null ? String.valueOf(body.get("family_name")) : null;

            if (!googleClientId.equals(aud)) {
                throw new UnautorizedExeption("No pudimos validar tu cuenta de Google.");
            }

            if (!"accounts.google.com".equals(iss) && !"https://accounts.google.com".equals(iss)) {
                throw new UnautorizedExeption("No pudimos validar tu cuenta de Google.");
            }

            if (!"true".equalsIgnoreCase(emailVerified)) {
                throw new UnautorizedExeption("No pudimos validar tu cuenta de Google.");
            }

            if (sub.isBlank() || email.isBlank()) {
                throw new UnautorizedExeption("No pudimos validar tu cuenta de Google.");
            }

            return new CuentaGoogle(sub, email, nombre, apellido);
        } catch (ParametroInvalidoException e) {
            throw e;
        } catch (UnautorizedExeption e) {
            throw e;
        } catch (Exception e) {
            throw new UnautorizedExeption("No pudimos validar tu cuenta de Google.");
        }
    }
}
