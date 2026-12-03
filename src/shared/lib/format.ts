const dateFormatter = new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' })
const dayFormatter = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', weekday: 'long' })
const pluralRules = new Intl.PluralRules('ru-RU')

function toLocalDate(isoDate: string) {
  return new Date(`${isoDate}T00:00:00`)
}

function startOfToday() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

export function formatDate(isoDate: string) {
  return dateFormatter.format(toLocalDate(isoDate))
}

export function formatDay(isoDate: string) {
  const date = toLocalDate(isoDate)
  const daysAgo = Math.round((startOfToday().getTime() - date.getTime()) / 86_400_000)
  if (daysAgo === 0) return 'Сегодня'
  if (daysAgo === 1) return 'Вчера'
  const label = dayFormatter.format(date)
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export function plural(count: number, forms: { one: string; few: string; many: string }) {
  const rule = pluralRules.select(count)
  return rule === 'one' ? forms.one : rule === 'few' ? forms.few : forms.many
}
