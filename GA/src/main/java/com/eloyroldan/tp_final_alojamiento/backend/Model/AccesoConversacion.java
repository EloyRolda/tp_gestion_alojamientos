/// Registro de cada vez que un administrador abre la conversacion de una reserva
/// para moderar. Guarda solo ids (sin claves foraneas) para que borrar una reserva
/// o un usuario no choque con el historial de accesos
package com.eloyroldan.tp_final_alojamiento.backend.Model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

//Lombok
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
//JPA
@Entity
@Table(name = "acceso_conversacion",
        indexes = @Index(name = "idx_acceso_conversacion_reserva", columnList = "id_reserva"))
public class AccesoConversacion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_acceso")
    private Long idAcceso;

    @Column(name = "id_admin", nullable = false)
    private Long idAdmin;

    @Column(name = "id_reserva", nullable = false)
    private Long idReserva;

    @CreationTimestamp
    @Column(name = "fecha", updatable = false)
    private LocalDateTime fecha;
}
