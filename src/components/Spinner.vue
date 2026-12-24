<template>
  <div class="loading-overlay" role="status" aria-live="polite" aria-busy="true">
    <div class="loading-box">
      <div class="spinner"></div>
      <p v-if="label" class="loading-label">{{ label }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ label?: string }>(), {
  label: 'Cargando...',
})

defineOptions({
  name: 'SpinnerComponent',
})
</script>

<style scoped>
.loading-overlay {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.62);
  backdrop-filter: blur(2px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 99999;
  cursor: wait;
}

.loading-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.spinner {
  display: inline-block;
  width: 54px;
  height: 54px;
  border: 5px solid rgba(255, 255, 255, 0.9);
  border-top-color: #dc2626;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loading-label {
  color: #fff;
  font-weight: 700;
  font-size: 1rem;
  margin: 0;
  letter-spacing: 0.02em;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
