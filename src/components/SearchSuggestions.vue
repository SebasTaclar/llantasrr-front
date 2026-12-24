<template>
  <div v-if="visible && suggestions.length" class="search-suggestions" role="listbox" aria-label="Sugerencias de productos">
    <div class="suggestions-header">
      <span>Productos sugeridos</span>
      <span class="suggestions-count">{{ suggestions.length }}</span>
    </div>
    <button
      v-for="item in suggestions"
      :key="item.id"
      type="button"
      class="suggestion-item"
      role="option"
      @mousedown.prevent="emit('select', item)"
    >
      <img
        class="suggestion-img"
        :src="productImageSrc(item.image)"
        :alt="item.name"
        @error="onProductImageError"
      />
      <span class="suggestion-info">
        <span class="suggestion-name">{{ item.name }}</span>
        <span class="suggestion-meta">{{ item.brand }}<template v-if="item.category"> · {{ item.category }}</template></span>
      </span>
      <span class="suggestion-price">${{ item.price.toLocaleString('es-CO') }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { productImageSrc, onProductImageError } from '@/utils/imageFallback'

export interface SearchSuggestion {
  id: string
  name: string
  brand: string
  category: string
  price: number
  image: string
}

defineProps<{
  suggestions: SearchSuggestion[]
  visible: boolean
}>()

const emit = defineEmits<{
  select: [item: SearchSuggestion]
}>()
</script>

<style scoped>
.search-suggestions {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  min-width: min(460px, 90vw);
  max-height: 420px;
  overflow-y: auto;
  background: #fff;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 14px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.18);
  z-index: 2500;
  padding: 6px;
  box-sizing: border-box;
}

.suggestions-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 10px 6px;
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #6b7280;
}

.suggestions-count {
  background: #f3f4f6;
  color: #374151;
  border-radius: 999px;
  padding: 2px 8px;
}

.suggestion-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border: none;
  background: transparent;
  border-radius: 10px;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s ease;
}

.suggestion-item:hover,
.suggestion-item:focus-visible {
  background: #f3f4f6;
  outline: none;
}

.suggestion-img {
  width: 42px;
  height: 42px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
  background: #f3f0f0;
}

.suggestion-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}

.suggestion-name {
  font-size: 0.85rem;
  font-weight: 700;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.suggestion-meta {
  font-size: 0.72rem;
  color: #6b7280;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.suggestion-price {
  font-size: 0.85rem;
  font-weight: 800;
  color: #dc2626;
  white-space: nowrap;
}
</style>
