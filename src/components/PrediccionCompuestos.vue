<script setup>
import { ref, reactive, computed } from 'vue';
import apiClient from '@/services/api.js';

const energiaObjetivo = ref(null);
const cargando = ref(false);
const errorApi = ref(null);
const mostrarResultados = ref(false);
const deseaRestricciones = ref(false); 

const constraintsList = reactive([
  { name: 'Residuos de madera', key: 'madera', maxTons: null, excluded: false },
  { name: 'Bagazo de caña', key: 'bagazo_de_cana', maxTons: null, excluded: false },
  { name: 'Estiércol', key: 'estiercol', maxTons: null, excluded: false },
  { name: 'Residuos de café', key: 'cafe', maxTons: null, excluded: false }
]);

const getInitialResultados = () => ({
  status: '',
  energiaAlcanzada: 0,
  mezclaOptima: {}
});
const resultados = reactive(getInitialResultados());

const postData = computed(() => {
  const payload = {
    energia_objetivo: Number(energiaObjetivo.value) || 0,
  };

  if (deseaRestricciones.value) {
    payload.restricciones = {
      max_tonelaje_componente: {},
      excluir_componentes: []
    };

    for (const item of constraintsList) {
      if (item.excluded) {
        payload.restricciones.excluir_componentes.push(item.key);
      }
      if (item.maxTons !== null && item.maxTons >= 0) {
        payload.restricciones.max_tonelaje_componente[item.key] = item.maxTons;
      }
    }
  }
  
  return payload;
});

// --- MÉTODOS ---
const validarFormulario = () => {
  if (!energiaObjetivo.value || energiaObjetivo.value <= 0) {
    return "Por favor, ingresa un valor de energía deseada mayor a cero.";
  }
  return null;
};

const calcularOptimizacion = async () => {
  errorApi.value = null;
  const error = validarFormulario();
  if (error) {
    errorApi.value = error;
    return;
  }

  cargando.value = true;
  try {
    const response = await apiClient.post('/optimize/mix', postData.value);
    resultados.status = response.data.status;
    resultados.energiaAlcanzada = response.data.energia_alcanzada;
    resultados.mezclaOptima = response.data.mezcla_optima_ton;
    mostrarResultados.value = true;
  } catch (err) {
    console.error("Error al conectar con la API de optimización:", err);
    errorApi.value = "No se pudo obtener la mezcla óptima. Revisa los valores o la conexión.";
  } finally {
    cargando.value = false;
  }
};

const realizarOtroCalculo = () => {
  Object.assign(resultados, getInitialResultados());
  energiaObjetivo.value = null;
  deseaRestricciones.value = false; 
  constraintsList.forEach(c => { 
    c.maxTons = null;
    c.excluded = false;
  });
  mostrarResultados.value = false;
  errorApi.value = null;
};
</script>

<template>
  <div>
    <div v-if="!mostrarResultados">
      <div class="header">
        <h2>Cálculo de Compuestos Requeridos</h2>
      </div>
      <div class="form-card">
        <div class="energy-input-section">
          <label for="desired-energy">Energía deseada (MWh):</label>
          <input id="desired-energy" type="number" v-model.number="energiaObjetivo" class="form-input" />
        </div>
        
        <div class="restrictions-toggle">
          <input type="checkbox" id="toggle-restrictions" v-model="deseaRestricciones">
          <label for="toggle-restrictions">¿Desea agregar restricciones?</label>
        </div>

        <div v-if="deseaRestricciones" class="restrictions-section">
          <h3 class="mixer-title">Restricciones de la mezcla</h3>
          <div class="constraints-grid">
            <div v-for="constraint in constraintsList" :key="constraint.key" class="constraint-card">
              <h4 class="capitalize">{{ constraint.name }}</h4>
              <div class="form-group-inline">
                <label>Máx. Tonelaje</label>
                <input type="number" v-model.number="constraint.maxTons" class="form-input">
              </div>
              <div class="exclude-toggle">
                <input type="checkbox" v-model="constraint.excluded" :id="'exclude-' + constraint.key">
                <label :for="'exclude-' + constraint.key">Excluir componente</label>
              </div>
            </div>
          </div>
        </div>

        <div v-if="errorApi" class="error-alert">{{ errorApi }}</div>

        <button @click="calcularOptimizacion" :disabled="cargando" class="calculate-btn">
          {{ cargando ? 'Calculando...' : 'Calcular Mezcla Óptima' }}
        </button>
      </div>
    </div>

    <div v-else>
       <div class="header">
        <h2>Resultados de la Optimización</h2>
      </div>
      <div class="results-grid">
        <div class="result-card">
          <h4>Energía Total Alcanzada</h4>
          <p class="energy-value">{{ resultados.energiaAlcanzada.toFixed(2) }} MWh</p>
          <small>Objetivo: {{ energiaObjetivo }} MWh</small>
        </div>
        <div class="result-card recommendation-card">
          <h4>Mezcla Óptima (Toneladas)</h4>
          <p v-if="Object.keys(resultados.mezclaOptima).length === 0">No se encontró una mezcla óptima con las restricciones dadas.</p>
          <p v-for="(tonelaje, key) in resultados.mezclaOptima" :key="key">
            <span class="capitalize">{{ key.replace(/_/g, ' ') }}</span>: <strong>{{ tonelaje.toFixed(2) }} Ton</strong>
          </p>
        </div>
      </div>
      <button @click="realizarOtroCalculo" class="calculate-btn secondary">Realizar otro cálculo</button>
    </div>
  </div>
</template>

<style scoped>
/* --- ESTILOS BASE (MOBILE-FIRST) --- */

.header h2 { 
  font-size: 28px; /* Tamaño de fuente reducido para móviles */
  color: #111827; 
  margin-top: 0; 
}
.form-card, .result-card { 
  background-color: #ffffff; 
  padding: 20px; /* Padding reducido para móviles */
  border-radius: 8px; 
  box-shadow: 0 2px 4px rgba(0,0,0,0.05); 
}
.form-input { 
  padding: 9px 12px; 
  border: 1px solid #d1d5db; 
  border-radius: 6px; 
  font-size: 16px; 
  width: 100%; /* Ocupa todo el ancho disponible */
  box-sizing: border-box; /* Asegura que el padding no afecte el ancho total */
}
.form-input:focus { 
  outline: none; 
  border-color: #4f46e5; 
  box-shadow: 0 0 0 2px #c7d2fe; 
}
.calculate-btn { 
  display: block; 
  width: 100%; /* Botón a todo lo ancho para fácil acceso en móvil */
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
.error-alert { 
  background-color: #fef2f2; 
  color: #991b1b; 
  padding: 15px; 
  border-radius: 8px; 
  margin-top: 20px; 
  border: 1px solid #fecaca; 
  text-align: center; 
}
.capitalize { 
  text-transform: capitalize; 
}
.energy-input-section { 
  display: flex; 
  flex-direction: column; /* Apila los elementos verticalmente en móvil */
  align-items: flex-start; /* Alinea a la izquierda */
  gap: 8px; 
  padding-bottom: 20px; 
}
.energy-input-section label { 
  font-weight: 600; 
  color: #374151; 
  font-size: 16px; 
}
.mixer-title { 
  font-size: 18px; 
  margin-top: 0; 
  margin-bottom: 20px; 
}
.results-grid { 
  display: grid; 
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); /* Grid ya responsivo */
  gap: 20px; 
  margin-bottom: 20px; 
}
.result-card h4 { 
  margin-top: 0; 
  margin-bottom: 15px; 
  color: #374151; 
}
.energy-value { 
  font-size: 2.2rem; /* Tamaño de fuente ajustado */
  font-weight: bold; 
  color: #10b981; 
  text-align: center; 
  margin: 10px 0; 
}
.result-card small { 
  text-align: center; 
  display: block; 
  color: #6b7280; 
}
.recommendation-card p { 
  font-size: 1.1rem; 
  color: #4b5563; 
  margin: 8px 0; 
}
.restrictions-toggle { 
  display: flex; 
  align-items: center; 
  gap: 10px; 
  margin-top: 20px; 
  padding: 15px; 
  background-color: #f9fafb; 
  border-radius: 8px; 
}
.restrictions-toggle label { 
  font-weight: 600; 
  color: #374151; 
  user-select: none; 
}
.restrictions-section { 
  margin-top: 25px; 
  border-top: 1px solid #eee; 
  padding-top: 25px; 
}
.constraints-grid { 
  display: grid; 
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); /* Grid ya responsivo */
  gap: 20px; 
}
.constraint-card { 
  border: 1px solid #e5e7eb; 
  border-radius: 8px; 
  padding: 20px; 
}
.constraint-card h4 { 
  margin-top: 0; 
  margin-bottom: 15px; 
}
.form-group-inline { 
  display: flex; 
  flex-direction: column; 
  margin-bottom: 15px; 
}
.form-group-inline label { 
  margin-bottom: 5px; 
  font-weight: 600; 
  color: #374151; 
  font-size: 14px; 
}
.exclude-toggle { 
  display: flex; 
  align-items: center; 
  gap: 8px; 
  margin-top: 10px; 
}
.exclude-toggle label { 
  font-size: 14px; 
  color: #4b5563; 
  user-select: none; 
}

/* --- MEDIA QUERY PARA PANTALLAS MÁS GRANDES (TABLETS Y ESCRITORIO) --- */
@media (min-width: 768px) {
  .header h2 {
    font-size: 40px; /* Restauramos el tamaño grande */
  }

  .form-card, .result-card {
    padding: 25px; /* Restauramos el padding */
  }

  .form-input {
    width: auto; /* El input ya no ocupa todo el ancho */
  }

  .calculate-btn {
    width: auto; /* El botón ya no es de ancho completo */
    margin-left: auto; /* Se alinea a la derecha */
  }

  .calculate-btn.secondary {
    float: right; /* Flota a la derecha como en el diseño original */
  }

  .energy-input-section {
    flex-direction: row; /* Elementos en horizontal */
    align-items: center; /* Centrados verticalmente */
    gap: 15px;
  }
  
  .energy-input-section label {
    font-size: 18px;
  }

  .mixer-title {
    font-size: 20px;
  }

  .energy-value {
    font-size: 2.5rem; /* Restauramos el tamaño de fuente grande */
  }
}
</style>