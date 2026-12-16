import { Component, input } from '@angular/core';

@Component({
  selector: 'app-tarjeta-kpi',
  template: `
    <article class="kpi" [style.--acento]="color()">
      <h3>{{ titulo() }}</h3>
      <p class="valor">{{ valor() }}</p>
      @if (detalle()) {
        <p class="detalle">{{ detalle() }}</p>
      }
    </article>
  `,
  styles: `
    :host {
      display: block;
    }
    .kpi {
      height: 100%;
      box-sizing: border-box;
      padding: 14px 16px;
      border-radius: 12px;
      background: var(--ion-color-light);
      border-left: 6px solid var(--acento);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 4px;
    }
    h3 {
      margin: 0;
      font-size: 0.75rem;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--ion-color-medium);
    }
    .valor {
      margin: 0;
      font-size: clamp(1.5rem, 5vw, 2.25rem);
      font-weight: 700;
    }
    .detalle {
      margin: 0;
      font-size: 0.8rem;
      color: var(--ion-color-medium);
    }
  `,
})
export class TarjetaKpiComponent {
  readonly titulo = input.required<string>();
  readonly valor = input.required<string | number>();
  readonly detalle = input('');
  readonly color = input('var(--ion-color-primary)');
}