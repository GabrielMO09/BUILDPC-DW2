export const ESSENTIAL_CATEGORIES = ['cpu', 'motherboard', 'ram', 'storage', 'psu', 'case']

export function evaluateCompatibility(selection) {
  const issues = []
  const specs = (category) => selection[category]?.specs ?? {}
  const cpu = specs('cpu')
  const board = specs('motherboard')
  const ram = specs('ram')
  const gpu = specs('gpu')
  const box = specs('case')
  const psu = specs('psu')
  const storage = specs('storage')
  const cooler = specs('cooler')
  const missing = ESSENTIAL_CATEGORIES.filter((category) => !selection[category])
  if (cpu.integratedGraphics === false && !selection.gpu) missing.push('gpu')

  function add(severity, code, message, affectedCategories) {
    issues.push({ severity, code, message, affectedCategories })
  }

  function check(code, categories, result, message, severity = 'error') {
    if (!categories.every((category) => selection[category])) return
    if (result == null) {
      add('warning', code + '-unknown', 'Faltan datos para verificar. ' + message, categories)
    } else if (!result) {
      add(severity, code, message, categories)
    }
  }

  const equal = (a, b) => a == null || b == null ? null : a === b
  const includes = (values, value) => !Array.isArray(values) || value == null ? null : values.includes(value)
  const fits = (value, limit) => !Number.isFinite(value) || !Number.isFinite(limit) ? null : value <= limit

  check('socket', ['cpu', 'motherboard'], equal(cpu.socket, board.socket), 'Verifica que el socket del procesador coincida con el de la placa.')
  if (cpu.socket && cpu.socket === board.socket) {
    add('warning', 'bios', 'Confirma el soporte del procesador en la lista de la placa y la versión de BIOS.', ['cpu', 'motherboard'])
  }
  check('board-memory', ['motherboard', 'ram'], equal(board.memoryType, ram.memoryType), 'El tipo de memoria debe coincidir con el de la placa.')
  check('cpu-memory', ['cpu', 'ram'], includes(cpu.supportedMemoryTypes, ram.memoryType), 'El procesador debe admitir el tipo de memoria seleccionado.')
  check('ram-capacity', ['motherboard', 'ram'], fits(ram.capacityGB, board.maxMemoryGB), 'La capacidad de memoria debe estar dentro del límite de la placa.')
  check('ram-slots', ['motherboard', 'ram'], fits(ram.moduleCount, board.memorySlots), 'Debe haber suficientes ranuras para los módulos de memoria.')
  check('ram-speed', ['motherboard', 'ram'], fits(ram.speedMTs, board.maxMemorySpeedMTs), 'Confirma la velocidad de memoria admitida por la placa.', 'warning')
  check('board-format', ['motherboard', 'case'], includes(box.supportedMotherboardFormFactors, board.formFactor), 'El gabinete debe admitir el formato de la placa.')
  check('psu-format', ['psu', 'case'], includes(box.supportedPsuFormFactors, psu.formFactor), 'El gabinete debe admitir el formato de la fuente.')
  check('gpu-length', ['gpu', 'case'], fits(gpu.lengthMm, box.maxGpuLengthMm), 'La tarjeta gráfica debe caber a lo largo del gabinete.')
  check('gpu-width', ['gpu', 'case'], fits(gpu.slotWidth, box.gpuSlots), 'El gabinete debe tener suficiente espacio para las ranuras de la gráfica.')
  check('gpu-slot', ['gpu', 'motherboard'], fits(1, board.pcieX16Slots), 'La placa necesita una ranura PCIe x16 para la gráfica.')
  const connectorsMatch = Array.isArray(gpu.powerConnectors) && Array.isArray(psu.connectors)
    ? gpu.powerConnectors.every((connector, index, required) =>
      required.slice(0, index + 1).filter((item) => item === connector).length
        <= psu.connectors.filter((item) => item === connector).length)
    : null
  check('gpu-power', ['gpu', 'psu'], connectorsMatch, 'La fuente debe tener los conectores de alimentación que requiere la gráfica.')

  const storagePorts = { NVMe: board.m2Slots, SATA: board.sataPorts }
  check('storage-ports', ['storage', 'motherboard'], fits(1, storagePorts[storage.interface]), 'La placa necesita un puerto para la unidad seleccionada.')
  check('cooler-socket', ['cooler', 'cpu'], includes(cooler.supportedSockets, cpu.socket), 'El disipador debe admitir el socket del procesador.')
  check('cooler-height', ['cooler', 'case'], fits(cooler.heightMm, box.maxCoolerHeightMm), 'El disipador debe caber en altura dentro del gabinete.')
  check('cooler-thermal', ['cooler', 'cpu'], fits(cpu.estimatedPeakW, cooler.ratedCoolingW), 'Confirma que el disipador pueda refrigerar el procesador.', 'warning')

  if (selection.cpu && !selection.cooler) {
    add('warning', 'cooling', 'Confirma si el procesador incluye refrigeración o selecciona un disipador.', ['cpu', 'cooler'])
  }
  if (selection.cpu && !selection.gpu && typeof cpu.integratedGraphics !== 'boolean') {
    add('warning', 'graphics', 'Confirma si el procesador tiene gráficos integrados.', ['cpu', 'gpu'])
  }

  const gpuPeak = selection.gpu ? gpu.estimatedPeakW : 0
  const estimatedW = Number.isFinite(cpu.estimatedPeakW) && Number.isFinite(gpuPeak)
    ? cpu.estimatedPeakW + gpuPeak + 75
    : null
  if (selection.psu && selection.cpu) {
    if (estimatedW == null || !Number.isFinite(psu.wattage)) {
      add('warning', 'power-unknown', 'Faltan datos para estimar la potencia requerida.', ['cpu', 'gpu', 'psu'])
    } else if (psu.wattage < estimatedW) {
      add('error', 'power-low', 'La fuente queda por debajo del consumo estimado.', ['cpu', 'gpu', 'psu'])
    } else if (psu.wattage < estimatedW * 1.25) {
      add('warning', 'power-margin', 'La fuente queda por debajo del margen recomendado del 25 %.', ['cpu', 'gpu', 'psu'])
    }
  }

  const hasErrors = issues.some(({ severity }) => severity === 'error')
  const summary = { errors: issues.filter(({ severity }) => severity === 'error').length,
    warnings: issues.filter(({ severity }) => severity === 'warning').length }
  return { issues, missing, estimatedW, hasErrors, summary }
}
