const formatter = new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' })

export function formatMoney(amount) {
  return formatter.format(amount)
}
