const sockets = ['AM4', 'AM5', 'LGA1700', 'LGA1851']
const memory = ['DDR4', 'DDR5']
const boardFormats = ['ATX', 'mATX', 'Mini-ITX', 'E-ATX']
const powerFormats = ['ATX', 'SFX', 'SFX-L']

export const componentFields = {
  cpu: [
    ['socket', 'Socket', sockets], ['supportedMemoryTypes', 'Tipos de memoria', memory, 'multiple'],
    ['tdpW', 'TDP (W)', 1, 'optional'], ['estimatedPeakW', 'Consumo pico estimado (W)', 1],
    ['integratedGraphics', 'Gráficos integrados', 'boolean'], ['cores', 'Núcleos', 1, 'optional'],
  ],
  motherboard: [
    ['socket', 'Socket', sockets], ['memoryType', 'Tipo de memoria', memory],
    ['maxMemoryGB', 'Memoria máxima (GB)', 1], ['memorySlots', 'Ranuras de memoria', 1],
    ['maxMemorySpeedMTs', 'Velocidad máxima de memoria (MT/s)', 1, 'optional'],
    ['formFactor', 'Formato', boardFormats], ['m2Slots', 'Ranuras M.2', 0],
    ['sataPorts', 'Puertos SATA', 0], ['pcieX16Slots', 'Ranuras PCIe x16', 0],
  ],
  gpu: [
    ['lengthMm', 'Longitud (mm)', 1], ['estimatedPeakW', 'Consumo pico estimado (W)', 1],
    ['powerConnectors', 'Conectores separados por comas (repite si corresponde)', 'list'],
    ['slotWidth', 'Ranuras ocupadas', 1, 'decimal'], ['vramGB', 'Memoria gráfica (GB)', 1, 'optional'],
  ],
  ram: [
    ['memoryType', 'Tipo de memoria', memory], ['capacityGB', 'Capacidad del kit (GB)', 1],
    ['moduleCount', 'Cantidad de módulos', 1], ['speedMTs', 'Velocidad (MT/s)', 1],
  ],
  storage: [
    ['interface', 'Interfaz', ['NVMe', 'SATA']], ['formFactor', 'Formato', ['M.2', '2.5"', '3.5"']],
    ['capacityGB', 'Capacidad (GB)', 1],
  ],
  psu: [
    ['wattage', 'Potencia (W)', 1], ['formFactor', 'Formato', powerFormats],
    ['connectors', 'Conectores separados por comas (repite si corresponde)', 'list'],
    ['efficiencyRating', 'Certificación de eficiencia', 'text', 'optional'],
  ],
  case: [
    ['supportedMotherboardFormFactors', 'Formatos de placa', boardFormats, 'multiple'],
    ['supportedPsuFormFactors', 'Formatos de fuente', powerFormats, 'multiple'],
    ['maxGpuLengthMm', 'Longitud máxima de GPU (mm)', 1],
    ['maxCoolerHeightMm', 'Altura máxima de disipador (mm)', 1], ['gpuSlots', 'Espacio para gráfica (ranuras)', 0],
  ],
  cooler: [
    ['supportedSockets', 'Sockets admitidos', sockets, 'multiple'],
    ['heightMm', 'Altura (mm)', 1], ['ratedCoolingW', 'Capacidad térmica (W)', 1, 'optional'],
  ],
}

export function componentPayload(draft, categories) {
  const { categoryId, price, stock } = draft
  const name = draft.name.trim()
  const brand = draft.brand.trim()
  if (!name || !brand) throw new Error('Escribe un nombre y una marca.')
  if (!categories.some(({ id }) => id === categoryId) || !Object.hasOwn(componentFields, categoryId)) {
    throw new Error('Elige una categoría válida.')
  }
  if (!Number.isFinite(price) || price <= 0 || !Number.isSafeInteger(Math.round(price * 100)) || Math.round(price * 100) < 1) {
    throw new Error('El precio debe ser positivo y válido.')
  }
  if (!Number.isSafeInteger(stock) || stock < 0) throw new Error('El stock debe ser un entero no negativo.')

  const specs = {}
  for (const [key, label, type, mode] of componentFields[categoryId]) {
    const input = draft.specs[key]
    if (mode === 'optional' && (input == null || input === '')) continue
    if (type === 'list') {
      specs[key] = (input || '').split(',').map((item) => item.trim()).filter(Boolean)
      continue
    }
    const valid = Array.isArray(type)
      ? (mode === 'multiple' ? Array.isArray(input) && input.length && input.every((item) => type.includes(item)) : type.includes(input))
      : typeof type === 'number'
        ? Number.isFinite(input) && input >= type && (mode === 'decimal' || Number.isInteger(input))
        : type === 'boolean' ? typeof input === 'boolean' : typeof input === 'string' && input.trim()
    if (!valid) throw new Error('Revisa el campo «' + label + '».')
    specs[key] = input
  }
  if (specs.interface === 'NVMe' && specs.formFactor !== 'M.2') {
    throw new Error('Las unidades NVMe de este catálogo deben tener formato M.2.')
  }
  if (specs.interface === 'SATA' && specs.formFactor === 'M.2') {
    throw new Error('El catálogo usa SATA de 2.5 o 3.5 pulgadas.')
  }
  return { name, brand, categoryId, price: Math.round(price * 100) / 100, stock,
    description: draft.description.trim(), image: draft.image || '', specs }
}
