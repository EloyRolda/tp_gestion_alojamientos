/// Repositorio de las advertencias de moderacion
package com.eloyroldan.tp_final_alojamiento.backend.Repository;

import com.eloyroldan.tp_final_alojamiento.backend.Model.Advertencia;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdvertenciaRepository extends JpaRepository<Advertencia, Long> {

    List<Advertencia> findByIdUsuarioOrderByFechaDesc(Long idUsuario);
}
