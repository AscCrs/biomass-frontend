<script setup>
import { ref, reactive, watch, nextTick, computed } from 'vue';
import Chart from 'chart.js/auto';
import FormularioCompuesto from './FormularioCompuesto.vue';
import apiClient from '@/services/api.js';

const numeroDeCompuestos = ref(2);
const mostrarResultados = ref(false);
const cargando = ref(false);
const errorApi = ref(null);
const datosCompuestos = reactive([]);

const inicializarDatos = (num) => {
  datosCompuestos.length = 0;
  for (let i = 0; i < num; i++) {
    datosCompuestos.push({ tipo: 'Residuos de madera', cantidad: 0, humedad: 0, materiaSeca: 0 });
  }
};

watch(numeroDeCompuestos, (newVal) => {
  inicializarDatos(newVal);
}, { immediate: true });

const tipoComponenteMap = {
  'Residuos de madera': 'madera',
  'Bagazo de caña': 'bagazo_de_cana',
  'Estiércol': 'estiercol',
  'Residuos de café': 'cafe',
};

const postData = computed(() => {
  return datosCompuestos.reduce((acc, comp) => {
    const apiKey = tipoComponenteMap[comp.tipo] || comp.tipo.toLowerCase();
    acc[apiKey] = {
      tonelaje: parseFloat(comp.cantidad) || 0,
      humedad_pct: parseFloat(comp.humedad) || 0,
      ms_pct: parseFloat(comp.materiaSeca) || 0
    };
    return acc;
  }, {});
});

const getEstadoInicialResultados = () => ({
  gananciaEnergetica: 0,
  totalBiomasa: 0,
  composicion: {},
});

const resultados = reactive(getEstadoInicialResultados());
const graficaResultadosCanvas = ref(null);
let graficaChartJS = null;

const validarFormulario = () => {
  const tiposSeleccionados = new Set();
  for (const comp of datosCompuestos) {
    if (tiposSeleccionados.has(comp.tipo)) {
      return `El tipo de biomasa '${comp.tipo}' está duplicado. Por favor, selecciona un tipo diferente.`;
    }
    tiposSeleccionados.add(comp.tipo);

    const cantidad = parseFloat(comp.cantidad);
    const humedad = parseFloat(comp.humedad);
    const materiaSeca = parseFloat(comp.materiaSeca);

    if (comp.cantidad === '' || isNaN(cantidad) || cantidad < 0) {
      return "La cantidad debe ser un número igual o mayor a cero.";
    }
    if (comp.humedad === '' || isNaN(humedad) || humedad < 0 || humedad > 100) {
      return `La humedad de '${comp.tipo}' debe ser un porcentaje entre 0 y 100.`;
    }
    if (comp.materiaSeca === '' || isNaN(materiaSeca) || materiaSeca < 0 || materiaSeca > 100) {
      return `La materia seca de '${comp.tipo}' debe ser un porcentaje entre 0 y 100.`;
    }
  }
  return null;
};

const renderizarGrafica = () => {
  if (!graficaResultadosCanvas.value) return;
  const ctx = graficaResultadosCanvas.value.getContext('2d');
  
  if (graficaChartJS) {
    graficaChartJS.destroy();
  }
  
  graficaChartJS = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: Object.keys(resultados.composicion).map(k => k.replace(/_/g, ' ')),
      datasets: [{
        data: Object.values(resultados.composicion).map(item => item.porcentaje),
        backgroundColor: ['rgba(255, 206, 86, 0.8)', 'rgba(54, 162, 235, 0.8)', 'rgba(255, 99, 132, 0.8)', 'rgba(75, 192, 192, 0.8)'],
        borderColor: ['rgba(255, 206, 86, 1)', 'rgba(54, 162, 235, 1)', 'rgba(255, 99, 132, 1)', 'rgba(75, 192, 192, 1)'],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom' }
      }
    }
  });
};

const calcularResultados = async () => {
  errorApi.value = null;
  const mensajeError = validarFormulario();
  if (mensajeError) {
    errorApi.value = mensajeError;
    return;
  }
  cargando.value = true;
  try {
    const response = await apiClient.post('/predict/', postData.value);
    
    resultados.gananciaEnergetica = response.data.energia_predicha_kwh;
    resultados.totalBiomasa = response.data.total_biomasa_ton;
    resultados.composicion = response.data.composicion;
    
    mostrarResultados.value = true;
    await nextTick();
    renderizarGrafica();
  } catch (err) {
    console.error("Error al conectar con la API:", err);
    errorApi.value = "No se pudo obtener la predicción. Revise los valores o la conexión.";
  } finally {
    cargando.value = false;
  }
};

const realizarOtroCalculo = () => {
  if (graficaChartJS) {
    graficaChartJS.destroy();
    graficaChartJS = null;
  }
  
  Object.assign(resultados, getEstadoInicialResultados());
  errorApi.value = null;
  mostrarResultados.value = false;
  inicializarDatos(numeroDeCompuestos.value);
};
</script>

<template>
  <div>
    <div v-if="!mostrarResultados">
      <div class="header">
        <h2>Cálculo de la predicción energética</h2>
      </div>
      <div class="form-card">
        <h3>Información de la biomasa</h3>
        <div class="form-group">
          <label for="compounds-select">Cantidad de compuestos</label>
          <select id="compounds-select" v-model.number="numeroDeCompuestos" class="select-input">
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
          </select>
        </div>
        
        <div v-if="errorApi" class="error-alert">{{ errorApi }}</div>
        
        <transition-group name="fade" tag="div" class="dynamic-forms-wrapper">
          <FormularioCompuesto
            v-for="n in numeroDeCompuestos"
            :key="n"
            :numero="n"
            :cantidadDisabled="false"
            v-model="datosCompuestos[n-1]"
          />
        </transition-group>
        
        <button class="calculate-btn" @click="calcularResultados" :disabled="cargando">
          {{ cargando ? 'Calculando...' : 'Calcular' }}
        </button>
      </div>
    </div>

    <div v-else>
      <div class="header">
        <h2>Resultados Obtenidos</h2>
      </div>
      <div class="results-grid">
        <div class="result-card chart-container">
          <canvas ref="graficaResultadosCanvas"></canvas>
        </div>
        <div class="result-card">
          <h4>Ganancia energética estimada:</h4>
          <p class="energy-value">{{ resultados.gananciaEnergetica.toFixed(2) }} kW</p>
        </div>
        <div class="result-card">
          <h4>Biomasa total procesada:</h4>
          <p class="energy-value secondary-value">{{ resultados.totalBiomasa.toFixed(2) }} Ton</p>
        </div>
        <div class="result-card recommendation-card">
          <h4>Recomendación para maximización:</h4>
          <p v-for="(value, key) in resultados.composicion" :key="key">
            <span class="capitalize">{{ key.replace('_', ' ') }}</span>: <strong>{{ value.porcentaje.toFixed(2) }}%</strong>
          </p>
        </div>
      </div>
      <button class="calculate-btn secondary" @click="realizarOtroCalculo">Realizar otro cálculo</button>
    </div>
  </div>
</template>

<style scoped>
/* --- ESTILOS GENERALES Y DE ALERTA --- */
.error-alert {
  background-color: #fef2f2;
  color: #991b1b;
  padding: 15px;
  border-radius: 8px;
  margin-top: 20px;
  margin-bottom: 20px;
  border: 1px solid #fecaca;
  text-align: center;
}

.fade-enter-active, .fade-leave-active { 
  transition: opacity 0.4s ease; 
}
.fade-enter, .fade-leave-to { 
  opacity: 0; 
}

/* --- ESTILOS BASE (MOBILE-FIRST) --- */

.header h2 { 
  /* Tamaño de fuente más pequeño para móviles */
  font-size: 28px; 
  color: #111827; 
  margin-top: 0; 
}

.form-card, .result-card { 
  background-color: #ffffff;
  /* Menos padding en pantallas pequeñas */
  padding: 20px; 
  border-radius: 8px; 
  box-shadow: 0 2px 4px rgba(0,0,0,0.05); 
}

.form-card h3 { 
  font-size: 18px; 
  margin-top: 0; 
  margin-bottom: 20px; 
  border-bottom: 1px solid #eee; 
  padding-bottom: 15px; 
}

.form-group { 
  margin-bottom: 20px; 
}
.form-group label { 
  display: block; 
  margin-bottom: 8px; 
  font-weight: 600; 
  color: #374151; 
}

.select-input { 
  width: 100px; 
  padding: 8px; 
  border-radius: 6px; 
  border: 1px solid #d1d5db; 
  font-size: 16px; 
}

.calculate-btn { 
  /* Botón a todo lo ancho en móviles para facilitar el toque */
  display: block; 
  width: 100%;
  margin-top: 20px;
  padding: 12px 25px; 
  font-size: 16px; 
  font-weight: 600; 
  color: #ffffff; 
  background-color: #4f46e5; 
  border: none; 
  border-radius: 6px; 
  cursor: pointer; 
  transition: background-color 0.2s; 
}
.calculate-btn:hover { 
  background-color: #4338ca; 
}
.calculate-btn:disabled {
  background-color: #a5b4fc;
  cursor: not-allowed;
}
.calculate-btn.secondary { 
  background-color: #6b7280; 
}
.calculate-btn.secondary:hover { 
  background-color: #4b5563; 
}

/* --- ESTILOS DE LA VISTA DE RESULTADOS --- */

.results-grid { 
  display: grid; 
  /* Esta línea ya es responsiva: crea columnas flexibles que se apilan en móvil */
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px; 
  margin-bottom: 20px; 
}

.result-card { 
  display: flex; 
  flex-direction: column; 
  justify-content: center; 
}

.result-card h4 { 
  margin-top: 0; 
  margin-bottom: 15px; 
  color: #374151; 
}

.energy-value { 
  /* Tamaño de fuente ajustado para móviles */
  font-size: 2.2rem; 
  font-weight: bold; 
  color: #10b981; 
  text-align: center; 
  margin: 10px 0; 
}

.energy-value.secondary-value {
  color: #4f46e5;
  font-size: 2rem;
}

.recommendation-card p { 
  font-size: 1rem; 
  color: #4b5563; 
  margin: 5px 0; 
}

.capitalize {
  text-transform: capitalize;
}

.chart-container { 
  min-height: 300px;
  /* En móvil, el gráfico ocupa todo el ancho */
  grid-column: 1 / -1;
}

/* --- MEDIA QUERY PARA PANTALLAS MÁS GRANDES (TABLETS Y ESCRITORIO) --- */

@media (min-width: 768px) {
  .header h2 {
    /* Restauramos el tamaño de fuente grande */
    font-size: 40px; 
  }

  .form-card, .result-card {
    /* Aumentamos el padding */
    padding: 25px; 
  }

  .calculate-btn {
    /* El botón ya no ocupa todo el ancho */
    width: auto;
    margin-left: auto;
  }
  .calculate-btn.secondary { 
    /* Usamos float para alinear a la derecha en escritorio */
    float: right; 
  }

  .energy-value {
    font-size: 2.5rem;
  }
  .energy-value.secondary-value {
    font-size: 2.2rem;
  }
  
  /* Se redefine el grid para un layout de escritorio más complejo */
  .results-grid {
    grid-template-columns: 1fr 1fr;
  }

  .chart-container {
    grid-column: 1 / 2;
    grid-row: 1 / 4;
    min-height: 400px;
  }
}
</style>