<script setup>
import { Cpu, CircuitBoard, PanelTop, MemoryStick, HardDrive, Zap, PcCase, Fan, Box } from 'lucide-vue-next'

defineProps({ category: { type: String, required: true } })
const icons = {
  cpu: Cpu,
  motherboard: CircuitBoard,
  gpu: PanelTop,
  ram: MemoryStick,
  storage: HardDrive,
  psu: Zap,
  case: PcCase,
  cooler: Fan,
}
</script>

<template>
  <component :is="icons[category] || Box" aria-hidden="true" />
</template>
