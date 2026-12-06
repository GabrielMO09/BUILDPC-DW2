<script setup>
import { computed } from 'vue'

const props = defineProps({
  category: { type: String, required: true },
  eager: Boolean,
})
const categories = ['cpu', 'motherboard', 'gpu', 'ram', 'storage', 'psu', 'case', 'cooler']
const source = computed(() => import.meta.env.BASE_URL + 'hardware/' + (categories.includes(props.category) ? props.category : 'case') + '.jpg')
</script>

<template>
  <img :src="source" alt="" width="384" height="384" :loading="eager ? 'eager' : 'lazy'" decoding="async" />
</template>
