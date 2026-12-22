/// Espejo de ESTADOPAGO (backend).
export type EstadoPago = 'PENDIENTE' | 'PAGADO' | 'VENCIDO' | 'REEMBOLSADO_TOTAL' | 'REEMBOLSADO_PARCIAL';

/// Espejo de MOTIVOCANCELACION (backend).
export type MotivoCancelacion = 'ANFITRION' | 'CLIENTE_ANTICIPADA' | 'CLIENTE_TARDIA' | 'VENCIMIENTO_PAGO' | 'ADMIN';

/// Texto que ve el usuario para cada motivo de cancelacion (nunca el codigo interno)
export const ETIQUETA_MOTIVO_CANCELACION: Record<MotivoCancelacion, string> = {
  ANFITRION: 'El anfitrión canceló la reserva',
  CLIENTE_ANTICIPADA: 'El cliente canceló con 48 horas o más de anticipación',
  CLIENTE_TARDIA: 'El cliente canceló con menos de 48 horas de anticipación',
  VENCIMIENTO_PAGO: 'Venció el plazo de pago',
  ADMIN: 'Cancelada por la administración',
};

/// Espejo de PagoResponseDTO. Desglose financiero completo de una Reserva.
export interface Pago {
  idPago: number;
  montoBase: number;
  comisionPlataforma: number;
  comisionMercadopago: number;
  montoTotalCliente: number;
  estado: EstadoPago;
  urlCheckout: string | null;
  fechaLimitePago: string | null;
  fechaPago: string | null;
  fechaTransferencia: string | null;
  motivoCancelacion: MotivoCancelacion | null;
  montoReembolsadoCliente: number | null;
  montoRetenidoAnfitrion: number | null;
}
