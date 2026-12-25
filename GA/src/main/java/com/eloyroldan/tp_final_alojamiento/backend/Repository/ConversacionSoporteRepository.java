/// Repositorio de las conversaciones con soporte
package com.eloyroldan.tp_final_alojamiento.backend.Repository;

import com.eloyroldan.tp_final_alojamiento.backend.Model.ConversacionSoporte;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ConversacionSoporteRepository extends JpaRepository<ConversacionSoporte, Long> {

    @Query("""
            select c from ConversacionSoporte c
            join fetch c.usuario
            where c.usuario.id = :idUsuario
            """)
    Optional<ConversacionSoporte> findDeUsuario(@Param("idUsuario") Long idUsuario);

    @Query("""
            select c from ConversacionSoporte c
            join fetch c.usuario
            where c.idConversacion = :id
            """)
    Optional<ConversacionSoporte> findConUsuario(@Param("id") Long id);

    /// Bandeja del admin: con el usuario cargado para no consultar fila por fila
    @Query("""
            select c from ConversacionSoporte c
            join fetch c.usuario
            order by c.fechaUltimoMensaje desc
            """)
    List<ConversacionSoporte> findParaBandeja();
}
