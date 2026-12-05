import { bigramFloor, bigramLevels } from './bigram-model'

const alphabet = ' абвгдежзийклмнопрстуфхцчшщъыьэюя'

const keyboardRows = ['йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбю', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm']

const keyboardRuns = keyboardRows
  .flatMap((row) => [row, [...row].reverse().join('')])
  .flatMap((row) => Array.from({ length: row.length - 4 }, (_, index) => row.slice(index, index + 5)))

function bigramChance(from: string, to: string) {
  const level = bigramLevels.charCodeAt(alphabet.indexOf(from) * alphabet.length + alphabet.indexOf(to)) - 97
  return bigramFloor * (1 - level / 25)
}

function averageChance(words: string[]) {
  const text = ` ${words.join(' ')} `
  let sum = 0
  for (let index = 0; index + 1 < text.length; index += 1) sum += bigramChance(text.charAt(index), text.charAt(index + 1))
  return Math.exp(sum / (text.length - 1))
}

const isAbbreviation = (word: string) => word.length > 1 && word === word.toUpperCase()

export function looksLikeNonsense(text: string) {
  const lower = text.toLowerCase().replace(/ё/g, 'е')
  const cyrillic = lower.match(/[а-я]/g)?.length ?? 0
  const latin = lower.match(/[a-z]/g)?.length ?? 0
  if (cyrillic === 0 || latin > cyrillic) return true
  if (/([а-яa-z]{1,3})\1{2,}/.test(lower)) return true
  if (keyboardRuns.some((run) => lower.includes(run))) return true

  const words = (text.match(/[а-яё]+/gi) ?? [])
    .filter((word) => !isAbbreviation(word))
    .map((word) => word.toLowerCase().replace(/ё/g, 'е'))
  const letters = words.join('').length
  if (letters < 3) return false
  return averageChance(words) < (letters < 12 ? 0.008 : 0.03)
}
