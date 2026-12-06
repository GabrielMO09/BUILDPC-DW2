<script setup>
import { computed, ref } from 'vue'
import { Check, Search, X } from 'lucide-vue-next'
import HardwareImage from './HardwareImage.vue'
import { formatMoney } from '../utils/money'
import { productSpecs } from '../utils/productSpecs'

const props = defineProps({
  products: { type: Array, required: true },
  selectedId: String,
})
const emit = defineEmits(['select'])
const dialog = ref(null)
const category = ref(null)
const query = ref('')
const options = computed(() => {
  const term = query.value.trim().toLocaleLowerCase('es')
  return props.products.filter((product) => product.categoryId === category.value?.id
    && `${product.name} ${product.brand}`.toLocaleLowerCase('es').includes(term))
})

function open(item) {
  category.value = item
  query.value = ''
  dialog.value.showModal()
}

function select(product) {
  emit('select', product)
  dialog.value.close()
}

defineExpose({ open })
</script>

<template>
  <dialog ref="dialog" class="panel picker" aria-labelledby="picker-title">
    <header class="picker-header">
      <h2 id="picker-title">{{ category?.name || 'Seleccionar componente' }}</h2>
      <form method="dialog"><button class="button icon-button" aria-label="Cerrar selector"><X aria-hidden="true" /></button></form>
    </header>
    <label class="picker-search">Buscar en esta categoría
      <span class="search-wrap"><Search aria-hidden="true" /><input v-model="query" type="search" placeholder="Nombre o marca" autofocus /></span>
    </label>
    <div v-if="options.length" class="picker-options">
      <article v-for="product in options" :key="product.id" class="picker-option" :class="{ 'is-selected': selectedId === product.id }">
        <HardwareImage :category="product.categoryId" />
        <div class="option-copy">
          <p class="eyebrow">{{ product.brand }}</p>
          <h3>{{ product.name }}</h3>
          <p class="product-specs">{{ productSpecs(product) }}</p>
          <strong>{{ formatMoney(product.price) }}</strong>
        </div>
        <button class="button" type="button" :disabled="product.stock <= 0 || selectedId === product.id"
          :aria-label="product.stock <= 0 ? undefined : (selectedId === product.id ? 'Seleccionado: ' : 'Elegir ') + product.name"
          @click="select(product)">
          <Check v-if="selectedId === product.id" aria-hidden="true" />
          {{ product.stock <= 0 ? 'Agotado' : selectedId === product.id ? 'Seleccionado' : 'Elegir' }}
        </button>
      </article>
    </div>
    <p v-else class="muted" role="status">No hay piezas que coincidan con la búsqueda.</p>
  </dialog>
</template>
