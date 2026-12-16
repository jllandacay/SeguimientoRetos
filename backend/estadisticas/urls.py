from django.urls import path

from .views import EstadisticasRetoView

urlpatterns = [
    path('retos/<int:reto_id>/', EstadisticasRetoView.as_view(), name='estadisticas-reto'),
]