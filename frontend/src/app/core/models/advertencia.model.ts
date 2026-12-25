/// Espejo de AdvertenciaDTO: un llamado de atencion de la moderacion (SCRUM-101)
export interface Advertencia {
  id: number;
  motivo: string;
  etiquetaMotivo: string;
  detalle: string | null;
  nombreAdmin: string;
  fecha: string;
}
