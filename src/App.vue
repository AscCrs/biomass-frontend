<template>
  <div id="app" class="app-container">
    <aside class="sidebar">
      <img src="@/assets/logo.png" alt="Logo BioPred" class="logo-image">
      <h1 class="logo">BioPred</h1>
      <nav class="navigation">
        <button
          class="nav-button"
          :class="{ active: vistaActiva === 'calculoBiomasa' }"
          @click="vistaActiva = 'calculoBiomasa'"
        >
          Predicción de Energía
        </button>
        <button
          class="nav-button"
          :class="{ active: vistaActiva === 'prediccion' }"
          @click="vistaActiva = 'prediccion'"
        >
          Componentes Necesarios
        </button>
      </nav>
    </aside>

    <main class="main-content">
      <PrediccionCompuestos v-if="vistaActiva === 'prediccion'" />
      <CalculoBiomasa v-else-if="vistaActiva === 'calculoBiomasa'" />
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import PrediccionCompuestos from './components/PrediccionCompuestos.vue';
import CalculoBiomasa from './components/CalculoBiomasa.vue';

const vistaActiva = ref('calculoBiomasa');
</script>

<style>
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  background-color: #f0f2f5;
}
#app {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
.app-container {
  display: flex;
  height: 100vh;
}
.sidebar {
  width: 220px;
  background-color: #ffffff;
  border-right: 1px solid #e0e0e0;
  padding: 20px;
  display: flex;
  flex-direction: column;
}
.logo {
  font-size: 40px;
  font-weight: bold;
  color: #333;
  margin-bottom: 30px;
  text-align: center;
}
.navigation {
  display: flex;
  flex-direction: column;
}
.nav-button {
  padding: 12px 15px;
  border: none;
  background: none;
  text-align: left;
  font-size: 16px;
  cursor: pointer;
  border-radius: 6px;
  margin-bottom: 5px;
  transition: background-color 0.2s, color 0.2s;
}
.nav-button:hover {
  background-color: #f0f0f0;
}
.nav-button.active {
  background-color: #e0e7ff;
  color: #4f46e5;
  font-weight: 600;
}
.main-content {
  flex-grow: 1;
  padding: 30px;
  overflow-y: auto;
}
.logo-image {
  width: 150px; 
  height: auto;
  display: block;
  margin: 0 auto 10px;
}

.header h2 {
  font-size: 28px;
  color: #111827;
  margin-top: 0;
}
.header p {
  font-size: 16px;
  color: #6b7280;
  margin-top: -10px;
}

</style>