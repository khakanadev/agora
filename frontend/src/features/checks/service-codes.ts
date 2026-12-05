const codeGroup = /\s*\((?:[A-Z]{1,4}-\d{3}[\s,—–-]*)+\)/g
const code = /\s*\b[A-Z]{1,4}-\d{3}\b/g

export function withoutServiceCodes(text: string) {
  return text
    .replace(codeGroup, '')
    .replace(code, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,;:])/g, '$1')
    .trim()
}
