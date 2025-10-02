<template>
  <div class="compound-form">
    <h4>Compuesto {{ numero }}</h4>
    <div class="form-row">
      <div class="form-group-inline">
        <label>Tipo de Biomasa</label>
        <select v-model="localCompuesto.tipo" class="select-input">
          <option>Residuos de madera</option>
          <option>Bagazo de caña</option>
          <option>Estiércol</option>
          <option>Residuos de café</option>
        </select>
      </div>
      <div class="form-group-inline">
        <label>Cantidad (Ton)</label>
        <input type="number" v-model.number="localCompuesto.cantidad" class="number-input">
      </div>
      <div class="form-group-inline">
        <label>Humedad (%)</label>
        <input type="number" v-model.number="localCompuesto.humedad" class="number-input">
      </div>
      <div class="form-group-inline">
        <label>Materia Seca (%)</label>
        <input type="number" v-model.number="localCompuesto.materiaSeca" class="number-input">
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  numero: {
    type: Number,
    required: true
  },
  modelValue: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['update:modelValue']);

const localCompuesto = computed({
  get: () => props.modelValue,
  
  set: (newValue) => {
    emit('update:modelValue', newValue);
  }
});
</script>

<style scoped>
.compound-form {
  border: 1px solid #e5e7eb;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}
.compound-form h4 {
  margin-top: 0;
  margin-bottom: 15px;
  color: #111827;
}
.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 15px;
}
.form-group-inline {
  display: flex;
  flex-direction: column;
}
.form-group-inline label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #374151;
  font-size: 14px;
}
.select-input, .number-input {
  padding: 9px 12px; 
  border: 1px solid #d1d5db; 
  border-radius: 6px; 
  font-size: 14px; 
}
</style>