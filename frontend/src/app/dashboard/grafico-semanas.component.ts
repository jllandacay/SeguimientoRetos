import { Component, computed, input } from '@angular/core';

import { COLOR_SEMAFORO, ETIQUETA_SEMAFORO } from '../core/semaforo';
import { BarraSemana } from './modelos';

const ANCHO = 320;
const ALTO = 180;
const MARGEN = 24;

@Component({
  selector: 'app-grafico-semanas',
  template: `
    <figure>
      <svg [attr.viewBox]="'0 0 ' + ancho + ' ' + alto" role="img" aria-label="Porcentaje alcanzado en cada semana">
        <line class="meta" [attr.x1]="margen" [attr.x2]="ancho" [attr.y1]="margen" [attr.y2]="margen" />
        <text class="eje" x="0" [attr.y]="margen + 4">100</text>

        @for (b of geometria(); track b.semana) {
          <rect
            [attr.x]="b.x" [attr.y]="b.y" [attr.width]="b.ancho" [attr.height]="b.alto"
            rx="4" [style.fill]="b.color"
          >
            <title>Semana {{ b.semana }}: {{ b.porcentaje }} % ({{ b.etiqueta }})</title>
          </rect>
          <text class="eje" [attr.x]="b.x + b.ancho / 2" [attr.y]="alto - 6" text-anchor="middle">
            S{{ b.semana }}
          </text>
        }
      </svg>
      <figcaption>La línea punteada marca la meta del 100 %. Pasa el cursor sobre una barra para ver su valor.</figcaption>
    </figure>
  `,
  styles: `
    :host {
      display: block;
    }
    figure {
      margin: 0;
    }
    svg {
      width: 100%;
      height: auto;
    }
    .meta {
      stroke: var(--ion-color-medium);
      stroke-dasharray: 4 4;
    }
    .eje {
      font-size: 10px;
      fill: var(--ion-color-medium);
    }
    rect {
      transition: height 0.4s ease, y 0.4s ease;
    }
    figcaption {
      font-size: 0.8rem;
      color: var(--ion-color-medium);
    }
  `,
})
export class GraficoSemanasComponent {
  readonly barras = input.required<BarraSemana[]>();

  protected readonly ancho = ANCHO;
  protected readonly alto = ALTO;
  protected readonly margen = MARGEN;

  /** Convierte cada semana en un rectángulo con posición, tamaño y color. */
  protected readonly geometria = computed(() => {
    const barras = this.barras();
    const alturaUtil = ALTO - MARGEN * 2; // espacio entre la línea de meta y el eje inferior
    const paso = (ANCHO - MARGEN) / Math.max(barras.length, 1); // ancho reservado por barra
    return barras.map((b, i) => {
      const alto = Math.max((b.porcentaje / 100) * alturaUtil, 2); // mínimo 2 px para que se vea el 0 %
      return {
        ...b,
        x: MARGEN + i * paso + paso * 0.15,
        ancho: paso * 0.7,
        y: ALTO - MARGEN - alto,
        alto,
        color: `var(--ion-color-${COLOR_SEMAFORO[b.semaforo]})`,
        etiqueta: ETIQUETA_SEMAFORO[b.semaforo],
      };
    });
  });
}
