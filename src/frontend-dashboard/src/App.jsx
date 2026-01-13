import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [metrics, setMetrics] = useState({ cpu: 0, ram: 0, timestamp: '--:--' })
  const [conectado, setConectado] = useState(false)

  const fetchMetrics = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/monitor/metricas/actuales/`)
      
      if (!response.ok) {
        throw new Error('Error en respuesta del servidor')
      }

      const data = await response.json()
      setMetrics(data)
      setConectado(true)
    } catch (error) {
      console.error("Error conectando con el servidor:", error)
      setConectado(false)
    }
  }

  useEffect(() => {
    fetchMetrics()
    const interval = setInterval(fetchMetrics, 200) 
    return () => clearInterval(interval)
  }, [])

  const analizarEstado = (valor) => {
    if (valor < 50) return { texto: 'ÓPTIMO', color: '#4ade80', clase: 'estado-ok' }
    if (valor < 80) return { texto: 'ALTO', color: '#facc15', clase: 'estado-warn' }
    return { texto: 'CRÍTICO', color: '#ef4444', clase: 'estado-danger' }
  }

  const estadoCPU = analizarEstado(metrics.cpu)
  const estadoRAM = analizarEstado(metrics.ram)

  return (
    <div className="dashboard-container">
      {/* OFFLINE-ONLINE */}
      <div style={{ 
          position: 'absolute', top: 20, right: 20, 
          display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem' 
      }}>
        <div style={{
          width: 10, height: 10, borderRadius: '50%',
          backgroundColor: conectado ? '#4ade80' : '#ef4444',
          boxShadow: conectado ? '0 0 10px #4ade80' : 'none'
        }}></div>
        {conectado ? 'ONLINE' : 'OFFLINE'}
      </div>

      <h1>MONITOR DE SISTEMA</h1>
      
      {/* TARJETA CPU */}
      <div className="metric-card">
        <div className="label-row">
          <span>CPU (Procesador)</span>
          <span style={{color: estadoCPU.color, fontWeight: 'bold'}}>
            {metrics.cpu.toFixed(1)}% ({estadoCPU.texto})
          </span>
        </div>
        <div className="progress-bg">
          <div 
            className="progress-fill" 
            style={{ width: `${metrics.cpu}%`, backgroundColor: estadoCPU.color }}
          ></div>
        </div>
      </div>

      {/* TARJETA RAM */}
      <div className="metric-card">
        <div className="label-row">
          <span>RAM (Memoria)</span>
          <span style={{color: estadoRAM.color, fontWeight: 'bold'}}>
             {metrics.ram.toFixed(1)}% ({estadoRAM.texto})
          </span>
        </div>
        <div className="progress-bg">
          <div 
            className="progress-fill" 
            style={{ width: `${metrics.ram}%`, backgroundColor: estadoRAM.color }}
          ></div>
        </div>
      </div>

      <p style={{fontSize: '0.8rem', color: '#64748b', marginTop: '20px'}}>
        Última actualización: {metrics.timestamp}
      </p>

      {!conectado && (
        <div style={{color: '#ef4444', marginTop: '10px', fontSize: '0.9rem'}}>
          No se detecta el servidor Backend
        </div>
      )}
    </div>
  )
}

export default App