/// Conversacion de un usuario con el equipo de soporte, fuera de una reserva
/// Hay una sola por usuario: cuando el admin la resuelve queda cerrada y se
/// reabre si el usuario vuelve a escribir
package com.eloyroldan.tp_final_alojamiento.backend.Model;

import com.eloyroldan.tp_final_alojamiento.backend.Converter.EstadoSoporteConverter;
import com.eloyroldan.tp_final_alojamiento.backend.Enum.ESTADOSOPORTE;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

//Lombok
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(of = "idConversacion")
@ToString(exclude = "usuario")
//JPA
@Entity
@Table(name = "conversacion_soporte",
        uniqueConstraints = @UniqueConstraint(name = "uk_conversacion_soporte_usuario", columnNames = "id_usuario"),
        indexes = @Index(name = "idx_conversacion_soporte_estado", columnList = "estado, fecha_ultimo_mensaje"))
public class ConversacionSoporte {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_conversacion")
    private Long idConversacion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_usuario", nullable = false)
    private Usuario usuario;

    @Convert(converter = EstadoSoporteConverter.class)
    @Column(name = "estado", nullable = false, length = 20)
    @Builder.Default
    private ESTADOSOPORTE estado = ESTADOSOPORTE.ABIERTA;

    @CreationTimestamp
    @Column(name = "fecha_creacion", updatable = false)
    private LocalDateTime fechaCreacion;

    @Column(name = "fecha_ultimo_mensaje")
    private LocalDateTime fechaUltimoMensaje;
}
