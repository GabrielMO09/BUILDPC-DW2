<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Heart, Plus, Scale } from 'lucide-vue-next'
import HardwareImage from '../components/HardwareImage.vue'
import CatalogStatus from '../components/CatalogStatus.vue'
import { useCatalog } from '../stores/catalog'
import { useBuild } from '../stores/build'
import { useCompare } from '../stores/compare'
import { useFavorites } from '../stores/favorites'
import { formatMoney } from '../utils/money'

const route = useRoute()
const router = useRouter()
const catalog = useCatalog()
const build = useBuild()
const favorites = useFavorites()
const compare = useCompare()
const compareMessage = ref('')
watch(() => route.params.id, () => { compareMessage.value = '' })
const product = computed(() => catalog.products.find(({ id }) => id === route.params.id))
const category = computed(() => catalog.categories.find(({ id }) => id === product.value?.categoryId)?.name)
const labels = {
  socket: 'Socket', supportedMemoryTypes: 'Memoria admitida', estimatedPeakW: 'Consumo pico estimado (W)',
  integratedGraphics: 'Gráficos integrados', memoryType: 'Tipo de memoria', maxMemoryGB: 'Memoria máxima (GB)',
  memorySlots: 'Ranuras de memoria', formFactor: 'Formato', m2Slots: 'Ranuras M.2', sataPorts: 'Puertos SATA',
  pcieX16Slots: 'Ranuras PCIe x16', lengthMm: 'Longitud (mm)', powerConnectors: 'Conectores de alimentación',
  slotWidth: 'Ranuras ocupadas', capacityGB: 'Capacidad (GB)', moduleCount: 'Módulos', speedMTs: 'Velocidad (MT/s)',
  interface: 'Interfaz', wattage: 'Potencia (W)', connectors: 'Conectores', efficiencyRating: 'Eficiencia',
  supportedMotherboardFormFactors: 'Formatos de placa admitidos', supportedPsuFormFactors: 'Formatos de fuente admitidos',
  maxGpuLengthMm: 'Longitud máxima de GPU (mm)', maxCoolerHeightMm: 'Altura máxima de disipador (mm)',
  gpuSlots: 'Espacio para GPU (ranuras)', supportedSockets: 'Sockets admitidos', heightMm: 'Altura (mm)',
  ratedCoolingW: 'Capacidad térmica nominal (W)', cores: 'Núcleos', tdpW: 'TDP (W)',
  vramGB: 'Memoria gráfica (GB)', maxMemorySpeedMTs: 'Velocidad máxima de memoria (MT/s)',
}

function display(value) {
  if (Array.isArray(value)) return value.join(', ') || 'Ninguno'
  if (typeof value === 'boolean') return value ? 'Sí' : 'No'
  return value ?? 'Sin datos'
}

function addToCompare() {
  compare.reconcile(catalog.products)
  compareMessage.value = compare.add(product.value) ?? ''
  if (!compareMessage.value) router.push('/comparador')
}

function addProduct() {
  if (build.select(product.value)) router.push('/configurador')
}
</script>

<template>
  <RouterLink class="back-link" to="/catalogo"><ArrowLeft aria-hidden="true" /> Catálogo</RouterLink>
  <CatalogStatus>
    <div v-if="product" class="detail-grid">
      <figure class="detail-art panel"><HardwareImage :category="product.categoryId" eager /><figcaption>Imagen ilustrativa de la categoría</figcaption></figure>
      <section class="panel detail-info">
        <p class="eyebrow">{{ category }} · {{ product.brand }}</p>
        <h1>{{ product.name }}</h1>
        <p class="muted">{{ product.description }}</p>
        <div class="card-bottom">
          <strong>{{ formatMoney(product.price) }}</strong>
          <span class="stock" :class="{ unavailable: product.stock === 0 }">
            {{ product.stock > 0 ? product.stock + ' disponibles' : 'Agotado' }}
          </span>
        </div>
        <div class="actions detail-actions">
        <button class="button primary" type="button" :disabled="product.stock <= 0" @click="addProduct">
          <Plus aria-hidden="true" /> {{ build.ids[product.categoryId] ? 'Usar en esta categoría' : 'Añadir a configuración' }}
        </button>
        <button class="button" type="button" :aria-pressed="favorites.ids.includes(product.id)" @click="favorites.toggle(product.id)">
          <Heart aria-hidden="true" /> {{ favorites.ids.includes(product.id) ? 'Quitar de favoritos' : 'Guardar favorito' }}
        </button>
        <button class="button" type="button" @click="addToCompare"><Scale aria-hidden="true" /> Comparar</button>
        </div>
        <p v-if="compareMessage" role="status" class="unavailable">{{ compareMessage }} <RouterLink class="text-link" to="/comparador">Ver comparador</RouterLink></p>
        <h2>Especificaciones</h2>
        <dl class="spec-list">
          <div v-for="(value, key) in product.specs" :key="key">
            <dt>{{ labels[key] || key }}</dt><dd>{{ display(value) }}</dd>
          </div>
        </dl>
      </section>
    </div>
    <div v-else class="panel"><h1>Componente no encontrado</h1><p>Consulta las piezas disponibles en el catálogo.</p></div>
  </CatalogStatus>
</template>
