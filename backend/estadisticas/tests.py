from datetime import date, timedelta

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from retos.models import Avance, Reto, TareaSemanal


class EstadisticasTests(APITestCase):
    def setUp(self):
        self.reto = Reto.objects.create(titulo='Reto con datos', fecha_inicio=date(2026, 11, 16))
        lunes = date(2026, 11, 16)
        for semana, porcentaje in [(7, 100), (8, 40), (9, 0)]:
            desde = lunes + timedelta(weeks=semana - 7)
            TareaSemanal.objects.create(
                reto=self.reto, semana=semana, porcentaje=porcentaje,
                fecha_inicio=desde, fecha_fin=desde + timedelta(days=6),
            )
        Avance.objects.create(reto=self.reto, fecha=date(2026, 11, 18), descripcion='A', porcentaje=20)
        Avance.objects.create(reto=self.reto, fecha=date(2026, 11, 18), descripcion='B', porcentaje=35)
        Avance.objects.create(reto=self.reto, fecha=date(2026, 11, 20), descripcion='C', porcentaje=50)
        self.url = reverse('estadisticas-reto', args=[self.reto.id])

    def test_totales_y_promedio_de_semanas(self):
        respuesta = self.client.get(self.url)
        self.assertEqual(respuesta.status_code, status.HTTP_200_OK)
        semanas = respuesta.data['semanas']
        self.assertEqual(semanas['total'], 3)
        self.assertEqual(semanas['promedio_porcentaje'], 46.7)  # (100 + 40 + 0) / 3
        self.assertEqual(semanas['maximo_porcentaje'], 100)

    def test_avances_agrupados_por_fecha(self):
        avances = self.client.get(self.url).data['avances']
        self.assertEqual(avances['total'], 3)
        self.assertEqual(len(avances['por_fecha']), 2)        # dos días distintos
        self.assertEqual(avances['por_fecha'][0]['cantidad'], 2)
        self.assertEqual(avances['por_fecha'][0]['porcentaje_max'], 35)

    def test_reto_inexistente_responde_404(self):
        respuesta = self.client.get(reverse('estadisticas-reto', args=[9999]))
        self.assertEqual(respuesta.status_code, status.HTTP_404_NOT_FOUND)
