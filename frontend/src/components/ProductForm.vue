<script setup>
import { computed, reactive, ref } from 'vue'
import { componentFields, componentPayload } from '../utils/componentFields'

const props = defineProps({
  categories: { type: Array, required: true },
  product: Object,
  pending: Boolean,
})
const emit = defineEmits(['save', 'cancel'])
const original = props.product
const draft = reactive({
  name: original?.name ?? '', brand: original?.brand ?? '', categoryId: original?.categoryId ?? '',
  price: original?.price ?? '', stock: original?.stock ?? 0, image: original?.image ?? '',
  description: original?.description ?? '', specs: {},
})
for (const [key, , type] of componentFields[draft.categoryId] ?? []) {
  const value = original?.specs?.[key]
  if (value !== undefined) draft.specs[key] = type === 'list' && Array.isArray(value) ? value.join(', ') : value
}
const fields = computed(() => componentFields[draft.categoryId] ?? [])
const error = ref('')

function changeCategory() {
  draft.specs = Object.fromEntries(fields.value.filter(([, , , mode]) => mode === 'multiple').map(([key]) => [key, []]))
}

function submit() {
  error.value = ''
  try {
    emit('save', componentPayload(draft, props.categories))
  } catch (failure) {
    error.value = failure.message
  }
}
</script>

<template>
  <form class="admin-form" @submit.prevent="submit">
    <div class="form-grid">
      <label>Nombre <input v-model="draft.name" required maxlength="120" /></label>
      <label>Marca <input v-model="draft.brand" required maxlength="80" /></label>
      <label>Categoría
        <select v-model="draft.categoryId" required @change="changeCategory">
          <option value="">Selecciona una categoría</option>
          <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
        </select>
      </label>
      <label>Precio (Bs) <input v-model.number="draft.price" type="number" required min="0.01" step="0.01" /></label>
      <label>Stock <input v-model.number="draft.stock" type="number" required min="0" step="1" /></label>
    </div>
    <label>Descripción <textarea v-model="draft.description" maxlength="800" rows="3"></textarea></label>
    <fieldset v-if="fields.length" class="form-grid">
      <legend>Especificaciones técnicas</legend>
      <label v-for="[key, label, type, mode] in fields" :key="key">{{ label }}
        <select v-if="Array.isArray(type) && mode === 'multiple'" v-model="draft.specs[key]" multiple required>
          <option v-for="option in type" :key="option">{{ option }}</option>
        </select>
        <select v-else-if="Array.isArray(type)" v-model="draft.specs[key]" required>
          <option v-for="option in type" :key="option">{{ option }}</option>
        </select>
        <select v-else-if="type === 'boolean'" v-model="draft.specs[key]" required>
          <option :value="true">Sí</option><option :value="false">No</option>
        </select>
        <input v-else-if="typeof type === 'number'" v-model.number="draft.specs[key]" type="number" :min="type"
          :required="mode !== 'optional'" :step="mode === 'decimal' ? '0.1' : '1'" />
        <input v-else v-model="draft.specs[key]" :placeholder="type === 'list' ? 'Vacío si no aplica' : undefined" />
      </label>
    </fieldset>
    <p v-if="error" class="unavailable" role="alert">{{ error }}</p>
    <div class="actions">
      <button class="button primary" :disabled="pending">{{ pending ? 'Guardando…' : 'Guardar componente' }}</button>
      <button class="button" type="button" :disabled="pending" @click="emit('cancel')">Cancelar</button>
    </div>
  </form>
</template>
