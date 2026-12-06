<script setup>
import { computed, ref, watchEffect } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { CircleAlert, CircleCheck, Gauge, Plus, RotateCcw, ShieldCheck, Trash2, TriangleAlert } from 'lucide-vue-next'
import CatalogStatus from '../components/CatalogStatus.vue'
import HardwareImage from '../components/HardwareImage.vue'
import ComponentPicker from '../components/ComponentPicker.vue'
import { productSpecs } from '../utils/productSpecs'
import { useBuild } from '../stores/build'
import { useCatalog } from '../stores/catalog'
import { formatMoney } from '../utils/money'
import { createQuoteSnapshot, selectionFromIds } from '../utils/quotes'
import { getComponents } from '../services/components.service'
import { useQuotes } from '../stores/quotes'

const route = useRoute()
const router = useRouter()
const quotes = useQuotes()
const quoteDialog = ref(null)
const quoteTitle = ref('')
const quoteError = ref('')
const quotePending = ref(false)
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
const { selection, compatibility, total, selectedCount } = storeToRefs(build)
const budgetDelta = computed(() => (Math.round(build.budget * 100) - Math.round(total.value * 100)) / 100)
const unavailable = computed(() => Object.values(selection.value).filter((product) => product.stock <= 0))
watchEffect(() => {
  if (catalog.status !== 'ready') return
  for (const category of Object.keys(build.ids)) {
    if (!selection.value[category]) build.remove(category)
  }
})

function applyPreset() {
  const items = preset.value.map((id) => products.value.get(id))
  if (items.some((item) => !item || item.stock <= 0)) {
    message.value = 'Algunas piezas de la propuesta ya no están disponibles.'
    return
  }
  build.replaceSelection(Object.fromEntries(items.map((product) => [product.categoryId, product])))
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

async function saveQuote() {
  if (quotePending.value) return
  quotePending.value = true
  quoteError.value = ''
  try {
    const ids = { ...build.ids }
    const currentPrices = Object.fromEntries(Object.entries(selection.value).map(([key, item]) => [key, item.price]))
    const components = await getComponents()
    const updated = selectionFromIds(ids, components)
    catalog.products = components
    if (Object.keys(updated).length !== Object.keys(ids).length) {
      throw new Error('Alguna pieza desapareció del catálogo. Revísala antes de guardar.')
    }
    const payload = createQuoteSnapshot(quoteTitle.value, updated)
    if (payload.items.some((item) => item.price !== currentPrices[item.categoryId])) {
      throw new Error('El precio cambió. Cierra este cuadro y revisa el total actualizado.')
    }
    const quote = await quotes.add(payload)
    quoteDialog.value.close()
    await router.push('/cotizaciones/' + quote.id)
  } catch (error) {
    quoteError.value = error.response || error.code ? 'No se pudo guardar la cotización. Revisa la conexión.' : error.message
  } finally {
    quotePending.value = false
  }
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
    <RouterLink class="text-link" to="/smart-builder">Obtener una recomendación con Smart Builder</RouterLink>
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
        <button class="button primary" type="button" :disabled="compatibility.missing.length > 0 || compatibility.hasErrors || unavailable.length > 0"
          @click="quoteError = ''; quoteDialog.showModal()">Guardar cotización</button>
        <p class="muted">Guarda una estimación de demostración cuando las piezas esenciales estén disponibles y sin errores.</p>
      </aside>
    </div>
  </CatalogStatus>

  <dialog ref="quoteDialog" class="panel" aria-labelledby="quote-title" @cancel.prevent="!quotePending && quoteDialog.close()">
    <h2 id="quote-title">Guardar cotización</h2>
    <p>Se conservarán los precios y las advertencias de esta configuración.</p>
    <form class="admin-form" @submit.prevent="saveQuote">
      <label>Título <input v-model="quoteTitle" autofocus maxlength="80" required placeholder="Mi próxima PC" /></label>
      <p v-if="quoteError" role="alert" class="unavailable">{{ quoteError }}</p>
      <div class="actions">
        <button class="button" type="button" :disabled="quotePending" @click="quoteDialog.close()">Cancelar</button>
        <button class="button primary" :disabled="quotePending">{{ quotePending ? 'Guardando…' : 'Guardar' }}</button>
      </div>
    </form>
  </dialog>
  <dialog ref="dialog" class="panel" aria-labelledby="reset-title">
    <h2 id="reset-title">¿Reiniciar la configuración?</h2>
    <p>Se borrarán las piezas seleccionadas y el presupuesto.</p>
    <form method="dialog" class="actions">
      <button class="button" autofocus>Cancelar</button>
      <button class="button primary" type="button" @click="reset">Reiniciar</button>
    </form>
  </dialog>
</template>
