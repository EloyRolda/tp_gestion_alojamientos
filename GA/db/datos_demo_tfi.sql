-- =====================================================================
-- AlojaME -- datos de demostracion de la ampliacion
--
-- Carga favoritos, reportes, mensajes y notificaciones para la demo final
-- Se ejecuta despues de datos_demo_completa.sql
-- Busca por email, no por id fijo. Si no existe el cliente demo no inserta nada
--
-- Uso: mysql -u alojame -p alojame < datos_demo_tfi.sql
-- =====================================================================
SET NAMES utf8mb4;
START TRANSACTION;

-- Usuarios protagonistas
SELECT id_usuario INTO @cliente FROM usuario WHERE email = 'cliente.demo.mdp.alojame@gmail.com' LIMIT 1;
SELECT id_usuario INTO @anfitrion FROM usuario WHERE email = 'anfitrion.demo.mdp.alojame@gmail.com' LIMIT 1;
SELECT id_usuario INTO @anfitrion_sin_alias FROM usuario WHERE email = 'anfitrion.sinalias.mdp.alojame@gmail.com' LIMIT 1;

-- Reservas para mensajes y enlaces
SELECT id_reserva INTO @reserva_confirmada FROM reserva
  WHERE id_cliente = @cliente
    AND id_alojamiento IN (SELECT id_alojamiento FROM alojamiento WHERE id_anfitrion = @anfitrion)
    AND estado_reserva = 'confirmada'
  ORDER BY id_reserva LIMIT 1;
SELECT id_reserva INTO @reserva_finalizada FROM reserva
  WHERE id_cliente = @cliente
    AND id_alojamiento IN (SELECT id_alojamiento FROM alojamiento WHERE id_anfitrion = @anfitrion)
    AND estado_reserva = 'finalizada'
  ORDER BY id_reserva LIMIT 1;
SELECT id_reserva INTO @reserva_solicitada FROM reserva
  WHERE id_cliente = @cliente
    AND id_alojamiento IN (SELECT id_alojamiento FROM alojamiento WHERE id_anfitrion = @anfitrion)
    AND estado_reserva = 'solicitada'
  ORDER BY id_reserva LIMIT 1;

-- Alojamientos de referencia para reportes, de anfitriones que no son protagonistas
SELECT id_alojamiento INTO @alojamiento_reporte FROM alojamiento
  WHERE titulo = 'Bungalow con deck en Playa Serena' AND activo = 1 LIMIT 1;
SELECT id_alojamiento INTO @alojamiento_ocultado FROM alojamiento
  WHERE titulo = 'Loft de diseño en Plaza Mitre' AND activo = 1 LIMIT 1;

-- El reporte resuelto con ocultar deja la publicacion oculta, como hace la moderacion
UPDATE alojamiento
  SET activo = 0,
      motivo_ocultamiento = 'fotos_enganosas',
      detalle_ocultamiento = 'Las fotos no coinciden con el departamento real',
      fecha_ocultamiento = NOW() - INTERVAL 1 DAY
  WHERE id_alojamiento = @alojamiento_ocultado AND @cliente IS NOT NULL;

-- Favoritos: 6 alojamientos activos con fechas distintas
INSERT INTO favorito (id_usuario, id_alojamiento, fecha_alta)
SELECT @cliente, id_alojamiento, NOW() - INTERVAL 1 DAY
FROM alojamiento
WHERE @cliente IS NOT NULL AND activo = 1 AND id_anfitrion <> @cliente
ORDER BY id_alojamiento LIMIT 1 OFFSET 0;

INSERT INTO favorito (id_usuario, id_alojamiento, fecha_alta)
SELECT @cliente, id_alojamiento, NOW() - INTERVAL 2 DAY
FROM alojamiento
WHERE @cliente IS NOT NULL AND activo = 1 AND id_anfitrion <> @cliente
ORDER BY id_alojamiento LIMIT 1 OFFSET 1;

INSERT INTO favorito (id_usuario, id_alojamiento, fecha_alta)
SELECT @cliente, id_alojamiento, NOW() - INTERVAL 3 DAY
FROM alojamiento
WHERE @cliente IS NOT NULL AND activo = 1 AND id_anfitrion <> @cliente
ORDER BY id_alojamiento LIMIT 1 OFFSET 2;

INSERT INTO favorito (id_usuario, id_alojamiento, fecha_alta)
SELECT @cliente, id_alojamiento, NOW() - INTERVAL 4 DAY
FROM alojamiento
WHERE @cliente IS NOT NULL AND activo = 1 AND id_anfitrion <> @cliente
ORDER BY id_alojamiento LIMIT 1 OFFSET 3;

INSERT INTO favorito (id_usuario, id_alojamiento, fecha_alta)
SELECT @cliente, id_alojamiento, NOW() - INTERVAL 5 DAY
FROM alojamiento
WHERE @cliente IS NOT NULL AND activo = 1 AND id_anfitrion <> @cliente
ORDER BY id_alojamiento LIMIT 1 OFFSET 4;

INSERT INTO favorito (id_usuario, id_alojamiento, fecha_alta)
SELECT @cliente, id_alojamiento, NOW() - INTERVAL 6 DAY
FROM alojamiento
WHERE @cliente IS NOT NULL AND activo = 1 AND id_anfitrion <> @cliente
ORDER BY id_alojamiento LIMIT 1 OFFSET 5;

-- Reportes pendientes
-- Alojamiento por fotos enganosas
INSERT INTO reporte (id_autor, id_objetivo, tipo, motivo, estado, accion_tomada, fecha_creacion, fecha_resolucion)
SELECT @cliente, @alojamiento_reporte, 'alojamiento', 'fotos_enganosas', 'pendiente', NULL, NOW(), NULL
WHERE @cliente IS NOT NULL AND @alojamiento_reporte IS NOT NULL;

-- Cliente reportado por anfitrion
INSERT INTO reporte (id_autor, id_objetivo, tipo, motivo, estado, accion_tomada, fecha_creacion, fecha_resolucion)
SELECT @anfitrion, @cliente, 'usuario', 'mal_comportamiento', 'pendiente', NULL, NOW(), NULL
WHERE @cliente IS NOT NULL AND @anfitrion IS NOT NULL;

-- Anfitrion reportado por cliente
INSERT INTO reporte (id_autor, id_objetivo, tipo, motivo, estado, accion_tomada, fecha_creacion, fecha_resolucion)
SELECT @cliente, @anfitrion, 'usuario', 'cobro_por_fuera', 'pendiente', NULL, NOW(), NULL
WHERE @cliente IS NOT NULL AND @anfitrion IS NOT NULL;

-- Reportes resueltos
INSERT INTO reporte (id_autor, id_objetivo, tipo, motivo, estado, accion_tomada, fecha_creacion, fecha_resolucion)
SELECT @cliente, @anfitrion, 'usuario', 'trato_ofensivo', 'resuelto', 'descartar', NOW() - INTERVAL 3 DAY, NOW() - INTERVAL 1 DAY
WHERE @cliente IS NOT NULL AND @anfitrion IS NOT NULL;

INSERT INTO reporte (id_autor, id_objetivo, tipo, motivo, estado, accion_tomada, fecha_creacion, fecha_resolucion)
SELECT @cliente, @alojamiento_ocultado, 'alojamiento', 'fotos_enganosas', 'resuelto', 'ocultar_alojamiento', NOW() - INTERVAL 2 DAY, NOW() - INTERVAL 1 DAY
WHERE @cliente IS NOT NULL AND @alojamiento_ocultado IS NOT NULL;

-- Mensajes de la reserva confirmada (5 alternados, ultimo del anfitrion sin leer)
INSERT INTO mensaje (id_reserva, id_autor, texto, fecha_envio, leido)
SELECT @reserva_confirmada, @anfitrion, 'Hola, ¿a qué hora pensás llegar?', NOW() - INTERVAL 5 DAY, 1
WHERE @reserva_confirmada IS NOT NULL AND @anfitrion IS NOT NULL;

INSERT INTO mensaje (id_reserva, id_autor, texto, fecha_envio, leido)
SELECT @reserva_confirmada, @cliente, 'Estaré llegando alrededor de las 15 hs.', NOW() - INTERVAL 4 DAY, 1
WHERE @reserva_confirmada IS NOT NULL AND @cliente IS NOT NULL;

INSERT INTO mensaje (id_reserva, id_autor, texto, fecha_envio, leido)
SELECT @reserva_confirmada, @anfitrion, 'Perfecto, te dejo las llaves en la recepción.', NOW() - INTERVAL 3 DAY, 1
WHERE @reserva_confirmada IS NOT NULL AND @anfitrion IS NOT NULL;

INSERT INTO mensaje (id_reserva, id_autor, texto, fecha_envio, leido)
SELECT @reserva_confirmada, @cliente, '¿Hay lugar para estacionar?', NOW() - INTERVAL 2 DAY, 1
WHERE @reserva_confirmada IS NOT NULL AND @cliente IS NOT NULL;

INSERT INTO mensaje (id_reserva, id_autor, texto, fecha_envio, leido)
SELECT @reserva_confirmada, @anfitrion, 'Sí, hay cochera disponible sin cargo.', NOW() - INTERVAL 1 DAY, 0
WHERE @reserva_confirmada IS NOT NULL AND @anfitrion IS NOT NULL;

-- Mensajes de la reserva finalizada (3, todos leidos)
INSERT INTO mensaje (id_reserva, id_autor, texto, fecha_envio, leido)
SELECT @reserva_finalizada, @anfitrion, 'Gracias por todo, la estadía fue excelente.', NOW() - INTERVAL 7 DAY, 1
WHERE @reserva_finalizada IS NOT NULL AND @anfitrion IS NOT NULL;

INSERT INTO mensaje (id_reserva, id_autor, texto, fecha_envio, leido)
SELECT @reserva_finalizada, @cliente, 'Gracias a vos, volveré pronto.', NOW() - INTERVAL 6 DAY, 1
WHERE @reserva_finalizada IS NOT NULL AND @cliente IS NOT NULL;

INSERT INTO mensaje (id_reserva, id_autor, texto, fecha_envio, leido)
SELECT @reserva_finalizada, @anfitrion, '¡Te esperamos!', NOW() - INTERVAL 5 DAY, 1
WHERE @reserva_finalizada IS NOT NULL AND @anfitrion IS NOT NULL;

-- Notificaciones para el cliente demo (4 avisos, 2 sin leer)
INSERT INTO notificacion (id_destinatario, tipo, texto, enlace, leida, fecha_creacion)
SELECT @cliente, 'reserva_confirmada', 'Tu reserva fue confirmada', CONCAT('/mis-reservas/', @reserva_confirmada), 0, NOW() - INTERVAL 1 DAY
WHERE @cliente IS NOT NULL AND @reserva_confirmada IS NOT NULL;

INSERT INTO notificacion (id_destinatario, tipo, texto, enlace, leida, fecha_creacion)
SELECT @cliente, 'pago_acreditado', 'El pago fue acreditado', CONCAT('/mis-reservas/', @reserva_confirmada), 1, NOW() - INTERVAL 2 DAY
WHERE @cliente IS NOT NULL AND @reserva_confirmada IS NOT NULL;

INSERT INTO notificacion (id_destinatario, tipo, texto, enlace, leida, fecha_creacion)
SELECT @cliente, 'mensaje_nuevo', 'Tenés un mensaje nuevo', CONCAT('/mis-reservas/', @reserva_confirmada, '#mensajes'), 0, NOW() - INTERVAL 1 HOUR
WHERE @cliente IS NOT NULL AND @reserva_confirmada IS NOT NULL;

INSERT INTO notificacion (id_destinatario, tipo, texto, enlace, leida, fecha_creacion)
SELECT @cliente, 'reporte_resuelto', 'Tu reporte fue revisado', '', 1, NOW() - INTERVAL 3 DAY
WHERE @cliente IS NOT NULL;

-- Notificaciones para el anfitrion demo (3 avisos)
INSERT INTO notificacion (id_destinatario, tipo, texto, enlace, leida, fecha_creacion)
SELECT @anfitrion, 'reserva_solicitada', 'Tienes una nueva solicitud de reserva', CONCAT('/anfitrion/reservas/', @reserva_solicitada), 0, NOW() - INTERVAL 1 DAY
WHERE @anfitrion IS NOT NULL AND @reserva_solicitada IS NOT NULL;

INSERT INTO notificacion (id_destinatario, tipo, texto, enlace, leida, fecha_creacion)
SELECT @anfitrion, 'pago_acreditado', 'El pago fue acreditado', CONCAT('/anfitrion/reservas/', @reserva_confirmada), 1, NOW() - INTERVAL 2 DAY
WHERE @anfitrion IS NOT NULL AND @reserva_confirmada IS NOT NULL;

INSERT INTO notificacion (id_destinatario, tipo, texto, enlace, leida, fecha_creacion)
SELECT @anfitrion, 'mensaje_nuevo', 'Tenés un mensaje nuevo', CONCAT('/anfitrion/reservas/', @reserva_confirmada, '#mensajes'), 0, NOW() - INTERVAL 1 HOUR
WHERE @anfitrion IS NOT NULL AND @reserva_confirmada IS NOT NULL;

-- Notificacion para cada administrador: nuevo reporte sin leer
INSERT INTO notificacion (id_destinatario, tipo, texto, enlace, leida, fecha_creacion)
SELECT id_usuario, 'reporte_nuevo', 'Nuevo reporte', '/admin/reportes', 0, NOW()
FROM usuario
WHERE tipo = 'admin' AND @cliente IS NOT NULL;

COMMIT;

-- GUIA de la demo final
--
-- Cliente
--   email: cliente.demo.mdp.alojame@gmail.com
--   para ver: 6 favoritos, 4 notificaciones (2 sin leer), conversacion con un
--             mensaje sin leer en la reserva confirmada, reportes propios
-- Anfitrion
--   email: anfitrion.demo.mdp.alojame@gmail.com
--   para ver: 3 notificaciones, conversaciones del lado anfitrion
-- Administrador
--   para ver: 3 reportes pendientes y 2 resueltos; el Loft de diseno en Plaza
--             Mitre queda oculto por el reporte resuelto con ocultar
