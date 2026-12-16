import { Component, ElementRef, afterRenderEffect, input, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, fromEvent, map } from 'rxjs';

import { fechaCorta } from '../core/semaforo';
import { AvancesDelDia } from './modelos';

@Component({
  selector: 'app-grafico-avances',
  template: `
    <figure>
      <canvas #lienzo role="img" aria-label="Evolución del porcentaje registrado en la bitácora"></canvas>
      <figcaption>
        @if (puntos().length === 0) {
          Aún no hay avances en la bitácora.
        } @else {
          Porcentaje más alto registrado cada día ({{ puntos().length }} día(s) con avances).
        }
      </figcaption>
    </figure>
  `,
  styles: `
    :host {
      display: block;
    }
    figure {
      margin: 0;
    }
    canvas {
      display: block;
      width: 100%;
      height: 180px;
    }
    figcaption {
      font-size: 0.8rem;
      color: var(--ion-color-medium);
    }
  `,
})
export class GraficoAvancesComponent {
  readonly puntos = input.required<AvancesDelDia[]>();

  /** Referencia al elemento <canvas #lienzo> de la plantilla. */
  private readonly lienzo = viewChild.required<ElementRef<HTMLCanvasElement>>('lienzo');

  /** Flujo reactivo: ancho de la ventana cada vez que cambia (girar el teléfono, redimensionar). */
  private readonly anchoVentana = toSignal(
    fromEvent(window, 'resize').pipe(
      debounceTime(200),
      map(() => window.innerWidth),
    ),
    { initialValue: window.innerWidth },
  );

  constructor() {
    // Se ejecuta después de pintar la vista y cada vez que cambian puntos() o anchoVentana().
    afterRenderEffect(() => {
      this.anchoVentana();
      dibujar(this.lienzo().nativeElement, this.puntos());
    });
  }
}

/** Dibuja el gráfico completo sobre el canvas. */
function dibujar(canvas: HTMLCanvasElement, puntos: AvancesDelDia[]): void {
  // 1. Ajustar la resolución a la pantalla (nítido en móviles con pantalla de alta densidad).
  const escala = window.devicePixelRatio || 1;
  const ancho = canvas.clientWidth;
  const alto = canvas.clientHeight;
  canvas.width = ancho * escala;
  canvas.height = alto * escala;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return;
  }
  ctx.scale(escala, escala);
  ctx.clearRect(0, 0, ancho, alto);

  // 2. Leer los colores de las variables CSS de Ionic.
  const estilos = getComputedStyle(canvas);
  const colorLinea = estilos.getPropertyValue('--ion-color-primary').trim() || '#3880ff';
  const colorTexto = estilos.getPropertyValue('--ion-color-medium').trim() || '#92949c';

  const margen = 28;
  const alturaUtil = alto - margen * 2;
  const yDe = (porcentaje: number) => alto - margen - (porcentaje / 100) * alturaUtil;

  // 3. Líneas guía de 0 %, 50 % y 100 %.
  ctx.font = '11px sans-serif';
  ctx.fillStyle = colorTexto;
  ctx.strokeStyle = colorTexto;
  ctx.lineWidth = 1;
  for (const valor of [0, 50, 100]) {
    const y = yDe(valor);
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.moveTo(margen, y);
    ctx.lineTo(ancho, y);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillText(String(valor), 0, y + 4);
  }

  if (puntos.length === 0) {
    return;
  }

  // 4. Calcular la posición de cada punto.
  const anchoUtil = ancho - margen * 2;
  const coordenadas = puntos.map((p, i) => ({
    x: puntos.length === 1 ? margen + anchoUtil / 2 : margen + (i * anchoUtil) / (puntos.length - 1),
    y: yDe(p.porcentaje_max),
  }));

  // 5. Trazar la línea.
  ctx.strokeStyle = colorLinea;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  coordenadas.forEach(({ x, y }, i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();

  // 6. Dibujar los puntos.
  ctx.fillStyle = colorLinea;
  for (const { x, y } of coordenadas) {
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 7. Fechas de inicio y fin bajo el eje.
  ctx.fillStyle = colorTexto;
  ctx.textAlign = 'left';
  ctx.fillText(fechaCorta(puntos[0].fecha), margen, alto - 8);
  if (puntos.length > 1) {
    ctx.textAlign = 'right';
    ctx.fillText(fechaCorta(puntos[puntos.length - 1].fecha), ancho, alto - 8);
  }
}