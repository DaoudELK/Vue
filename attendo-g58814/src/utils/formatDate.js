export function formatMonthYear(isoString) {
  if (!isoString) return ''
  const date = new Date(isoString + '-01') // '2024-06' → '2024-06-01'
  return date.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
  })
}
