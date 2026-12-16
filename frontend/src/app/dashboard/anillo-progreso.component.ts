import { Component, computed, input } from '@angular/core';

const RADIO = 52;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

@Component({
  selector: 'app-anillo-progreso',
  template: `
    <figure>
      <svg viewBox="0 0 120 120" role="img" [attr.aria-label]="etiqueta() + ': ' + porcentaje() + ' %'">
        <circle class="fondo" cx="60" cy="60" [attr.r]="radio" />
        <circle
          class="avance" cx="60" cy="60" [attr.r]="radio"
          [attr.stroke-dasharray]="circunferencia"
          [attr.stroke-dashoffset]="desplazamiento()"
        />
        <text x="60" y="60" text-anchor="middle" dominant-baseline="central">{{ porcentaje() }} %</text>
      </svg>
      <figcaption>{{ etiqueta() }}</figcaption>
    </figure>
  `,
  styles: `
    :host {
      display: block;
    }
    figure {
      margin: 0;
      text-align: center;
    }
    svg {
      width: 100%;
      max-width: 180px;
    }
    circle {
      fill: none;
      stroke-width: 12;
    }
    .fondo {
      stroke: var(--ion-color-light-shade);
    }
    .avance {
      stroke: var(--ion-color-primary);
      stroke-linecap: round;
      transform: rotate(-90deg);
      transform-origin: 60px 60px;
      transition: stroke-dashoffset 0.6s ease;
    }
    text {
      font-size: 22px;
      font-weight: 700;
      fill: var(--ion-text-color, #000);
    }
    figcaption {
      margin-top: 4px;
      font-size: 0.9rem;
      color: var(--ion-color-medium);
    }
  `,
})
export class AnilloProgresoComponent {
  readonly porcentaje = input.required<number>();
  readonly etiqueta = input('Avance');

  protected readonly radio = RADIO;
  protected readonly circunferencia = CIRCUNFERENCIA;

  /** Cuánto trazo se "esconde": 100 % → 0 (anillo lleno); 0 % → toda la circunferencia. */
  protected readonly desplazamiento = computed(() => {
    const limitado = Math.min(Math.max(this.porcentaje(), 0), 100);
    return CIRCUNFERENCIA * (1 - limitado / 100);
  });
}
