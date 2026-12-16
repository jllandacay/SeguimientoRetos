import { SemanaEvaluada } from '../core/semaforo';
import { BarraSemana, Dashboard, EstadisticasReto } from './modelos';

/** Une las estadísticas del backend con las semanas evaluadas del frontend. */
export function construirDashboard(
  estadisticas: EstadisticasReto,
  semanas: SemanaEvaluada[],
): Dashboard {
  const ordenadas = [...semanas].sort((a, b) => a.semana - b.semana);
  const cerradas = ordenadas.filter((s) => s.cerrada);

  const conteo = { PENDIENTE: 0, ABIERTA: 0, VERDE: 0, AMARILLO: 0, ROJO: 0 };
  for (const semana of ordenadas) {
    conteo[semana.semaforo]++;
  }

  const cumplimiento = cerradas.length
    ? Math.round(cerradas.reduce((suma, s) => suma + s.porcentaje, 0) / cerradas.length)
    : 0;

  const actual = ordenadas.find((s) => s.semaforo === 'ABIERTA');

  return {
    titulo: estadisticas.reto.titulo,
    cumplimiento,
    promedioGeneral: estadisticas.semanas.promedio_porcentaje,
    conteo,
    semanaActual: actual ? aBarra(actual) : null,
    racha: rachaDeVerdes(cerradas),
    barras: ordenadas.map(aBarra),
    avancesTotales: estadisticas.avances.total,
    avancesPorFecha: estadisticas.avances.por_fecha,
  };
}

function aBarra(semana: SemanaEvaluada): BarraSemana {
  return { semana: semana.semana, porcentaje: semana.porcentaje, semaforo: semana.semaforo };
}

/** Semanas verdes seguidas, contando hacia atrás desde la última semana cerrada. */
export function rachaDeVerdes(cerradas: SemanaEvaluada[]): number {
  let racha = 0;
  for (let i = cerradas.length - 1; i >= 0 && cerradas[i].semaforo === 'VERDE'; i--) {
    racha++;
  }
  return racha;
}
