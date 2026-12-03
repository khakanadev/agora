import { ApiError } from '@/shared/api/http'
import type { DocumentDetails, DocumentFilters, DocumentList, DocumentType, Importance } from './schema'

type Seed = {
  title: string
  importance: Importance
  type: DocumentType
  summary: string
}

const seeds: Seed[] = [
  {
    title:
      'О подготовке проекта внесения изменений в правила землепользования и застройки муниципального образования "Озерский муниципальный округ Калининградской области" в части изменения градостроительного зонирования',
    importance: 'high',
    type: 'operational',
    summary:
      'Министерство градостроительной политики Калининградской области приказом от 1 декабря 2026 г. № 478 поручило подготовить проект изменений в правила землепользования и застройки Озерского муниципального округа — изменить границы посёлка Ново-Гурьевское и установить зону «Сх-2» для ряда земельных участков. Срок подготовки проекта — до 4 декабря 2026 года.',
  },
  {
    title: 'О внесении изменений в порядок предоставления субсидий субъектам малого и среднего предпринимательства',
    importance: 'medium',
    type: 'financial',
    summary:
      'Уточнены критерии отбора получателей субсидий и перечень подтверждающих документов. Заявки принимаются только в электронном виде через региональный портал.',
  },
  {
    title: 'Об утверждении административного регламента выдачи разрешений на строительство',
    importance: 'low',
    type: 'normative',
    summary:
      'Регламент сокращает срок выдачи разрешения на строительство до пяти рабочих дней и закрепляет исчерпывающий перечень оснований для отказа.',
  },
  {
    title: 'О требованиях к защите персональных данных при их обработке в государственных информационных системах',
    importance: 'high',
    type: 'technical',
    summary:
      'Операторов государственных информационных систем обязали проводить ежегодную оценку защищённости и уведомлять регулятора об инцидентах в течение суток.',
  },
  {
    title: 'Об установлении размера платы за пользование жилым помещением для нанимателей муниципального жилищного фонда',
    importance: 'medium',
    type: 'financial',
    summary: 'С 1 января 2027 года плата за наём увеличивается на 4,5 % и рассчитывается с учётом коэффициента качества дома.',
  },
  {
    title: 'О порядке ведения реестра контрольных (надзорных) мероприятий на территории области',
    importance: 'low',
    type: 'organizational',
    summary: 'Реестр переводится на единую региональную платформу; сведения о проверках публикуются не позднее трёх дней после их завершения.',
  },
  {
    title: 'О внесении изменений в закон о бюджетном процессе в части формирования резервного фонда',
    importance: 'high',
    type: 'financial',
    summary: 'Резервный фонд правительства увеличен до 3 % от общего объёма расходов, расширен перечень направлений его использования.',
  },
  {
    title: 'Об изменении правил благоустройства территорий муниципальных образований области',
    importance: 'low',
    type: 'operational',
    summary: 'Добавлены требования к размещению нестационарных объектов и к содержанию прилегающих территорий в зимний период.',
  },
  {
    title: 'О мерах государственной поддержки сельскохозяйственных товаропроизводителей в 2027 году',
    importance: 'medium',
    type: 'social',
    summary: 'Определены ставки субсидий на поддержку растениеводства и животноводства, установлен график приёма заявлений.',
  },
  {
    title: 'Об утверждении методики оценки эффективности государственных программ области',
    importance: 'low',
    type: 'strategic',
    summary: 'Эффективность программ оценивается по пяти показателям; результаты оценки публикуются ежегодно до 1 мая.',
  },
]

const source = {
  name: 'Официальный интернет-портал правовой информации',
  url: 'http://pravo.gov.ru/',
}

const totalDocuments = 59
const rounds = Math.ceil(totalDocuments / seeds.length)

const documents: DocumentDetails[] = Array.from({ length: rounds }, () => seeds)
  .flat()
  .slice(0, totalDocuments)
  .map((seed, index) => ({
    id: `doc-${index + 1}`,
    title: seed.title,
    publishedAt: publishedAt(index),
    importance: seed.importance,
    type: seed.type,
    summary: seed.summary,
    source,
    fullSummary: [
      seed.summary,
      'Что меняется: уточнены сроки, порядок взаимодействия с органами власти и форма отчётности. Часть процедур переводится в электронный вид.',
      'Кого касается: органы местного самоуправления, юридические лица и индивидуальные предприниматели, чья деятельность попадает под действие документа.',
      'Что сделать: проверить внутренние регламенты и договоры на соответствие новым требованиям до вступления документа в силу.',
    ].join('\n\n'),
  }))

function publishedAt(index: number) {
  const date = new Date(2026, 11, 3 - Math.floor(index / 4))
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function delay(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}

export async function mockDocumentList(filters: DocumentFilters, pageSize: number, signal?: AbortSignal): Promise<DocumentList> {
  await delay(400, signal)
  const needle = filters.query.trim().toLowerCase()
  const matched = documents
    .filter((document) => document.title.toLowerCase().includes(needle))
    .filter((document) => !filters.importance || document.importance === filters.importance)
    .filter((document) => !filters.type || document.type === filters.type)
    .map(({ fullSummary: _fullSummary, ...preview }) => preview)
  const start = (filters.page - 1) * pageSize

  return {
    items: matched.slice(start, start + pageSize),
    total: matched.length,
    page: filters.page,
    pageSize,
    newCount: documents.length,
  }
}

export async function mockDocumentDetails(id: string, signal?: AbortSignal): Promise<DocumentDetails> {
  await delay(300, signal)
  const document = documents.find((item) => item.id === id)
  if (!document) throw new ApiError(404, null)
  return document
}
