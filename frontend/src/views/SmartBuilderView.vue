<script setup>
import { ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { WandSparkles } from 'lucide-vue-next'
import HardwareImage from '../components/HardwareImage.vue'
import { useBuild } from '../stores/build'
import { useCatalog } from '../stores/catalog'
import { getComponents } from '../services/components.service'
import { recommendBuild } from '../utils/smartBuilder'
import { formatMoney } from '../utils/money'
import { productSpecs } from '../utils/productSpecs'

const router = useRouter()
const build = useBuild()
const catalog = useCatalog()
const budget = ref(build.budget || '')
const purpose = ref('estudio')
const platform = ref('any')
const result = shallowRef(null)
const pending = ref(false)
const error = ref('')
const searched = ref(false)

function clearResult() {
  result.value = null
  searched.value = false
  error.value = ''
}

async function generate(apply = false) {
  if (pending.value) return
  pending.value = true
  error.value = ''
  const previous = result.value
  try {
    const components = await getComponents()
    const next = recommendBuild(components, { budget: budget.value, purpose: purpose.value, platform: platform.value })
    result.value = next
    searched.value = true
    if (!apply || !next) return
    const same = next.cents === previous?.cents && Object.entries(next.selection).every(([key, item]) =>
      previous.selection[key]?.id === item.id)
      && Object.keys(previous.selection).length === Object.keys(next.selection).length
    if (!same) {
      error.value = 'La recomendación cambió con el catálogo actualizado. Revisa las piezas antes de aplicarla.'
      return
    }
    catalog.products = components
    build.replaceSelection(next.selection, budget.value)
    await router.push('/configurador')
  } catch {
    error.value = 'No se pudo consultar el catálogo para verificar disponibilidad.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <header class="page-heading"><h1>Smart Builder</h1>
    <p class="intro">Encuentra una configuración según tu presupuesto, uso y plataforma.</p>
  </header>
  <form class="panel form-grid" @submit.prevent="generate()" @input="clearResult">
    <label>Presupuesto (Bs) <input v-model.number="budget" type="number" min="0.01" step="0.01" required :disabled="pending" /></label>
    <label>Uso
      <select v-model="purpose" :disabled="pending">
        <option value="estudio">Estudio y oficina</option><option value="gaming">Gaming</option><option value="creacion">Creación de contenido</option>
      </select>
    </label>
    <label>Plataforma
      <select v-model="platform" :disabled="pending">
        <option value="any">Cualquiera</option><option value="amd">AMD</option><option value="intel">Intel</option>
      </select>
    </label>
    <button class="button primary" :disabled="pending"><WandSparkles aria-hidden="true" /> {{ pending ? 'Buscando…' : 'Buscar configuración' }}</button>
  </form>
  <p v-if="error" role="alert" class="unavailable">{{ error }}</p>
  <div v-if="searched && !result" class="panel state-panel section-block" role="status">
    <h2>No hay una configuración válida</h2><p>El catálogo disponible no permite cubrir ese uso con la plataforma y el presupuesto elegidos.</p>
  </div>
  <section v-if="result" class="section-block" aria-labelledby="smart-result">
    <div class="section-heading"><h2 id="smart-result">Configuración recomendada</h2><strong>{{ formatMoney(result.cents / 100) }}</strong></div>
    <div class="preset-grid">
      <article v-for="item in result.selection" :key="item.id" class="part-card">
        <HardwareImage :category="item.categoryId" />
        <div><h3><RouterLink :to="'/componentes/' + item.id">{{ item.name }}</RouterLink></h3>
          <p class="product-specs">{{ productSpecs(item) }}</p><strong>{{ formatMoney(item.price) }}</strong></div>
      </article>
    </div>
    <ul v-if="result.compatibility.issues.length" class="plain-list muted">
      <li v-for="issue in result.compatibility.issues" :key="issue.code">{{ issue.message }}</li>
    </ul>
    <p>Al aplicar la recomendación se reemplaza el borrador actual.</p>
    <button class="button primary" type="button" :disabled="pending" @click="generate(true)">Usar en el configurador</button>
  </section>
</template>
