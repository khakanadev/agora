const units = ['Б', 'КБ', 'МБ']
const numberFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 })

export function formatBytes(bytes: number) {
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit += 1
  }
  return `${numberFormatter.format(unit === 0 ? value : Math.max(value, 0.1))} ${units[unit]}`
}
