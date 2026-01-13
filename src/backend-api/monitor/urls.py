from django.urls import path
from . import views

urlpatterns = [
    path('metricas/', views.recibir_metricas, name='recibir_metricas'),

    path('metricas/actuales/', views.obtener_ultimas_metricas, name='obtener_actuales'),
]