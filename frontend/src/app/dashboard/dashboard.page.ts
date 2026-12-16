import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  distinctUntilChanged,
  filter,
  map,
  of,
  switchMap,
  take,
  tap,
} from 'rxjs';

import { mensajeError } from '../core/retos-api.service';
import { COLOR_SEMAFORO, ETIQUETA_SEMAFORO, Semaforo } from '../core/semaforo';
import { SeguimientoService } from '../core/seguimiento.service';
import { AnilloProgresoComponent } from './anillo-progreso.component';
import { construirDashboard } from './dashboard';
import { EstadisticasApi } from './estadisticas-api.service';
import { GraficoAvancesComponent } from './grafico-avances.component';
import { GraficoSemanasComponent } from './grafico-semanas.component';
import { TarjetaKpiComponent } from './tarjeta-kpi.component';

@Component({
  selector: 'app-dashboard',
  imports: [
    AsyncPipe, IonBackButton, IonButtons, IonContent, IonHeader, IonItem, IonSelect,
    IonSelectOption, IonText, IonTitle, IonToolbar,
    AnilloProgresoComponent, GraficoAvancesComponent, GraficoSemanasComponent, TarjetaKpiComponent,
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/retos"></ion-back-button>
        </ion-buttons>
        <ion-title>Dashboard</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <ion-item lines="none" class="selector">
        <ion-select
          label="Reto" labelPlacement="stacked" interface="popover"
          [value]="retoId$ | async"
          (ionChange)="seleccionar($any($event).detail.value)"
        >
          @for (reto of retos$ | async; track reto.id) {
            <ion-select-option [value]="reto.id">{{ reto.titulo }}</ion-select-option>
          }
        </ion-select>
      </ion-item>

      @if (error$ | async; as error) {
        <ion-text color="danger"><p>{{ error }}</p></ion-text>
      }

      @if (dashboard$ | async; as d) {
        <main class="tablero">
          <header class="cabecera">
            <h1>{{ d.titulo }}</h1>
            <p class="leyenda">
              @for (clave of claves; track clave) {
                <span
                  class="pastilla"
                  [style.background]="'var(--ion-color-' + color[clave] + ')'"
                  [style.color]="'var(--ion-color-' + color[clave] + '-contrast)'"
                >{{ etiqueta[clave] }}: {{ d.conteo[clave] }}</span>
              }
            </p>
          </header>

          <section class="kpis" aria-label="Indicadores principales">
            <app-tarjeta-kpi
              titulo="Cumplimiento" [valor]="d.cumplimiento + ' %'"
              detalle="Promedio de las semanas cerradas" color="var(--ion-color-success)" />
            <app-tarjeta-kpi
              titulo="Promedio general" [valor]="d.promedioGeneral + ' %'"
              detalle="Todas las semanas (backend)" />
            <app-tarjeta-kpi
              titulo="Racha verde" [valor]="d.racha"
              detalle="Semanas cumplidas seguidas" color="var(--ion-color-warning)" />
            <app-tarjeta-kpi
              titulo="Avances" [valor]="d.avancesTotales"
              detalle="Registros en la bitácora" color="var(--ion-color-tertiary)" />
          </section>

          <section class="panel actual" aria-labelledby="titulo-actual">
            <h2 id="titulo-actual">Semana en curso</h2>
            @if (d.semanaActual; as s) {
              <app-anillo-progreso [porcentaje]="s.porcentaje" [etiqueta]="'Semana ' + s.semana" />
            } @else {
              <p>No hay una semana en curso.</p>
            }
          </section>

          <section class="panel semanas" aria-labelledby="titulo-semanas">
            <h2 id="titulo-semanas">Avance por semana</h2>
            <app-grafico-semanas [barras]="d.barras" />
          </section>

          <section class="panel bitacora" aria-labelledby="titulo-bitacora">
            <h2 id="titulo-bitacora">Bitácora de avances</h2>
            <app-grafico-avances [puntos]="d.avancesPorFecha" />
          </section>
        </main>
      } @else if (!(error$ | async)) {
        <ion-text color="medium"><p>Cargando…</p></ion-text>
      }
    </ion-content>
  `,
  styles: `
    /* ---------- Teléfono (por defecto): una columna ---------- */
    .tablero {
      display: grid;
      gap: 16px;
      grid-template-columns: 1fr;
      grid-template-areas:
        'cabecera'
        'kpis'
        'actual'
        'semanas'
        'bitacora';
    }
    .cabecera { grid-area: cabecera; }
    .kpis     { grid-area: kpis; }
    .actual   { grid-area: actual; }
    .semanas  { grid-area: semanas; }
    .bitacora { grid-area: bitacora; }

    .cabecera h1 {
      margin: 0 0 8px;
      font-size: clamp(1.3rem, 4vw, 1.8rem);
    }
    .leyenda {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin: 0;
    }
    .pastilla {
      padding: 2px 10px;
      border-radius: 999px;
      font-size: 0.8rem;
    }

    .kpis {
      display: grid;
      gap: 12px;
      grid-template-columns: repeat(2, 1fr);
    }

    .panel {
      padding: 16px;
      border-radius: 12px;
      background: var(--ion-background-color, #fff);
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12);
    }
    .panel h2 {
      margin: 0 0 12px;
      font-size: 1rem;
    }
    .selector {
      max-width: 480px;
    }

    /* ---------- Tableta (768 px o más): dos columnas ---------- */
    @media (min-width: 768px) {
      .kpis {
        grid-template-columns: repeat(4, 1fr);
      }
      .tablero {
        grid-template-columns: 1fr 2fr;
        grid-template-areas:
          'cabecera cabecera'
          'kpis     kpis'
          'actual   semanas'
          'bitacora bitacora';
      }
    }

    /* ---------- PC (1200 px o más): tres columnas ---------- */
    @media (min-width: 1200px) {
      .tablero {
        max-width: 1400px;
        margin: 0 auto;
        grid-template-columns: 1fr 2fr 2fr;
        grid-template-areas:
          'cabecera cabecera cabecera'
          'kpis     kpis     kpis'
          'actual   semanas  bitacora';
      }
    }
  `,
})
export class DashboardPage {
  private readonly seguimiento = inject(SeguimientoService);
  private readonly api = inject(EstadisticasApi);

  protected readonly claves: Semaforo[] = ['VERDE', 'AMARILLO', 'ROJO', 'ABIERTA', 'PENDIENTE'];
  protected readonly color = COLOR_SEMAFORO;
  protected readonly etiqueta = ETIQUETA_SEMAFORO;

  protected readonly retos$ = this.seguimiento.retos$;
  protected readonly retoId$ = new BehaviorSubject<number | null>(null);
  protected readonly error$ = new BehaviorSubject<string | null>(null);

  /** Flujo principal: reto elegido → (estadísticas del backend + semanas evaluadas) → dashboard. */
  protected readonly dashboard$ = this.retoId$.pipe(
    filter((id): id is number => id !== null),
    distinctUntilChanged(),
    switchMap((id) =>
      combineLatest([this.api.obtener(id), this.seguimiento.semanasDeReto$(id)]).pipe(
        map(([estadisticas, semanas]) => construirDashboard(estadisticas, semanas)),
        tap(() => this.error$.next(null)),
        catchError((e) => {
          this.error$.next(mensajeError(e));
          return of(null);
        }),
      ),
    ),
  );

  constructor() {
    // Al abrir la página, selecciona el primer reto de la lista.
    this.retos$.pipe(take(1), takeUntilDestroyed()).subscribe((retos) => {
      if (retos.length > 0) {
        this.retoId$.next(retos[0].id);
      }
    });
  }

  protected seleccionar(id: number | string): void {
    this.retoId$.next(Number(id));
  }
}