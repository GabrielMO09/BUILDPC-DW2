import { ESSENTIAL_CATEGORIES, evaluateCompatibility } from './compatibility'
import { totalCents } from './quotes'

const profiles = {
  estudio: { ram: 8, storage: 500, cores: 4, vram: 0, priority: [3, 2, 2, 0] },
  gaming: { ram: 16, storage: 500, cores: 4, vram: 6, priority: [2, 1, 1, 5] },
  creacion: { ram: 32, storage: 1000, cores: 6, vram: 8, priority: [4, 4, 2, 3] },
}

const platforms = {
  amd: ['AM4', 'AM5'],
  intel: ['LGA1700', 'LGA1851'],
}

const order = ['cpu', 'motherboard', 'ram', 'gpu', 'case', 'cooler', 'psu', 'storage']

export function recommendBuild(components, { budget, purpose, platform }) {
  const limit = Math.round(budget * 100)
  if (!Number.isFinite(budget) || !Number.isSafeInteger(limit) || limit < 1
      || !Object.hasOwn(profiles, purpose)
      || (platform !== 'any' && !Object.hasOwn(platforms, platform))) return null

  const profile = profiles[purpose]
  const limits = { ram: ['capacityGB', profile.ram], storage: ['capacityGB', profile.storage],
    cpu: ['cores', profile.cores], gpu: ['vramGB', profile.vram] }
  const available = components.filter((part) => part.stock > 0 && part.price > 0
    && Number.isSafeInteger(Math.round(part.price * 100)))
  const grouped = order.map((category) => {
    const choices = available.filter((part) => {
      if (part.categoryId !== category) return false
      if (category === 'cpu' && platform !== 'any' && !platforms[platform].includes(part.specs?.socket)) return false
      const requirement = limits[category]
      return !requirement || part.specs?.[requirement[0]] >= requirement[1]
    }).map((part) => {
      const score = {
        cpu: Math.min(part.specs?.cores ?? 0, 24) * profile.priority[0],
        ram: Math.min(part.specs?.capacityGB ?? 0, 64) / 8 * profile.priority[1],
        storage: Math.min(part.specs?.capacityGB ?? 0, 2000) / 500 * profile.priority[2],
        gpu: Math.min(part.specs?.vramGB ?? 0, 16) * profile.priority[3],
      }[category] ?? 0
      return { part, score, cents: totalCents([part]) }
    })
    if (category === 'gpu' && !profile.vram) choices.push({ part: null, score: 0, cents: 0 })
    return choices.sort((a, b) => b.score - a.score || a.cents - b.cents || a.part?.id.localeCompare(b.part?.id ?? ''))
  })
  if (grouped.some((choices) => choices.length === 0)) return null

  const leastRemaining = [0]
  const mostRemaining = [0]
  for (let i = order.length - 1; i >= 0; i--) {
    leastRemaining.unshift(leastRemaining[0] + Math.min(...grouped[i].map(({ cents }) => cents)))
    mostRemaining.unshift(mostRemaining[0] + grouped[i][0].score)
  }

  const selection = {}
  let best = null
  function search(index, cents, score) {
    if (cents + leastRemaining[index] > limit) return
    if (best && (score + mostRemaining[index] < best.score
        || (score + mostRemaining[index] === best.score && cents + leastRemaining[index] >= best.cents))) return
    if (index === order.length) {
      const compatibility = evaluateCompatibility(selection)
      if (!compatibility.missing.length && ESSENTIAL_CATEGORIES.every((category) => selection[category])) {
        best = { selection: { ...selection }, cents, score, compatibility }
      }
      return
    }
    const category = order[index]
    for (const choice of grouped[index]) {
      if (!choice.part && selection.cpu?.specs?.integratedGraphics !== true) continue
      if (cents + choice.cents + leastRemaining[index + 1] > limit) continue
      if (choice.part) selection[category] = choice.part
      const { hasErrors, issues } = evaluateCompatibility(selection)
      const uncertain = issues.some(({ code }) => (code.endsWith('-unknown') && code !== 'ram-speed-unknown')
        || ['graphics', 'cooler-thermal', 'power-margin'].includes(code))
      if (!hasErrors && !uncertain) search(index + 1, cents + choice.cents, score + choice.score)
      delete selection[category]
    }
  }
  search(0, 0, 0)
  return best
}
