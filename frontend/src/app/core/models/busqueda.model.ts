/// Filtros de busqueda devueltos por el backend del interprete
export interface FiltrosBusqueda {
  texto: string | null;
  precioMin: number | null;
  precioMax: number | null;
  huespedes: number | null;
  servicios: number[];
  nombresServicios: string[];
  interpretado: boolean;
}
