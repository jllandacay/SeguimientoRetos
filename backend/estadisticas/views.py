from django.db.models import Avg, Count, Max
from django.shortcuts import get_object_or_404
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework.response import Response
from rest_framework.views import APIView

from retos.models import Reto


class EstadisticasRetoView(APIView):
    """Cifras agregadas de un reto, calculadas por la base de datos."""

    @extend_schema(responses={200: OpenApiTypes.OBJECT})
    def get(self, request, reto_id):
        reto = get_object_or_404(Reto, pk=reto_id)

        # Una sola consulta SQL: SELECT COUNT(id), AVG(porcentaje), MAX(porcentaje) ...
        semanas = reto.tareas.aggregate(
            total=Count('id'),
            promedio=Avg('porcentaje'),
            maximo=Max('porcentaje'),
        )

        # GROUP BY fecha: cuántos avances hubo cada día y el porcentaje más alto de ese día.
        avances_por_fecha = (
            reto.avances.values('fecha')
            .annotate(cantidad=Count('id'), porcentaje_max=Max('porcentaje'))
            .order_by('fecha')
        )

        return Response({
            'reto': {'id': reto.id, 'titulo': reto.titulo, 'estado': reto.estado},
            'semanas': {
                'total': semanas['total'],
                'promedio_porcentaje': round(semanas['promedio'] or 0, 1),
                'maximo_porcentaje': semanas['maximo'] or 0,
            },
            'avances': {
                'total': reto.avances.count(),
                'por_fecha': list(avances_por_fecha),
            },
        })
