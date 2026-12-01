package com.eloyroldan.tp_final_alojamiento.backend.Exception;

/// Excepcion cuando se supera el limite de consultas por minuto
public class DemasiadasConsultasException extends RuntimeException {
    public DemasiadasConsultasException(String mensaje) {
        super(mensaje);
    }
}
