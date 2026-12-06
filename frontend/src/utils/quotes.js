import { evaluateCompatibility } from './compatibility'

export function selectionFromIds(ids, components) {
  const byId = new Map(components.map((item) => [item.id, item]))
  return Object.fromEntries(Object.entries(ids).flatMap(([category, id]) => {
    const item = byId.get(id)
    return item?.categoryId === category ? [[category, item]] : []
  }))
}

export function totalCents(items) {
  return items.reduce((cents, item) => cents + Math.round(item.price * 100) * (item.quantity ?? 1), 0)
}

export function createQuoteSnapshot(title, selection) {
  const name = title.trim()
  if (!name || name.length > 80) throw new Error('Escribe un título de hasta 80 caracteres.')
  const { issues, missing, hasErrors, estimatedW } = evaluateCompatibility(selection)
  if (missing.length || hasErrors) throw new Error('Completa la configuración y resuelve los errores de compatibilidad.')
  const products = Object.values(selection)
  if (products.some((item) => !(item.stock > 0))) throw new Error('Hay piezas agotadas en la configuración.')
  const items = products.map(({ id, name, brand, categoryId, price, specs }) => ({
    id, name, brand, categoryId, price, quantity: 1, specs: JSON.parse(JSON.stringify(specs ?? {})),
  }))
  return { title: name, createdAt: new Date().toISOString(), items, total: totalCents(items) / 100,
    compatibilitySummary: { issues, estimatedW } }
}
