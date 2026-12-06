<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { CircleAlert, CircleCheck, Gauge, Plus, RotateCcw, ShieldCheck, Trash2, TriangleAlert } from 'lucide-vue-next'
import CatalogStatus from '../components/CatalogStatus.vue'
import HardwareImage from '../components/HardwareImage.vue'
import ComponentPicker from '../components/ComponentPicker.vue'
import { productSpecs } from '../utils/productSpecs'
import { useBuild } from '../stores/build'
import { useCatalog } from '../stores/catalog'
import { evaluateCompatibility } from '../utils/compatibility'
import { formatMoney } from '../utils/money'

const route = useRoute()
const catalog = useCatalog()
const build = useBuild()
const dialog = ref(null)
const picker = ref(null)
const activeCategory = ref(null)
const message = ref('')
const presets = {
  estudio: ['cpu-1', 'motherboard-1', 'ram-1', 'storage-1', 'psu-1', 'case-1', 'cooler-1'],
  gaming: ['cpu-1', 'motherboard-1', 'gpu-1', 'ram-1', 'storage-1', 'psu-1', 'case-1', 'cooler-1'],
}
const preset = computed(() => Object.hasOwn(presets, route.query.propuesta) ? presets[route.query.propuesta] : null)
const products = computed(() => new Map(catalog.products.map((product) => [product.id, product])))
const selection = computed(() => Object.fromEntries(Object.entries(build.ids)
  .map(([category, id]) => [category, products.value.get(id)])
  .filter(([category, product]) => product?.categoryId === category)))
const compatibility = computed(() => evaluateCompatibility(selection.value))
const total = computed(() => Object.values(selection.value)
  .reduce((cents, product) => cents + Math.round(product.price * 100), 0) / 100)
const budgetDelta = computed(() => (Math.round(build.budget * 100) - Math.round(total.value * 100)) / 100)
const unavailable = computed(() => Object.values(selection.value).filter((product) => product.stock <= 0))
const selectedCount = computed(() => Object.keys(selection.value).length)

watch(() => catalog.status, (status) => {
  if (status !== 'ready') return
  for (const category of Object.keys(build.ids)) {
    if (!selection.value[category]) build.remove(category)
  }
}, { immediate: true })

function applyPreset() {
  const items = preset.value.map((id) => products.value.get(id))
  if (items.some((item) => !item || item.stock <= 0)) {
    message.value = 'Algunas piezas de la propuesta ya no están disponibles.'
    return
  }
  for (const category of Object.keys(build.ids)) build.remove(category)
  items.forEach((product) => build.select(product))
  message.value = 'Configuración de partida aplicada.'
}

function openPicker(category, trigger) {
  trigger.focus()
  activeCategory.value = category.id
  picker.value.open(category)
}

function chooseProduct(product) {
  if (build.select(product)) message.value = product.name + ' añadido a la configuración.'
}

function removeProduct(category) {
  build.remove(category.id)
  message.value = category.name + ' eliminado de la configuración.'
}

function reset() {
  build.reset()
  dialog.value.close()
  message.value = 'Configuración reiniciada.'
}
</script>

<template>
  <header class="page-heading">
    <h1>Configurador inteligente</h1>
    <p class="intro">Elige tus piezas, revisa cómo encajan y ajusta el costo a tu presupuesto.</p>
  </header>
  <CatalogStatus>
    <div v-if="preset" class="panel preset-banner">
      <p>Esta propuesta reemplaza las piezas y conserva el presupuesto actual.</p>
      <button class="button" type="button" @click="applyPreset">Aplicar propuesta</button>
    </div>
    <p role="status" :class="message ? 'builder-feedback' : 'sr-only'">{{ message }}</p>
    <a class="mobile-summary" href="#resumen-configuracion"><span>Ver resumen</span><strong>{{ formatMoney(total) }}</strong></a>
    <div class="builder-grid">
      <section class="builder-parts">
        <div class="card-bottom builder-heading">
          <h2>Selecciona tus piezas</h2>
          <button class="button" type="button" :disabled="!selectedCount && !build.budget" @click="dialog.showModal()">
            <RotateCcw aria-hidden="true" /> Reiniciar
          </button>
        </div>
        <article v-for="category in catalog.categories" :key="category.id" class="part-card"
          :class="{ 'has-part': selection[category.id] }">
          <HardwareImage :category="category.id" />
          <div class="part-copy">
            <h3 :class="{ eyebrow: selection[category.id] }">{{ category.name }}</h3>
            <template v-if="selection[category.id]">
              <RouterLink class="part-name" :to="'/componentes/' + selection[category.id].id">{{ selection[category.id].name }}</RouterLink>
              <p class="product-specs">{{ productSpecs(selection[category.id]) }}</p>
              <strong>{{ formatMoney(selection[category.id].price) }}</strong>
            </template>
            <p v-else class="product-specs">Sin elegir</p>
          </div>
          <div class="part-actions">
            <button class="button" type="button" :aria-label="(selection[category.id] ? 'Cambiar ' : 'Elegir ') + category.name" @click="openPicker(category, $event.currentTarget)">
              <Plus v-if="!selection[category.id]" aria-hidden="true" />
              {{ selection[category.id] ? 'Cambiar' : 'Elegir' }}
            </button>
            <button v-if="selection[category.id]" class="button icon-button" type="button"
              :aria-label="'Quitar ' + category.name" @click="removeProduct(category)">
              <Trash2 aria-hidden="true" />
            </button>
          </div>
        </article>
        <ComponentPicker ref="picker" :products="catalog.products" :selected-id="build.ids[activeCategory]" @select="chooseProduct" />
      </section>

      <aside id="resumen-configuracion" class="panel summary" aria-labelledby="summary-title" tabindex="-1">
        <div class="summary-heading">
          <h2 id="summary-title">Resumen</h2><Gauge aria-hidden="true" />
        </div>
        <div class="progress-label"><span>Progreso</span><strong>{{ selectedCount }} / {{ catalog.categories.length }} categorías</strong></div>
        <progress :value="selectedCount" :max="catalog.categories.length || 1" aria-label="Categorías seleccionadas" />
        <div class="total"><span>Total estimado</span><strong>{{ formatMoney(total) }}</strong></div>
        <label>Presupuesto (Bs)
          <input type="number" min="0" step="0.01" :value="build.budget || ''" placeholder="Sin presupuesto"
            @change="build.setBudget($event.target.valueAsNumber)" />
        </label>
        <p v-if="build.budget" :class="budgetDelta < 0 ? 'unavailable' : 'stock'">
          {{ budgetDelta < 0 ? 'Sobre el presupuesto por' : 'Disponible del presupuesto' }} {{ formatMoney(Math.abs(budgetDelta)) }}
        </p>
        <section class="compatibility" aria-labelledby="compatibility-title" aria-live="polite">
          <h3 id="compatibility-title"><ShieldCheck aria-hidden="true" /> Compatibilidad</h3>
          <p v-if="compatibility.missing.length" class="muted">
            Faltan {{ compatibility.missing.length }} categorías esenciales para revisar la configuración completa.
          </p>
          <p v-if="compatibility.estimatedW !== null" class="muted">
            Consumo orientativo de {{ compatibility.estimatedW }} W, incluidos 75 W para el resto del equipo.
          </p>
          <p v-if="unavailable.length" class="unavailable">Sin stock: {{ unavailable.map(({ name }) => name).join(', ') }}.</p>
          <p v-if="compatibility.hasErrors" class="compat-state unavailable"><CircleAlert aria-hidden="true" /> Resuelve las incompatibilidades antes de continuar.</p>
          <p v-else-if="selectedCount && !compatibility.missing.length" class="compat-state stock"><CircleCheck aria-hidden="true" /> Sin errores en las comprobaciones disponibles.</p>
          <ul v-if="compatibility.issues.length">
            <li v-for="issue in compatibility.issues" :key="issue.code" :class="issue.severity">
              <CircleAlert v-if="issue.severity === 'error'" aria-hidden="true" />
              <TriangleAlert v-else aria-hidden="true" />
              <div><strong>{{ issue.severity === 'error' ? 'Error' : 'Advertencia' }}</strong><span>{{ issue.message }}</span></div>
            </li>
          </ul>
        </section>
      </aside>
    </div>
  </CatalogStatus>

  <dialog ref="dialog" class="panel" aria-labelledby="reset-title">
    <h2 id="reset-title">¿Reiniciar la configuración?</h2>
    <p>Se borrarán las piezas seleccionadas y el presupuesto.</p>
    <form method="dialog" class="actions">
      <button class="button" autofocus>Cancelar</button>
      <button class="button primary" type="button" @click="reset">Reiniciar</button>
    </form>
  </dialog>
</template>
