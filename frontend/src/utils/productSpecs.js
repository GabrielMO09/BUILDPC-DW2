export function productSpecs({ categoryId, specs = {} }) {
  const units = (value, unit) => value == null ? null : `${value} ${unit}`
  const details = {
    cpu: [specs.socket, specs.supportedMemoryTypes?.join(' / '), specs.integratedGraphics ? 'Gráficos integrados' : null],
    motherboard: [specs.socket, specs.memoryType, specs.formFactor],
    gpu: [units(specs.lengthMm, 'mm'), units(specs.estimatedPeakW, 'W estimados')],
    ram: [units(specs.capacityGB, 'GB'), specs.memoryType, units(specs.speedMTs, 'MT/s')],
    storage: [units(specs.capacityGB, 'GB'), specs.interface, specs.formFactor],
    psu: [units(specs.wattage, 'W'), specs.formFactor, specs.efficiencyRating],
    case: [specs.supportedMotherboardFormFactors?.join(' / '), specs.maxGpuLengthMm == null ? null : `GPU hasta ${specs.maxGpuLengthMm} mm`],
    cooler: [units(specs.heightMm, 'mm'), specs.supportedSockets?.join(' / ')],
  }
  return (details[categoryId] ?? []).filter(Boolean).join(' · ')
}
