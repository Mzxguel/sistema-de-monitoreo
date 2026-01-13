from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
import datetime

ultima_metrica = {
    "cpu": 0,
    "ram": 0,
    "timestamp": "Esperando..."
}

@api_view(['POST'])
def recibir_metricas(request):
    global ultima_metrica
    data = request.data
    
    ultima_metrica["cpu"] = data.get('cpu', 0)
    ultima_metrica["ram"] = data.get('ram', 0)
    ultima_metrica["timestamp"] = datetime.datetime.now().strftime("%H:%M:%S")
    
    return Response({"status": "recibido"}, status=status.HTTP_200_OK)

@api_view(['GET'])
def obtener_ultimas_metricas(request):
    global ultima_metrica
    
    return Response(ultima_metrica, status=status.HTTP_200_OK)