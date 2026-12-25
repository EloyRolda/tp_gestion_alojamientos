/// Advertencia de la moderacion a un usuario: un llamado de atencion con motivo,
/// sin suspender la cuenta. Queda en el historial de la ficha del usuario
/// Guarda los ids sin claves foraneas para no trabar el borrado de usuarios
package com.eloyroldan.tp_final_alojamiento.backend.Model;

import com.eloyroldan.tp_final_alojamiento.backend.Converter.MotivoReporteConverter;
import com.eloyroldan.tp_final_alojamiento.backend.Enum.MOTIVOREPORTE;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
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
@Table(name = "advertencia", indexes = @Index(name = "idx_advertencia_usuario", columnList = "id_usuario"))
public class Advertencia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_advertencia")
    private Long idAdvertencia;

    @Column(name = "id_usuario", nullable = false)
    private Long idUsuario;

    @Column(name = "id_admin", nullable = false)
    private Long idAdmin;

    @Convert(converter = MotivoReporteConverter.class)
    @Column(name = "motivo", nullable = false)
    private MOTIVOREPORTE motivo;

    @Column(name = "detalle", length = 500)
    private String detalle;

    @CreationTimestamp
    @Column(name = "fecha", updatable = false)
    private LocalDateTime fecha;
}
