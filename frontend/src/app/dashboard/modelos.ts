import { Semaforo } from '../core/semaforo';

/** Respuesta de GET /api/estadisticas/retos/{id}/ (backend, sección 3). */
export interface EstadisticasReto {
  reto: { id: number; titulo: string; estado: string };
  semanas: { total: number; promedio_porcentaje: number; maximo_porcentaje: number };
  avances: { total: number; por_fecha: AvancesDelDia[] };
}

export interface AvancesDelDia {
  fecha: string; // 'AAAA-MM-DD'
  cantidad: number;
  porcentaje_max: number;
}

/** Una barra del gráfico semanal. */
export interface BarraSemana {
  semana: number;
  porcentaje: number;
  semaforo: Semaforo;
}

/** Todo lo que pinta el dashboard, ya calculado. */
export interface Dashboard {
  titulo: string;
  cumplimiento: number; // promedio de las semanas cerradas (frontend)
  promedioGeneral: number; // promedio de todas las semanas (backend)
  conteo: Record<Semaforo, number>;
  semanaActual: BarraSemana | null;
  racha: number;
  barras: BarraSemana[];
  avancesTotales: number;
  avancesPorFecha: AvancesDelDia[];
}