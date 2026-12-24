/// Deja asentado cada acceso de un administrador a una conversacion privada
package com.eloyroldan.tp_final_alojamiento.backend.Service;

import com.eloyroldan.tp_final_alojamiento.backend.Model.AccesoConversacion;
import com.eloyroldan.tp_final_alojamiento.backend.Repository.AccesoConversacionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AccesoConversacionService {

    private final AccesoConversacionRepository accesoConversacionRepository;

    @Transactional
    public void registrar(Long idAdmin, Long idReserva) {
        accesoConversacionRepository.save(AccesoConversacion.builder()
                .idAdmin(idAdmin)
                .idReserva(idReserva)
                .build());
    }
}
