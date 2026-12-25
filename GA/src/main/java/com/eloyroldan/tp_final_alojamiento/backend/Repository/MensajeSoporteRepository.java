/// Repositorio de los mensajes de soporte
package com.eloyroldan.tp_final_alojamiento.backend.Repository;

import com.eloyroldan.tp_final_alojamiento.backend.Model.MensajeSoporte;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface MensajeSoporteRepository extends JpaRepository<MensajeSoporte, Long> {

    @Query("""
            select m from MensajeSoporte m
            join fetch m.autor
            where m.conversacion.idConversacion = :idConversacion
            order by m.fechaEnvio asc, m.idMensaje asc
            """)
    List<MensajeSoporte> findDeConversacion(@Param("idConversacion") Long idConversacion);

    /// Marca leidos los mensajes del usuario (los lee un admin)
    @Modifying
    @Query("""
            update MensajeSoporte m set m.leido = true
            where m.conversacion.idConversacion = :idConversacion
              and m.autor.id = :idUsuario and m.leido = false
            """)
    int marcarLeidosDelUsuario(@Param("idConversacion") Long idConversacion, @Param("idUsuario") Long idUsuario);

    /// Marca leidos los mensajes de soporte (los lee el usuario)
    @Modifying
    @Query("""
            update MensajeSoporte m set m.leido = true
            where m.conversacion.idConversacion = :idConversacion
              and m.autor.id <> :idUsuario and m.leido = false
            """)
    int marcarLeidosDeSoporte(@Param("idConversacion") Long idConversacion, @Param("idUsuario") Long idUsuario);

    /// Ultimo mensaje de cada conversacion pedida, en una sola consulta
    @Query("""
            select m from MensajeSoporte m
            join fetch m.conversacion c
            where m.idMensaje in (
                select max(m2.idMensaje) from MensajeSoporte m2
                where m2.conversacion.idConversacion in :ids
                group by m2.conversacion.idConversacion)
            """)
    List<MensajeSoporte> findUltimos(@Param("ids") Collection<Long> ids);

    /// Mensajes del usuario sin leer por soporte, agrupados por conversacion
    @Query("""
            select m.conversacion.idConversacion, count(m) from MensajeSoporte m
            where m.conversacion.idConversacion in :ids
              and m.autor.id = m.conversacion.usuario.id and m.leido = false
            group by m.conversacion.idConversacion
            """)
    List<Object[]> contarSinLeerDelUsuario(@Param("ids") Collection<Long> ids);
}
