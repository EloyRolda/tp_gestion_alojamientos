package com.eloyroldan.tp_final_alojamiento.backend.Converter;

import com.eloyroldan.tp_final_alojamiento.backend.Enum.ESTADOSOPORTE;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

/// Convierte ESTADOSOPORTE a minusculas en la base y viceversa
@Converter
public class EstadoSoporteConverter implements AttributeConverter<ESTADOSOPORTE, String> {

    @Override
    public String convertToDatabaseColumn(ESTADOSOPORTE attribute) {
        return attribute == null ? null : attribute.name().toLowerCase();
    }

    @Override
    public ESTADOSOPORTE convertToEntityAttribute(String dbData) {
        return dbData == null ? null : ESTADOSOPORTE.valueOf(dbData.toUpperCase());
    }
}
