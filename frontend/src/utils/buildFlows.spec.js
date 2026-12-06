import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import demo from '../../../api/db.json'
import { useBuild } from '../stores/build'
import { useCompare } from '../stores/compare'
import { useFavorites } from '../stores/favorites'
import { componentPayload } from './componentFields'
import { evaluateCompatibility } from './compatibility'
import { createQuoteSnapshot, selectionFromIds } from './quotes'
import { recommendBuild } from './smartBuilder'

const { components, categories } = demo
const part = (id) => structuredClone(components.find((product) => product.id === id))
const fixture = () => Object.fromEntries([
  'cpu-1', 'motherboard-1', 'gpu-1', 'ram-1', 'storage-1', 'case-1', 'psu-1', 'cooler-1',
].map(part).map((item) => [item.categoryId, item]))

describe('reglas de la configuración manual', () => {
  it.each([
    ['ram', 'capacityGB', 256, 'ram-capacity'],
    ['ram', 'moduleCount', 6, 'ram-slots'],
    ['ram', 'speedMTs', 7200, 'ram-speed'],
    ['case', 'supportedMotherboardFormFactors', ['ATX'], 'board-format'],
    ['case', 'supportedPsuFormFactors', ['SFX'], 'psu-format'],
    ['case', 'gpuSlots', 1, 'gpu-width'],
    ['motherboard', 'pcieX16Slots', 0, 'gpu-slot'],
    ['gpu', 'powerConnectors', ['PCIe 8 pines', 'PCIe 8 pines'], 'gpu-power'],
    ['motherboard', 'm2Slots', 0, 'storage-ports'],
    ['storage', 'interface', 'Desconocida', 'storage-ports-unknown'],
    ['cooler', 'heightMm', 200, 'cooler-height'],
    ['cooler', 'supportedSockets', ['LGA1700'], 'cooler-socket'],
    ['cooler', 'ratedCoolingW', 50, 'cooler-thermal'],
    ['cpu', 'estimatedPeakW', undefined, 'power-unknown'],
  ])('detecta %s / %s', (category, field, value, code) => {
    const selection = fixture()
    selection[category].specs[field] = value
    expect(evaluateCompatibility(selection).issues.map((issue) => issue.code)).toContain(code)
  })

  it('comprueba SATA contra sus propios puertos', () => {
    const selection = { ...fixture(), storage: part('storage-2') }
    selection.motherboard.specs.sataPorts = 0
    expect(evaluateCompatibility(selection).issues.map(({ code }) => code)).toContain('storage-ports')
  })
})

describe('Smart Builder', () => {
  it.each([
    ['amd', 'estudio', 2800, ['AM4', 'AM5']],
    ['intel', 'estudio', 3000, ['LGA1700']],
    ['amd', 'gaming', 6500, ['AM4', 'AM5']],
    ['intel', 'creacion', 10000, ['LGA1700']],
  ])('arma una configuración %s para %s dentro del límite', (platform, purpose, budget, sockets) => {
    const result = recommendBuild(components, { budget, platform, purpose })
    expect(result).not.toBeNull()
    expect(sockets).toContain(result.selection.cpu.specs.socket)
    expect(result.cents).toBeLessThanOrEqual(budget * 100)
    expect(result.compatibility.missing).toEqual([])
    expect(result.compatibility.hasErrors).toBe(false)
    expect(Object.values(result.selection).every(({ stock }) => stock > 0)).toBe(true)
  })

  it('rechaza presupuesto insuficiente y catálogo sin fuentes disponibles', () => {
    expect(recommendBuild(components, { budget: 100, purpose: 'gaming', platform: 'any' })).toBeNull()
    expect(recommendBuild(components.filter(({ categoryId }) => categoryId !== 'psu'),
      { budget: 10000, purpose: 'gaming', platform: 'any' })).toBeNull()
  })
})

describe('cotizaciones', () => {
  it('separa el precio y las especificaciones históricas de los objetos del catálogo', () => {
    const selection = fixture()
    const quote = createQuoteSnapshot('  Configuración  ', selection)
    expect(quote.total).toBe(8254)
    expect(quote.title).toBe('Configuración')
    selection.cpu.price = 1
    selection.cpu.specs.socket = 'cambiado'
    expect(quote.items.find(({ id }) => id === 'cpu-1')).toMatchObject({ price: 1499, specs: { socket: 'AM5' } })
  })

  it('bloquea piezas agotadas, faltantes y errores', () => {
    const selection = fixture()
    selection.cpu.stock = 0
    expect(() => createQuoteSnapshot('Prueba', selection)).toThrow(/agotadas/)
    expect(() => createQuoteSnapshot('Prueba', { cpu: selection.cpu })).toThrow(/Completa/)
    expect(() => createQuoteSnapshot('Prueba', { ...fixture(), motherboard: part('motherboard-2') })).toThrow(/compatibilidad/)
  })

  it('ignora IDs obsoletos y categorías incorrectas', () => {
    expect(selectionFromIds({ cpu: 'inexistente', psu: 'cpu-1', ram: 'ram-1' }, components)).toEqual({ ram: part('ram-1') })
  })
})

describe('estado local y administración', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('rehidrata borrador y favoritos, y descarta el JSON corrupto', () => {
    localStorage.setItem('buildpc:build:v1', '{')
    const build = useBuild()
    expect(build.ids).toEqual({})
    expect(build.select(part('gpu-2'))).toBe(false)
    build.select(part('cpu-1'))
    useFavorites().toggle('cpu-1')
    setActivePinia(createPinia())
    expect(useBuild().ids).toEqual({ cpu: 'cpu-1' })
    expect(useFavorites().ids).toEqual(['cpu-1'])
    useFavorites().reconcile([])
    expect(useFavorites().ids).toEqual([])
  })

  it('limita el comparador a tres componentes de una categoría', () => {
    const compare = useCompare()
    compare.add(part('cpu-1'))
    expect(compare.add(part('ram-1'))).toMatch(/misma categoría/)
    compare.add(part('cpu-2'))
    compare.add(part('cpu-3'))
    expect(compare.add(part('cpu-4'))).toMatch(/hasta tres/)
    expect(compare.ids).toHaveLength(3)
  })

  it('valida precio, stock y especificaciones del formulario', () => {
    const draft = part('cpu-1')
    expect(componentPayload(draft, categories).specs).toEqual(draft.specs)
    expect(() => componentPayload({ ...draft, price: 0 }, categories)).toThrow(/precio/)
    expect(() => componentPayload({ ...draft, stock: 1.5 }, categories)).toThrow(/stock/)
    expect(() => componentPayload({ ...draft, specs: { ...draft.specs, socket: 'XXX' } }, categories)).toThrow(/Socket/)
  })
})
