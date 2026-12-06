import { describe, expect, it } from 'vitest'
import { evaluateCompatibility } from './compatibility'

const part = (specs) => ({ specs })

describe('evaluateCompatibility', () => {
  it('distingue categorías faltantes de errores de compatibilidad', () => {
    const result = evaluateCompatibility({ cpu: part({ integratedGraphics: false }) })
    expect(result.missing).toContain('gpu')
    expect(result.missing).toContain('motherboard')
    expect(result.hasErrors).toBe(false)
  })

  it('detecta socket, DDR, tamaño y potencia incompatibles', () => {
    const result = evaluateCompatibility({
      cpu: part({ socket: 'AM5', supportedMemoryTypes: ['DDR5'], estimatedPeakW: 110 }),
      motherboard: part({ socket: 'LGA1700', memoryType: 'DDR4' }),
      ram: part({ memoryType: 'DDR5' }),
      gpu: part({ lengthMm: 350, estimatedPeakW: 300 }),
      case: part({ maxGpuLengthMm: 300 }),
      psu: part({ wattage: 450 }),
    })
    expect(result.estimatedW).toBe(485)
    expect(result.issues.filter(({ severity }) => severity === 'error').map(({ code }) => code))
      .toEqual(expect.arrayContaining(['socket', 'board-memory', 'gpu-length', 'power-low']))
  })

  it('acepta una selección completa con gráficos integrados y muestra advertencias conocidas', () => {
    const result = evaluateCompatibility({
      cpu: part({ socket: 'AM5', supportedMemoryTypes: ['DDR5'], integratedGraphics: true, estimatedPeakW: 85 }),
      motherboard: part({ socket: 'AM5', memoryType: 'DDR5', maxMemoryGB: 64, memorySlots: 2, formFactor: 'mATX', m2Slots: 1 }),
      ram: part({ memoryType: 'DDR5', capacityGB: 32, moduleCount: 2, speedMTs: 5600 }),
      case: part({ supportedMotherboardFormFactors: ['mATX'], supportedPsuFormFactors: ['ATX'] }),
      storage: part({ interface: 'NVMe' }),
      psu: part({ wattage: 550, formFactor: 'ATX' }),
    })
    expect(result.missing).toEqual([])
    expect(result.hasErrors).toBe(false)
    expect(result.issues.map(({ code }) => code)).toEqual(expect.arrayContaining(['bios', 'ram-speed-unknown', 'cooling']))
  })

  it('advierte si la fuente supera el consumo estimado pero queda por debajo del margen', () => {
    const result = evaluateCompatibility({
      cpu: part({ estimatedPeakW: 85 }),
      psu: part({ wattage: 180 }),
    })
    expect(result.issues).toContainEqual(expect.objectContaining({ code: 'power-margin', severity: 'warning' }))
  })
})
