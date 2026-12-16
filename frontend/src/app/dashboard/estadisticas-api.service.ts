import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { urlApi } from '../core/api.config';
import { EstadisticasReto } from './modelos';

/** Llamadas HTTP del módulo dashboard. */
@Injectable({ providedIn: 'root' })
export class EstadisticasApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${urlApi()}/estadisticas`;

  obtener(retoId: number): Observable<EstadisticasReto> {
    return this.http.get<EstadisticasReto>(`${this.base}/retos/${retoId}/`);
  }
}
