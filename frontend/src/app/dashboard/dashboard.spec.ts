import { evaluarSemana } from '../core/semaforo';
import { construirDashboard, rachaDeVerdes } from './dashboard';
import { EstadisticasReto } from './modelos';

const HOY = '2026-11-25'; // miércoles de la semana 8

function semana(numero: number, inicio: string, fin: string, porcentaje: number) {
  return evaluarSemana(
    {
      id: numero, reto: 1, reto_titulo: 'Reto', semana: numero,
      fecha_inicio: inicio, fecha_fin: fin, descripcion: '', porcentaje, actualizado: '',
    },
    HOY,
  );
}

const ESTADISTICAS: EstadisticasReto = {
  reto: { id: 1, titulo: 'Reto', estado: 'EN_CURSO' },
  semanas: { total: 4, promedio_porcentaje: 33.8, maximo_porcentaje: 100 },
  avances: { total: 0, por_fecha: [] },
};

const SEMANAS = [
  semana(6, '2026-11-09', '2026-11-15', 5), // cerrada en ROJO
  semana(7, '2026-11-16', '2026-11-22', 100), // cerrada en VERDE
  semana(8, '2026-11-23', '2026-11-29', 30), // ABIERTA (en curso)
  semana(9, '2026-11-30', '2026-12-06', 0), // PENDIENTE
];

describe('construirDashboard', () => {
  it('cuenta cuántas semanas hay de cada color', () => {
    const dashboard = construirDashboard(ESTADISTICAS, SEMANAS);
    expect(dashboard.conteo).toEqual({ PENDIENTE: 1, ABIERTA: 1, VERDE: 1, AMARILLO: 0, ROJO: 1 });
  });

  it('el cumplimiento promedia solo las semanas cerradas', () => {
    // (5 + 100) / 2 = 52,5 → 53
    expect(construirDashboard(ESTADISTICAS, SEMANAS).cumplimiento).toBe(53);
  });

  it('identifica la semana en curso', () => {
    expect(construirDashboard(ESTADISTICAS, SEMANAS).semanaActual?.semana).toBe(8);
  });
});

describe('rachaDeVerdes', () => {
  it('cuenta las semanas verdes seguidas desde la última cerrada', () => {
    const cerradas = SEMANAS.filter((s) => s.cerrada);
    expect(rachaDeVerdes(cerradas)).toBe(1);
  });
});
