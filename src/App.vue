<template>
  <div id="app" class="app-container" :class="{ 'sidebar-visible': isSidebarOpen }">
    <aside class="sidebar">
      <img src="@/assets/logo.png" alt="Logo BioPred" class="logo-image">
      <h1 class="logo">BioPred</h1>
      <nav class="navigation">
        <button
          class="nav-button"
          :class="{ active: vistaActiva === 'calculoBiomasa' }"
          @click="seleccionarVista('calculoBiomasa')"
        >
          Predicción de Energía
        </button>
        <button
          class="nav-button"
          :class="{ active: vistaActiva === 'prediccion' }"
          @click="seleccionarVista('prediccion')"
        >
          Componentes Necesarios
        </button>
      </nav>
    </aside>

    <main class="main-content">
      <button class="menu-toggle" @click="isSidebarOpen = !isSidebarOpen">
        ☰
      </button>
      
      <PrediccionCompuestos v-if="vistaActiva === 'prediccion'" />
      <CalculoBiomasa v-else-if="vistaActiva === 'calculoBiomasa'" />
    </main>

    <div class="sidebar-overlay" v-if="isSidebarOpen" @click="isSidebarOpen = false"></div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import PrediccionCompuestos from './components/PrediccionCompuestos.vue';
import CalculoBiomasa from './components/CalculoBiomasa.vue';

const vistaActiva = ref('calculoBiomasa');
const isSidebarOpen = ref(false); // Estado para controlar la visibilidad del sidebar

// Función para cerrar el menú al seleccionar una opción en móvil
const seleccionarVista = (vista) => {
  vistaActiva.value = vista;
  isSidebarOpen.value = false; // Cierra el sidebar
};
</script>

<style>
/* --- ESTILOS GENERALES (SIN CAMBIOS) --- */
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  background-color: #f0f2f5;
}
#app {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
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
.logo-image {
  width: 150px; 
  height: auto;
  display: block;
  margin: 0 auto 10px;
}

/* --- ESTILOS DE LAYOUT (AHORA RESPONSIVOS) --- */

.app-container {
  display: flex;
  height: 100vh;
  position: relative; /* Necesario para el posicionamiento del overlay */
  overflow-x: hidden; /* Evita el desbordamiento horizontal */
}

.sidebar {
  /* --- Estilos base para el sidebar (móvil y escritorio) --- */
  width: 220px;
  background-color: #ffffff;
  border-right: 1px solid #e0e0e0;
  padding: 20px;
  display: flex;
  flex-direction: column;
  flex-shrink: 0; /* Evita que el sidebar se encoja */
  transition: transform 0.3s ease-in-out; /* Animación suave */
  z-index: 1000; /* Se asegura que esté por encima del contenido */
}

.main-content {
  flex-grow: 1;
  padding: 30px;
  overflow-y: auto;
}

/* --- BOTÓN HAMBURGUESA Y OVERLAY --- */

.menu-toggle {
  display: none; /* Oculto por defecto */
  position: absolute;
  top: 15px;
  left: 15px;
  z-index: 1001;
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 5px 10px;
  font-size: 24px;
  cursor: pointer;
}

.sidebar-overlay {
  display: none; /* Oculto por defecto */
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 999;
}

/* --- MEDIA QUERY: La magia del diseño responsivo --- */
/* Estilos que se aplican solo en pantallas de 768px o menos (tablets y móviles) */
@media (max-width: 768px) {
  .sidebar {
    position: fixed; /* Lo sacamos del flujo normal */
    left: 0;
    top: 0;
    height: 100%;
    /* Oculta el menú fuera de la pantalla por defecto */
    transform: translateX(-100%); 
  }

  .app-container.sidebar-visible .sidebar {
    /* Mueve el menú a su posición visible cuando la clase está presente */
    transform: translateX(0);
  }

  .app-container.sidebar-visible .sidebar-overlay {
    display: block; /* Muestra el overlay oscuro */
  }
  
  .menu-toggle {
    display: block; /* Muestra el botón de hamburguesa */
  }

  .main-content {
    padding-top: 60px; /* Añade espacio para que el contenido no quede debajo del botón */
  }
}
</style>