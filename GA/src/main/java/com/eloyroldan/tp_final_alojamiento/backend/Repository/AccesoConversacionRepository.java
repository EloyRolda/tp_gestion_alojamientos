/// Repositorio del registro de accesos de moderacion a conversaciones
package com.eloyroldan.tp_final_alojamiento.backend.Repository;

import com.eloyroldan.tp_final_alojamiento.backend.Model.AccesoConversacion;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AccesoConversacionRepository extends JpaRepository<AccesoConversacion, Long> {
}
