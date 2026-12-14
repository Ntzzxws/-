import {
  RadiatorType,
  TestProtocol,
  EquipmentItem,
  TestResultRow,
  ChecklistItem,
  CoatingQualityRow,
  CustomPresetDefinition,
  CustomPresetIndicator,
} from '../types';

export interface RadiatorTypeMeta {
  id: RadiatorType;
  name: string;
  shortName: string;
  badge: string;
  description: string;
  standardGost: string;
  defaultThreadGauge: string;
  wallThicknessDesc: string;
}

export const RADIATOR_TYPES: RadiatorTypeMeta[] = [
  {
    id: 'aluminum_bimetal',
    name: 'Алюминиевые / Биметаллические секционные',
    shortName: 'Алюминий / Биметалл',
    badge: 'Секционные',
    description: 'ГОСТ 31311-2022 (п. 5.11). Контроль толщины стенки (алюминий ≥1.5 мм, биметалл ≥0.8 мм), калибры G 1" / G 1/2".',
    standardGost: 'ГОСТ 31311-2022 пп. 8.2, 5.11',
    defaultThreadGauge: 'G 1',
    wallThicknessDesc: 'Толщина стенки',
  },
  {
    id: 'steel_tubular',
    name: 'Стальные трубчатые радиаторы',
    shortName: 'Трубчатые',
    badge: 'Трубчатые',
    description: 'ГОСТ 31311-2022 (п. 5.13). Измерение толщины стенки коллектора (≥1.15 мм) и вертикального канала (≥0.8 мм), калибры G 1/2".',
    standardGost: 'ГОСТ 31311-2022 пп. 8.2, 5.13',
    defaultThreadGauge: 'G 1/2',
    wallThicknessDesc: 'Коллектора и вертикального канала',
  },
  {
    id: 'steel_panel',
    name: 'Стальные панельные радиаторы',
    shortName: 'Панельные',
    badge: 'Панельные',
    description: 'ГОСТ 31311-2022 (п. 5.10). Контроль толщины стенки панели (≥1.15 мм), калибры G 1/2", контроль прямолинейности.',
    standardGost: 'ГОСТ 31311-2022 пп. 8.2, 5.10',
    defaultThreadGauge: 'G 1/2',
    wallThicknessDesc: 'Стенки панели',
  },
  {
    id: 'cast_iron',
    name: 'Чугунные секционные радиаторы',
    shortName: 'Чугунные',
    badge: 'Чугун',
    description: 'ГОСТ 31311-2022 (п. 5.9.1, 5.9.3). Контроль смещения плоскостей секций (≤2 мм), толщина чугунной стенки (≥2.7 мм), калибры G 1 1/4".',
    standardGost: 'ГОСТ 31311-2022 пп. 8.2, 5.9.1, 5.9.3',
    defaultThreadGauge: 'G 1 1/4',
    wallThicknessDesc: 'Стенки чугунной секции и смещение плоскостей',
  },
  {
    id: 'convector',
    name: 'Конвекторы отопления (естеств. / принуд.)',
    shortName: 'Конвекторы',
    badge: 'Конвекторы',
    description: 'ГОСТ 31311-2022 (п. 5.14.1 - 5.14.4). Контроль 3 участков дорнования (сталь ≥1.15 мм, медь ≥0.45 мм), доступ для очистки (5.14.1), плотность оребрения (5.14.3), калибры G 3/4".',
    standardGost: 'ГОСТ 31311-2022 пп. 8.2, 5.14.1, 5.14.4',
    defaultThreadGauge: 'G 3/4',
    wallThicknessDesc: '3 участка: недеформированный, дорнованный, под резьбой',
  },
];

export const CUSTOM_PRESETS_STORAGE_KEY = 'PROTOCOLS_CUSTOM_PRESETS_V1';

export function getDefaultPresetDefinitions(): CustomPresetDefinition[] {
  return [
    {
      typeId: 'aluminum_bimetal',
      name: 'Алюминиевые / Биметаллические секционные',
      shortName: 'Алюминий / Биметалл',
      badge: 'Секционные',
      description: 'ГОСТ 31311-2022 (п. 5.11). Контроль толщины стенки (алюминий ≥1.5 мм, биметалл ≥0.8 мм), калибры G 1" / G 1/2".',
      standardGost: 'ГОСТ 31311-2022 пп. 8.2, 5.11',
      defaultThreadGauge: 'G 1',
      wallThicknessDesc: 'Толщина стенки',
      indicators: [
        { num: 1, parameter: 'Внешний вид', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.5, 5.6', defaultResult: 'соответствует 2)' },
        { num: 2, parameter: 'Комплектность 3)', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.18', defaultResult: 'соответствует' },
        { num: 3, parameter: 'Маркировка', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.19.1', defaultResult: 'соответствует' },
        { num: 4, parameter: 'Упаковка', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.19.2-5.19.4', defaultResult: 'соответствует' },
        { num: 5, parameter: 'Толщина стенки', unit: 'мм', standard: 'ГОСТ 31311-2022 пп. 8.2, 5.11', defaultResult: '1,75' },
        { num: 6, parameter: 'Качество резьбы', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.3, п. 5.7', defaultResult: 'соответствует' },
        { num: 7, parameter: 'Герметичность', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.5, п. 5.2', defaultResult: 'Выдерживает\n(Рмакс=1,0МПа испытания проводились при Твод=22°С, Рисп = 1,5МПа)' },
        { num: 8, parameter: 'Статическая прочность', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.6, п. 5.3', defaultResult: 'Выдерживает\n(Рмакс=1,0МПа испытания проводились при Твод=22°С, Рисп = 2,5МПа)' },
        { num: 9, parameter: 'Номинальный тепловой поток 4) 1 секции', unit: 'Вт', standard: 'ГОСТ Р 53583-2009 пп. 4.4.3-6, 7.2-7.4', defaultResult: '101\n(при Ратм = 101,99 кПа)' },
        { num: 10, parameter: 'Отклонение номинального теплового потока', unit: '%', standard: 'ГОСТ 31311-2022 п. 5.4', defaultResult: '-1,0' },
        { num: 11, parameter: 'Класс покрытия 5)', unit: 'класс', standard: 'ГОСТ 35094-2024 п.5.1 Таблица 2', defaultResult: 'IV' },
      ],
      passportItems: STANDARD_PASSPORT_CHECKLIST.map((i) => i.section),
    },
    {
      typeId: 'steel_tubular',
      name: 'Стальные трубчатые радиаторы',
      shortName: 'Трубчатые',
      badge: 'Трубчатые',
      description: 'ГОСТ 31311-2022 (п. 5.13). Измерение толщины стенки коллектора (≥1.15 мм) и вертикального канала (≥0.8 мм), калибры G 1/2".',
      standardGost: 'ГОСТ 31311-2022 пп. 8.2, 5.13',
      defaultThreadGauge: 'G 1/2',
      wallThicknessDesc: 'Коллектора и вертикального канала',
      indicators: [
        { num: 1, parameter: 'Внешний вид', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.5, 5.6', defaultResult: 'соответствует 2)' },
        { num: 2, parameter: 'Комплектность 3)', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.18', defaultResult: 'соответствует' },
        { num: 3, parameter: 'Маркировка', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.19.1', defaultResult: 'соответствует' },
        { num: 4, parameter: 'Упаковка', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.19.2-5.19.4', defaultResult: 'соответствует' },
        { num: 5, parameter: 'Толщина стенки:\n• Коллектора\n• Вертикального канала', unit: 'мм', standard: 'ГОСТ 31311-2022 пп. 8.2, 5.13', defaultResult: '1,51\n1,27' },
        { num: 6, parameter: 'Качество резьбы', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.3, п. 5.7', defaultResult: 'соответствует' },
        { num: 7, parameter: 'Герметичность', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.5, п. 5.2', defaultResult: 'Выдерживает\n(Рмакс=1,0МПа испытания проводились при Твод=22°С, Рисп = 1,5МПа)' },
        { num: 8, parameter: 'Статическая прочность', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.6, п. 5.3', defaultResult: 'Выдерживает\n(Рмакс=1,0МПа испытания проводились при Твод=22°С, Рисп = 2,5МПа)' },
        { num: 9, parameter: 'Номинальный тепловой поток 4) 1 секции', unit: 'Вт', standard: 'ГОСТ Р 53583-2009 пп. 4.4.3-6, 7.2-7.4', defaultResult: '101\n(при Ратм = 101,99 кПа)' },
        { num: 10, parameter: 'Отклонение номинального теплового потока', unit: '%', standard: 'ГОСТ 31311-2022 п. 5.4', defaultResult: '-1,0' },
        { num: 11, parameter: 'Класс покрытия 5)', unit: 'класс', standard: 'ГОСТ 35094-2024 п.5.1 Таблица 2', defaultResult: 'IV' },
      ],
      passportItems: STANDARD_PASSPORT_CHECKLIST.map((i) => i.section),
    },
    {
      typeId: 'steel_panel',
      name: 'Стальные панельные радиаторы',
      shortName: 'Панельные',
      badge: 'Панельные',
      description: 'ГОСТ 31311-2022 (п. 5.10). Контроль толщины стенки панели (≥1.15 мм), калибры G 1/2", контроль прямолинейности.',
      standardGost: 'ГОСТ 31311-2022 пп. 8.2, 5.10',
      defaultThreadGauge: 'G 1/2',
      wallThicknessDesc: 'Стенки панели',
      indicators: [
        { num: 1, parameter: 'Внешний вид', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.5, 5.6', defaultResult: 'соответствует 2)' },
        { num: 2, parameter: 'Комплектность 3)', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.18', defaultResult: 'соответствует' },
        { num: 3, parameter: 'Маркировка', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.19.1', defaultResult: 'соответствует' },
        { num: 4, parameter: 'Упаковка', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.19.2-5.19.4', defaultResult: 'соответствует' },
        { num: 5, parameter: 'Толщина стенки панели', unit: 'мм', standard: 'ГОСТ 31311-2022 пп. 8.2, 5.10', defaultResult: '1,32' },
        { num: 6, parameter: 'Качество резьбы', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.3, п. 5.7', defaultResult: 'соответствует' },
        { num: 7, parameter: 'Герметичность', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.5, п. 5.2', defaultResult: 'Выдерживает\n(Рмакс=1,0МПа испытания проводились при Твод=22°С, Рисп = 1,5МПа)' },
        { num: 8, parameter: 'Статическая прочность', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.6, п. 5.3', defaultResult: 'Выдерживает\n(Рмакс=1,0МПа испытания проводились при Твод=22°С, Рисп = 2,5МПа)' },
        { num: 9, parameter: 'Номинальный тепловой поток 4) прибора', unit: 'Вт', standard: 'ГОСТ Р 53583-2009 пп. 4.4.3-6, 7.2-7.4', defaultResult: '101\n(при Ратм = 101,99 кПа)' },
        { num: 10, parameter: 'Отклонение номинального теплового потока', unit: '%', standard: 'ГОСТ 31311-2022 п. 5.4', defaultResult: '-1,0' },
        { num: 11, parameter: 'Класс покрытия 5)', unit: 'класс', standard: 'ГОСТ 35094-2024 п.5.1 Таблица 2', defaultResult: 'IV' },
      ],
      passportItems: STANDARD_PASSPORT_CHECKLIST.map((i) => i.section),
    },
    {
      typeId: 'cast_iron',
      name: 'Чугунные секционные радиаторы',
      shortName: 'Чугунные',
      badge: 'Чугун',
      description: 'ГОСТ 31311-2022 (п. 5.9.1, 5.9.3). Контроль смещения плоскостей секций (≤2 мм), толщина чугунной стенки (≥2.7 мм), калибры G 1 1/4".',
      standardGost: 'ГОСТ 31311-2022 пп. 8.2, 5.9.1, 5.9.3',
      defaultThreadGauge: 'G 1 1/4',
      wallThicknessDesc: 'Стенки чугунной секции и смещение плоскостей',
      indicators: [
        { num: 1, parameter: 'Внешний вид', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.5, 5.6', defaultResult: 'соответствует 2)' },
        { num: 2, parameter: 'Комплектность 3)', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.18', defaultResult: 'соответствует' },
        { num: 3, parameter: 'Маркировка', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.19.1', defaultResult: 'соответствует' },
        { num: 4, parameter: 'Упаковка', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.19.2-5.19.4', defaultResult: 'соответствует' },
        { num: 5, parameter: 'Толщина стенки чугунной секции', unit: 'мм', standard: 'ГОСТ 31311-2022 пп. 8.2, 5.9.3', defaultResult: '4,02' },
        { num: 6, parameter: 'Отклонение смещения соединяемых плоскостей секций', unit: 'мм', standard: 'ГОСТ 31311-2022 пп. 8.2, 5.9.1', defaultResult: '0,2' },
        { num: 7, parameter: 'Качество резьбы', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.3, п. 5.7', defaultResult: 'соответствует' },
        { num: 8, parameter: 'Герметичность', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.5, п. 5.2', defaultResult: 'Выдерживает\n(Рмакс=1,0МПа испытания проводились при Твод=22°С, Рисп = 1,5МПа)' },
        { num: 9, parameter: 'Статическая прочность', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.6, п. 5.3', defaultResult: 'Выдерживает\n(Рмакс=1,0МПа испытания проводились при Твод=22°С, Рисп = 2,5МПа)' },
        { num: 10, parameter: 'Номинальный тепловой поток 4) 1 секции', unit: 'Вт', standard: 'ГОСТ Р 53583-2009 пп. 4.4.3-6, 7.2-7.4', defaultResult: '124\n(при Ратм = 98,92 кПа)' },
        { num: 11, parameter: 'Отклонение номинального теплового потока', unit: '%', standard: 'ГОСТ 31311-2022 п. 5.4', defaultResult: '0' },
        { num: 12, parameter: 'Класс покрытия 5)', unit: 'класс', standard: 'ГОСТ 35094-2024 п.5.1 Таблица 2', defaultResult: 'IV' },
      ],
      passportItems: STANDARD_PASSPORT_CHECKLIST.map((i) => i.section),
    },
    {
      typeId: 'convector',
      name: 'Конвекторы отопления (естеств. / принуд.)',
      shortName: 'Конвекторы',
      badge: 'Конвекторы',
      description: 'ГОСТ 31311-2022 (п. 5.14.1 - 5.14.4). Контроль 3 участков дорнования (≥0.40 мм), доступ для очистки (11.1.2), плотность оребрения (11.1.3), калибры G 3/4".',
      standardGost: 'ГОСТ 31311-2022 пп. 8.2, 5.14.1, 5.14.4',
      defaultThreadGauge: 'G 3/4',
      wallThicknessDesc: '3 участка: недеформированный, дорнованный, под резьбой',
      indicators: [
        { num: 1, parameter: 'Внешний вид', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.5, 5.6, п. 5.14.1, п. 5.14.3', defaultResult: 'соответствует 2)' },
        { num: 2, parameter: 'Комплектность 3)', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.18', defaultResult: 'соответствует' },
        { num: 3, parameter: 'Маркировка', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.19.1', defaultResult: 'соответствует' },
        { num: 4, parameter: 'Упаковка', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.19.2-5.19.4', defaultResult: 'соответствует' },
        { num: 5, parameter: 'Толщина стенки:\n• Недеформированный участок в результате дорнования\n• Деформированный участок в результате дорнования\n• Участок под резьбой, соприкасающейся с водой', unit: 'мм', standard: 'ГОСТ 31311-2022 пп. 8.2, 5.14.4', defaultResult: '0,48\n0,45\n0,46' },
        { num: 6, parameter: 'Качество резьбы', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.3, п. 5.7', defaultResult: 'соответствует' },
        { num: 7, parameter: 'Герметичность', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.5, п. 5.2', defaultResult: 'Выдерживает\n(Рмакс=1,6МПа испытания проводились при Твод=22°С, Рисп = 2,4МПа)' },
        { num: 8, parameter: 'Статическая прочность', unit: '-', standard: 'ГОСТ 31311-2022 п. 8.6, п. 5.3', defaultResult: 'Выдерживает\n(Рмакс=1,6МПа испытания проводились при Твод=22°С, Рисп = 4,0МПа)' },
        { num: 9, parameter: 'Номинальный тепловой поток 4) прибора', unit: 'Вт', standard: 'ГОСТ Р 53583-2009 пп. 4.4.3-6, 7.2-7.4', defaultResult: '1029\n(при Ратм = 99,19 кПа)' },
        { num: 10, parameter: 'Отклонение номинального теплового потока', unit: '%', standard: 'ГОСТ 31311-2022 п. 5.4', defaultResult: '-1,15' },
        { num: 11, parameter: 'Класс покрытия 5)', unit: 'класс', standard: 'ГОСТ 35094-2024 п.5.1 Таблица 2', defaultResult: 'IV' },
      ],
      passportItems: STANDARD_PASSPORT_CHECKLIST.map((i) => i.section),
    },
  ];
}

export function getCustomPresetDefinitions(): CustomPresetDefinition[] {
  try {
    const saved = localStorage.getItem(CUSTOM_PRESETS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to load custom presets', e);
  }
  return getDefaultPresetDefinitions();
}

export function saveCustomPresetDefinitions(presets: CustomPresetDefinition[]): void {
  try {
    localStorage.setItem(CUSTOM_PRESETS_STORAGE_KEY, JSON.stringify(presets));
  } catch (e) {
    console.error('Failed to save custom presets', e);
  }
}

export function resetCustomPresetDefinitions(): CustomPresetDefinition[] {
  try {
    localStorage.removeItem(CUSTOM_PRESETS_STORAGE_KEY);
  } catch (e) {}
  return getDefaultPresetDefinitions();
}

export const STANDARD_PASSPORT_CHECKLIST: ChecklistItem[] = [
  {
    id: 'pass-1',
    num: 1,
    section: '- полное и (или) сокращенное наименование изготовителя, а также его адрес (местонахождение);',
    checks: {},
  },
  {
    id: 'pass-2',
    num: 2,
    section: '- наименование и торговое обозначение или товарный знак (при его наличии) отопительного прибора;',
    checks: {},
  },
  {
    id: 'pass-3',
    num: 3,
    section: '- страна происхождения (изготовления) отопительного прибора;',
    checks: {},
  },
  {
    id: 'pass-4',
    num: 4,
    section: '- номинальный тепловой поток отопительного прибора или его части по нормативной единице (секция, метр) в ваттах, а также степенной коэффициент n, характеризующий изменение теплового потока прибора в зависимости от температурного напора;',
    checks: {},
  },
  {
    id: 'pass-5',
    num: 5,
    section: '- линейные размеры отопительного прибора и (или) секции в нормативных единицах (сантиметрах, метрах);',
    checks: {},
  },
  {
    id: 'pass-6',
    num: 6,
    section: '- масса нетто отопительного прибора или его части по нормативной единице (секция, метр) в килограммах;',
    checks: {},
  },
  {
    id: 'pass-7',
    num: 7,
    section: '- максимальное избыточное рабочее давление теплоносителя, при котором допускается эксплуатация отопительного прибора;',
    checks: {},
  },
  {
    id: 'pass-8',
    num: 8,
    section: '- максимальная рабочая температура теплоносителя, при которой допускается эксплуатация отопительного прибора;',
    checks: {},
  },
  {
    id: 'pass-9',
    num: 9,
    section: '- сведения о приемке отопительного прибора службой технического контроля, дата выпуска (изготовления) отопительного прибора. В случае если дата выпуска (изготовления) нанесена непосредственно на отопительный прибор, допускается указывать только год выпуска (изготовления);',
    checks: {},
  },
  {
    id: 'pass-10',
    num: 10,
    section: '- сведения о гарантиях изготовителя, в том числе о гарантийном сроке службы отопительного прибора (в соответствии с нормативными требованиями);',
    checks: {},
  },
  {
    id: 'pass-11',
    num: 11,
    section: '- дата выпуска (изготовления) отопительного прибора;',
    checks: {},
  },
  {
    id: 'pass-12',
    num: 12,
    section: '- сведения о документе, подтверждающем соответствие отопительного прибора требованиям настоящего стандарта.',
    checks: {},
  },
];

export const STANDARD_MANUAL_CHECKLIST: ChecklistItem[] = [
  {
    id: 'man-1',
    num: 1,
    section: '- указания по установке приборов в помещениях (расстояние от пола, окон, стен и т.п.)',
    checks: {},
  },
  {
    id: 'man-2',
    num: 2,
    section: '- указания по порядку монтажа отопительного прибора и его частей;',
    checks: {},
  },
  {
    id: 'man-3',
    num: 3,
    section: '- рекомендации по установке запорно-регулирующей и воздухоотводящей арматуры (включая встроенную и пристроенную арматуру);',
    checks: {},
  },
  {
    id: 'man-4',
    num: 4,
    section: '- сведения об ограничениях условий эксплуатации (при необходимости);',
    checks: {},
  },
  {
    id: 'man-5',
    num: 5,
    section: '- требования к качеству теплоносителя (воды или другой специальной жидкости, применяемой для отопления в качестве теплоносителя), включая показатели предельно допустимого содержания растворенного кислорода в воде (в мкг/дм) и значения pH (водородного показателя);',
    checks: {},
  },
  {
    id: 'man-6',
    num: 6,
    section: '- требования по сливу (опорожнению) теплоносителя из отопительного прибора',
    checks: {},
  },
  {
    id: 'man-7',
    num: 7,
    section: '- Эксплуатационные документы (паспорт на отопительный прибор, сопроводительный талон отопительного прибора, инструкция по монтажу и эксплуатации отопительного прибора, единый эксплуатационный документ) должны быть выполнены на государственном(-ых) языке(-ах) государства, на территории которого реализуется отопительный прибор',
    checks: {},
  },
];

export const STANDARD_COATING_ROWS: CoatingQualityRow[] = [
  {
    id: 'coat-1',
    num: 1,
    parameter: 'Включения:',
    method: '',
    results: {},
    subRows: [
      {
        parameter: '- количество, шт./дм²',
        method: 'Визуальный контроль',
        results: {},
      },
      {
        parameter: '- размер, мм',
        method: 'Геометрические размеры',
        results: {},
      },
      {
        parameter: '- расстояния между включениями, мм',
        method: 'Геометрические размеры',
        results: {},
      },
    ],
  },
  {
    id: 'coat-2',
    num: 2,
    parameter: 'Шагрень',
    method: 'Визуальный контроль по рабочему образцу',
    results: {},
  },
  {
    id: 'coat-3',
    num: 3,
    parameter: 'Потеки',
    method: 'Визуальный контроль по рабочему образцу',
    results: {},
  },
  {
    id: 'coat-4',
    num: 4,
    parameter: 'Штрихи',
    method: 'Визуальный контроль по рабочему образцу',
    results: {},
  },
  {
    id: 'coat-5',
    num: 5,
    parameter: 'Волнистость, мм',
    method: 'Геометрические размеры',
    results: {},
  },
  {
    id: 'coat-6',
    num: 6,
    parameter: 'Пятнистость, неоднородная окраска',
    method: 'Визуальный контроль по рабочему образцу',
    results: {},
  },
];

/**
 * Generates full default protocol structure for a specific radiator type
 */
export function getPresetProtocol(type: RadiatorType, custom?: Partial<TestProtocol>): TestProtocol {
  const samples =
    type === 'steel_panel'
      ? ['0607261-19', '0607261-21', '0607261-24']
      : ['ID 01/14-1', 'ID 01/14-2', 'ID 01/14-3'];

  const sampleChecks: Record<string, string> = {
    [samples[0]]: 'V',
    [samples[1]]: 'V',
    [samples[2]]: 'V',
  };

  const coatResults: Record<string, string> = {
    [samples[0]]: 'отсутствует',
    [samples[1]]: 'отсутствует',
    [samples[2]]: 'отсутствует',
  };

  // Base equipment common to all thermal tests (items 1-9)
  const baseEquipment: EquipmentItem[] = [
    {
      id: 'eq-1',
      num: 1,
      name: 'Стенд тепловых испытаний\nИнв.№03001',
      parameter: 'Тепловой поток',
      range: '50-7500 Вт',
      accuracy: '–',
      verificationInfo: 'Аттестат №005 от 17.11.2025,\nДата след. аттестации 16.11.2026',
    },
    {
      id: 'eq-2',
      num: 2,
      name: 'Манометрический стенд\nИнв.№03002',
      parameter: 'Давление',
      range: 'От 0 до 250 кгс/см2',
      accuracy: '-',
      verificationInfo: 'Аттестат №006 от 17.11.2025\nДата след. аттестации 16.11.2026',
    },
    {
      id: 'eq-3',
      num: 3,
      name: 'Люксметр testo 540\nЗав.№ 46452744, инв. № 02074',
      parameter: 'Освещенность',
      range: '(0…99999) Люкс; (0…9300) фут-свеча',
      accuracy: 'Погрешность (номин. темп. 25℃, ±1 знач.): ±3 Люкс или ±3% от изм. вел.',
      verificationInfo: 'СП№С-АК/15-09-2025/464958369\nФБУ «Мордовский ЦСМ»,\nДата след. поверки 14.09.2026 г..',
    },
    {
      id: 'eq-4',
      num: 4,
      name: 'Барометр-анероид метеорологический МЕГЕОН БАММ-1М',
      parameter: 'Атмосферное давление',
      range: '80…106 кПа',
      accuracy: 'Погрешность не более ±0,2 кПа после введения поправок',
      verificationInfo: 'СП № С-ДЮП/03-10-2025/473231074\nООО «ПРОММАШ ТЕСТ МЕТРОЛОГИЯ»\nДата след. поверки 02.10.2026',
    },
    {
      id: 'eq-5',
      num: 5,
      name: 'Рулетки измерительные металлические RGK R-5',
      parameter: 'Геометрические размеры',
      range: '0…5000 мм',
      accuracy: '±0,2 мм',
      verificationInfo: 'СП №С-ДЮП/03-10-2025/473231075\nООО «ПРОММАШ ТЕСТ МЕТРОЛОГИЯ»\nДата след. поверки 02.10.2026',
    },
    {
      id: 'eq-6',
      num: 6,
      name: 'Лупы измерительные ЛИ-3-10х',
      parameter: 'Геометрические размеры',
      range: '0…15 мм',
      accuracy: '±0,020 мм',
      verificationInfo: 'СП № С-ДЮП/03-10-2025/473231072\nООО «ПРОММАШ ТЕСТ МЕТРОЛОГИЯ»\nДата след. поверки 02.10.2026',
    },
    {
      id: 'eq-7',
      num: 7,
      name: 'Линейки измерительные металлические торговой марки "Калиброн"',
      parameter: 'Геометрические размеры',
      range: '0…500 мм',
      accuracy: '-',
      verificationInfo: 'СП №С-ДЮП/04-10-2024/376955302\nООО «ПРОММАШ ТЕСТ МЕТРОЛОГИЯ»\nДата след. поверки 03.10.2026',
    },
    {
      id: 'eq-8',
      num: 8,
      name: 'Линейки поверочные ЛД-500',
      parameter: 'отклонений от прямолинейности и плоскостности плоских поверхностей',
      range: '0…500 мм',
      accuracy: '3,0 мкм',
      verificationInfo: 'СП№С-ДЮП/03-10-2025/473231084\nООО «ПРОММАШ ТЕСТ МЕТРОЛОГИЯ\nДата след. поверки 03.10.2026',
    },
    {
      id: 'eq-9',
      num: 9,
      name: 'Манометр цифровой МЦ-И-521-Р. Рег. №86705-22',
      parameter: 'Давление',
      range: 'От (0 до 25) МПа',
      accuracy: 'Класс точности 0,25',
      verificationInfo: 'СП №С-ДЛЮ/23-12-2025/491598580 от 23.12.25 ЗАО «РОСМА».\nДата след. Поверки 26.11.2028',
    },
  ];

  // Specific thread gauges (items 10-11)
  let threadGauges: EquipmentItem[] = [];
  if (type === 'cast_iron') {
    threadGauges = [
      {
        id: 'eq-10',
        num: 10,
        name: 'Калибр резьбовой для трубной цилиндрической резьбы (резьбовой калибр-пробка) G 1 1/4 В ПР зав.№ 45, инв.№02066',
        parameter: 'Контроль трубной цилиндрической резьбы по ГОСТ 6357-81',
        range: 'G 1 1/4',
        accuracy: '.',
        verificationInfo: 'СК №26-026429 от 24.04.2026\nООО «АМАТЕСТ»',
      },
      {
        id: 'eq-11',
        num: 11,
        name: 'Калибр резьбовой для трубной цилиндрической резьбы (резьбовой калибр-пробка) G 1 1/4 В НЕ зав.№56, инв.№02008',
        parameter: 'Контроль трубной цилиндрической резьбы по ГОСТ 6357-81',
        range: 'G 1 1/4',
        accuracy: '.',
        verificationInfo: 'СК №26-026428 от 24.04.2026\nООО «АМАТЕСТ»',
      },
    ];
  } else if (type === 'convector') {
    threadGauges = [
      {
        id: 'eq-10',
        num: 10,
        name: 'Калибр резьбовой для трубной цилиндрической резьбы (резьбовой калибр-пробка) G 3/4 В ПР зав.№ 17, инв.№02006',
        parameter: 'Контроль трубной цилиндрической резьбы по ГОСТ 6357-81',
        range: 'G 3/4',
        accuracy: '.',
        verificationInfo: 'СК №26-026431 от 24.04.2026\nООО «АМАТЕСТ»',
      },
      {
        id: 'eq-11',
        num: 11,
        name: 'Калибр резьбовой для трубной цилиндрической резьбы (резьбовой калибр-пробка) G 3/4 В НЕ зав.№79, инв.№02068',
        parameter: 'Контроль трубной цилиндрической резьбы по ГОСТ 6357-81',
        range: 'G 3/4',
        accuracy: '.',
        verificationInfo: 'СК №26-026430 от 24.04.2026\nООО «АМАТЕСТ»',
      },
    ];
  } else if (type === 'aluminum_bimetal') {
    threadGauges = [
      {
        id: 'eq-10',
        num: 10,
        name: 'Калибр резьбовой для трубной цилиндрической резьбы (резьбовой калибр-пробка) G 1 В ПР зав.№ 12, инв.№02055',
        parameter: 'Контроль трубной цилиндрической резьбы по ГОСТ 6357-81',
        range: 'G 1',
        accuracy: '.',
        verificationInfo: 'СК №26-026425 от 24.04.2026\nООО «АМАТЕСТ»',
      },
      {
        id: 'eq-11',
        num: 11,
        name: 'Калибр резьбовой для трубной цилиндрической резьбы (резьбовой калибр-пробка) G 1 В НЕ зав.№ 14, инв.№02056',
        parameter: 'Контроль трубной цилиндрической резьбы по ГОСТ 6357-81',
        range: 'G 1',
        accuracy: '.',
        verificationInfo: 'СК №26-026426 от 24.04.2026\nООО «АМАТЕСТ»',
      },
    ];
  } else {
    // Steel tubular & panel (G 1/2)
    threadGauges = [
      {
        id: 'eq-10',
        num: 10,
        name: 'Калибр резьбовой для трубной цилиндрической резьбы (резьбовой калибр-пробка) G 1/2 В ПР зав.№ 38, инв.№0210',
        parameter: 'Контроль трубной цилиндрической резьбы по ГОСТ 6357-81',
        range: 'G 1/2',
        accuracy: '.',
        verificationInfo: 'СК №26-026425 от 24.04.2026\nООО «АМАТЕСТ»',
      },
      {
        id: 'eq-11',
        num: 11,
        name: 'Калибр резьбовой для трубной цилиндрической резьбы (резьбовой калибр-пробка) G 1/2 В НЕ зав.№37, инв.№02002',
        parameter: 'Контроль трубной цилиндрической резьбы по ГОСТ 6357-81',
        range: 'G 1/2',
        accuracy: '.',
        verificationInfo: 'СК №26-026426 от 24.04.2026\nООО «АМАТЕСТ»',
      },
    ];
  }

  // Measuring tools (items 12-20)
  const measuringTools: EquipmentItem[] = [
    {
      id: 'eq-12',
      num: 12,
      name: 'Микрометр МТ 25, зав.№20210, инв.№02011',
      parameter: 'Толщина стенки',
      range: '(0-25) мм',
      accuracy: '1 класс, ±2 мкм',
      verificationInfo: 'СП №С-ДЮП/03-10-2025/473231080\nООО «ПРОММАШ ТЕСТ МЕТРОЛОГИЯ»\nДата след. поверки 02.10.2026',
    },
    {
      id: 'eq-13',
      num: 13,
      name: 'Ваттметр многофункциональный цифровой СМ3010 Зав № 0132, инв. № 02041',
      parameter: 'Измерение тока, напряжения, активной мощности и частоты в цепях постоянного тока',
      range: 'Напряжение от 0,1 UП до 1,05 UП, ток – от 0,1 IП до 1,05 IП. Частота , при входном напряжении от 0.1 Uп до Uп, от 40 до 5000 Гц.',
      accuracy: 'Класс точности 0.1',
      verificationInfo: 'СП№ С-ГХС/19-08-2025/458306921\nООО "ЦМ"\nДата след. поверки 18.08.2027',
    },
    {
      id: 'eq-14',
      num: 14,
      name: 'Источник питания постоянного тока лабораторный программируемый EA-PS 9500-60 3U Зав.№2428570001 Инв.№02108',
      parameter: 'Напряжение Сила тока Мощность',
      range: 'Макс выход. напряжение 500В\nМакс выход ток 60 А\nМакс выход мощность 10кВт',
      accuracy: 'Напряжение < 0,1%, Ток < 0,2% Мощность < 1%,',
      verificationInfo: 'СП №С-ДЮП/12-11-2024/389026890 от 12.11.2024 ООО «ПРОММАШ ТЕСТ МЕТРОЛОГИЯ»\nДата след. поверки 11.11.2026',
    },
    {
      id: 'eq-15',
      num: 15,
      name: 'Термометр лабораторный электронный Зав.№ 87250574 Датчик № Э 87250574-1',
      parameter: 'Температура',
      range: '(-50..+200) °С',
      accuracy: '± 0,02 °С',
      verificationInfo: 'СП №С-ГХТ/18-07-2025/449918004\nСП № С-ГХТ/18-07-2025/449917997\nООО "ТЕРМЭКС"\nДата след. Поверки 17.07.2026',
    },
    {
      id: 'eq-16',
      num: 16,
      name: 'Термометр лабораторный электронный Зав.№ 87250574 Датчик № Э 87250574-2',
      parameter: 'Температура',
      range: '(-50..+200) °С',
      accuracy: '± 0,02 °С',
      verificationInfo: 'СП №С-ГХТ/18-07-2025/449917975\nСП №С-ГХТ/18-07-2025/449917988\nООО "ТЕРМЭКС"\nДата след. Поверки 17.07.2026',
    },
    {
      id: 'eq-17',
      num: 17,
      name: 'Термометр лабораторный электронный Зав.№ 87250572 Датчик № Э 87250572-1',
      parameter: 'Температура',
      range: '(-50..+200) °С',
      accuracy: '± 0,02 °С',
      verificationInfo: 'СП №С-ГХТ/18-07-2025/449918033\nСП №С-ГХТ/18-07-2025/449918027\nООО "ТЕРМЭКС"\nДата след. Поверки 17.07.2026',
    },
    {
      id: 'eq-18',
      num: 18,
      name: 'Термометр биметаллический БТ-52.211 зав. № 3515887, инв. № 02083',
      parameter: 'Температура',
      range: '(-30 … +70)°C',
      accuracy: 'класс точности 1,5',
      verificationInfo: 'СП № С-ДЛЮ/28-11-2023/297505540 от 28.11.2023 ЗАО «РОСМА»\nДата след. Поверки 27.11.2026',
    },
    {
      id: 'eq-19',
      num: 19,
      name: 'Преобразователь расхода ЛГК410 зав. № 10260, инв. № 02098',
      parameter: 'Расход',
      range: '0,024-6 м3/час',
      accuracy: 'класс точности 1',
      verificationInfo: 'СП №С-ДГС/23-04-2024/335646860 от 23.04.2024 АО «ТЭМ»\nДата след. поверки 22.04.2028',
    },
    {
      id: 'eq-20',
      num: 20,
      name: 'Секундомер механический однострелочный СОПпр-2а-3-000 зав. № 4129, инв № 02042',
      parameter: 'Измерение интервалов времени',
      range: 'Секундная шкала 0-60 с;\nМинутная шкала 0-30 мин.',
      accuracy: 'Класс точности 3',
      verificationInfo: 'СП № С-ВЦЛ/10-03-2026/510944237 от 10.03.2026, действует до 09.03.2027,\nООО "НМОП"',
    },
  ];

  const fullEquipment = [...baseEquipment, ...threadGauges, ...measuringTools].map((eq, i) => ({
    ...eq,
    num: i + 1,
  }));

  // Build test result rows tailored to the radiator type (using custom definitions if configured)
  const testRows: TestResultRow[] = [];
  const customDefs = getCustomPresetDefinitions();
  const customDef = customDefs.find((d) => d.typeId === type);

  if (customDef && customDef.indicators && customDef.indicators.length > 0) {
    customDef.indicators.forEach((ind, idx) => {
      const pLower = ind.parameter.toLowerCase();
      const isHeat = pLower.includes('тепловой поток');
      const isDev = pLower.includes('отклонение');
      const rowResults: Record<string, string> = {};

      samples.forEach((s, sIdx) => {
        if ((isHeat || isDev) && sIdx > 0) {
          rowResults[s] = '-';
        } else {
          rowResults[s] = ind.defaultResult || 'соответствует';
        }
      });

      testRows.push({
        id: `row-v-${type}-${idx + 1}-${Date.now()}`,
        num: idx + 1,
        parameter: ind.parameter,
        unit: ind.unit,
        standard: ind.standard,
        results: rowResults,
      });
    });
  } else {
    // Fallback default rows
    testRows.push(
      {
        id: `row-v-${type}-1`,
        num: 1,
        parameter: 'Внешний вид',
        unit: '-',
        results: { [samples[0]]: 'соответствует 2)', [samples[1]]: 'соответствует 2)', [samples[2]]: 'соответствует 2)' },
        standard: type === 'convector'
          ? 'ГОСТ 31311-2022 п. 8.1, п. 5.5, 5.6, п. 5.14.1, п. 5.14.3'
          : 'ГОСТ 31311-2022 п. 8.1, п. 5.5, 5.6',
      },
      {
        id: `row-v-${type}-2`,
        num: 2,
        parameter: 'Комплектность 3)',
        unit: '-',
        results: { [samples[0]]: 'соответствует', [samples[1]]: 'соответствует', [samples[2]]: 'соответствует' },
        standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.18',
      },
      {
        id: `row-v-${type}-3`,
        num: 3,
        parameter: 'Маркировка',
        unit: '-',
        results: { [samples[0]]: 'соответствует', [samples[1]]: 'соответствует', [samples[2]]: 'соответствует' },
        standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.19.1',
      },
      {
        id: `row-v-${type}-4`,
        num: 4,
        parameter: 'Упаковка',
        unit: '-',
        results: { [samples[0]]: 'соответствует', [samples[1]]: 'соответствует', [samples[2]]: 'соответствует' },
        standard: 'ГОСТ 31311-2022 п. 8.1, п. 5.19.2-5.19.4',
      }
    );

    if (type === 'convector') {
      testRows.push({
        id: `row-v-${type}-5`,
        num: 5,
        parameter: 'Толщина стенки:\n• Недеформированный участок в результате дорнования\n• Деформированный участок в результате дорнования\n• Участок под резьбой, соприкасающейся с водой',
        unit: 'мм',
        results: {
          [samples[0]]: '0,48\n0,45\n0,46',
          [samples[1]]: '0,47\n0,46\n0,46',
          [samples[2]]: '0,47\n0,46\n0,45',
        },
        standard: 'ГОСТ 31311-2022 пп. 8.2, 5.14.4',
      });
    } else if (type === 'cast_iron') {
      testRows.push(
        {
          id: `row-v-${type}-5`,
          num: 5,
          parameter: 'Толщина стенки чугунной секции',
          unit: 'мм',
          results: { [samples[0]]: '4,02', [samples[1]]: '4,00', [samples[2]]: '4,02' },
          standard: 'ГОСТ 31311-2022 пп. 8.2, 5.9.3',
        },
        {
          id: `row-v-${type}-6`,
          num: 6,
          parameter: 'Отклонение смещения соединяемых плоскостей секций',
          unit: 'мм',
          results: { [samples[0]]: '0,2', [samples[1]]: '0,2', [samples[2]]: '0,1' },
          standard: 'ГОСТ 31311-2022 пп. 8.2, 5.9.1',
        }
      );
    } else if (type === 'steel_panel') {
      testRows.push({
        id: `row-v-${type}-5`,
        num: 5,
        parameter: 'Толщина стенки панели',
        unit: 'мм',
        results: { [samples[0]]: '1,32', [samples[1]]: '1,30', [samples[2]]: '1,31' },
        standard: 'ГОСТ 31311-2022 пп. 8.2, 5.10',
      });
    } else if (type === 'aluminum_bimetal') {
      testRows.push({
        id: `row-v-${type}-5`,
        num: 5,
        parameter: 'Толщина стенки',
        unit: 'мм',
        results: {
          [samples[0]]: '1,75',
          [samples[1]]: '1,78',
          [samples[2]]: '1,74',
        },
        standard: 'ГОСТ 31311-2022 пп. 8.2, 5.11',
      });
    } else {
      testRows.push({
        id: `row-v-${type}-5`,
        num: 5,
        parameter: 'Толщина стенки:\n• Коллектора\n• Вертикального канала',
        unit: 'мм',
        results: {
          [samples[0]]: '1,51\n1,27',
          [samples[1]]: '1,54\n1,24',
          [samples[2]]: '1,53\n1,25',
        },
        standard: 'ГОСТ 31311-2022 пп. 8.2, 5.13',
      });
    }

    testRows.push({
      id: `row-v-${type}-thread-${Date.now()}-1`,
      num: testRows.length + 1,
      parameter: 'Качество резьбы',
      unit: '-',
      results: { [samples[0]]: 'соответствует', [samples[1]]: 'соответствует', [samples[2]]: 'соответствует' },
      standard: 'ГОСТ 31311-2022 п. 8.3, п. 5.7',
    });

    const pMax = type === 'convector' ? '1,6' : '1,0';
    const pTest = type === 'convector' ? '2,4' : '1,5';
    const pStat = type === 'convector' ? '4,0' : '2,5';

    testRows.push(
      {
        id: `row-v-${type}-tight-${Date.now()}-2`,
        num: testRows.length + 1,
        parameter: 'Герметичность',
        unit: '-',
        results: {
          [samples[0]]: `Выдерживает\n(Рмакс=${pMax}МПа испытания проводились при Твод=22°С, Рисп = ${pTest}МПа)`,
          [samples[1]]: `Выдерживает\n(Рмакс=${pMax}МПа испытания проводились при Твод=22°С, Рисп = ${pTest}МПа)`,
          [samples[2]]: `Выдерживает\n(Рмакс=${pMax}МПа испытания проводились при Твод=22°С, Рисп = ${pTest}МПа)`,
        },
        standard: 'ГОСТ 31311-2022 п. 8.5, п. 5.2',
      },
      {
        id: `row-v-${type}-stat-${Date.now()}-3`,
        num: testRows.length + 1,
        parameter: 'Статическая прочность',
        unit: '-',
        results: {
          [samples[0]]: `Выдерживает\n(Рмакс=${pMax}МПа испытания проводились при Твод=22°С, Рисп = ${pStat}МПа)`,
          [samples[1]]: `Выдерживает\n(Рмакс=${pMax}МПа испытания проводились при Твод=22°С, Рисп = ${pStat}МПа)`,
          [samples[2]]: `Выдерживает\n(Рмакс=${pMax}МПа испытания проводились при Твод=22°С, Рисп = ${pStat}МПа)`,
        },
        standard: 'ГОСТ 31311-2022 п. 8.6, п. 5.3',
      },
      {
        id: `row-v-${type}-heat-${Date.now()}-4`,
        num: testRows.length + 1,
        parameter: type === 'convector' || type === 'steel_panel' ? 'Номинальный тепловой поток 4) прибора' : 'Номинальный тепловой поток 4) 1 секции',
        unit: 'Вт',
        results: {
          [samples[0]]: type === 'convector' ? '1029\n(при Ратм = 99,19 кПа)' : type === 'cast_iron' ? '124\n(при Ратм = 98,92 кПа)' : '101\n(при Ратм = 101,99 кПа)',
          [samples[1]]: '-',
          [samples[2]]: '-',
        },
        standard: 'ГОСТ Р 53583-2009 пп. 4.4.3-6, 7.2-7.4',
      },
      {
        id: `row-v-${type}-dev-${Date.now()}-5`,
        num: testRows.length + 1,
        parameter: 'Отклонение номинального теплового потока',
        unit: '%',
        results: {
          [samples[0]]: type === 'convector' ? '-1,15' : type === 'cast_iron' ? '0' : '-1,0',
          [samples[1]]: '-',
          [samples[2]]: '-',
        },
        standard: 'ГОСТ 31311-2022 п. 5.4',
      },
      {
        id: `row-v-${type}-coat-${Date.now()}-6`,
        num: testRows.length + 1,
        parameter: 'Класс покрытия 5)',
        unit: 'класс',
        results: {
          [samples[0]]: 'IV',
          [samples[1]]: 'IV',
          [samples[2]]: 'IV',
        },
        standard: 'ГОСТ 35094-2024 п.5.1 Таблица 2',
      }
    );
  }

  // Renumber rows cleanly
  testRows.forEach((r, idx) => {
    r.num = idx + 1;
  });

  // Prepare special statements for Section 11.1
  const specialStatements: string[] = [];
  if (type === 'cast_iron') {
    specialStatements.push(
      'На наружных поверхностях отопительных приборов нет заусенцев, острых кромок, сварочных брызг, наплывов пайки и других дефектов, которые могут травмировать людей.',
      'На поверхностях резьбовых соединений декоративные покрытия (порошковая краска, декоративные покрытия на жидкой основе) отсутствуют.'
    );
  } else if (type === 'convector') {
    specialStatements.push(
      '11.1.1. На поверхностях резьбовых соединений декоративные покрытия (порошковая краска, декоративные покрытия на жидкой основе) отсутствуют.',
      '11.1.2. Конструкция конвекторов обеспечивает возможность доступа к нагревательным элементам для их очистки в процессе эксплуатации.',
      '11.1.3. Конструкция и технология изготовления нагревательных элементов конвекторов обеспечивают плотную (неподвижную) посадку пластин или других теплопередающих элементов оребрения на трубах конвектора.'
    );
  } else {
    specialStatements.push(
      'На поверхностях резьбовых соединений декоративные покрытия (порошковая краска, декоративные покрытия на жидкой основе) отсутствуют.'
    );
  }

  // Passport & Manual checklist items populated with 'V'
  const passportItems = STANDARD_PASSPORT_CHECKLIST.map((item) => ({
    ...item,
    checks: { ...sampleChecks },
  }));

  const manualItems = STANDARD_MANUAL_CHECKLIST.map((item) => ({
    ...item,
    checks: { ...sampleChecks },
  }));

  const coatResultsPlural: Record<string, string> = {
    [samples[0]]: 'отсутствуют',
    [samples[1]]: 'отсутствуют',
    [samples[2]]: 'отсутствуют',
  };
  const coatResultsDash: Record<string, string> = {
    [samples[0]]: '-',
    [samples[1]]: '-',
    [samples[2]]: '-',
  };
  const coatResultsSingular: Record<string, string> = {
    [samples[0]]: 'отсутствует',
    [samples[1]]: 'отсутствует',
    [samples[2]]: 'отсутствует',
  };

  const coatingRows: CoatingQualityRow[] = STANDARD_COATING_ROWS.map((item, idx) => {
    if (idx === 0) {
      return {
        ...item,
        results: { ...coatResultsPlural },
        subRows: item.subRows?.map((sub) => ({
          ...sub,
          results: { ...coatResultsDash },
        })),
      };
    }
    if (idx === 2 || idx === 3) {
      // Потеки, Штрихи -> отсутствуют
      return {
        ...item,
        results: { ...coatResultsPlural },
      };
    }
    if (idx === 4) {
      // Волнистость, мм
      return {
        ...item,
        results: { [samples[0]]: '0,2', [samples[1]]: '0,2', [samples[2]]: '0,3' },
      };
    }
    return {
      ...item,
      results: { ...coatResultsSingular },
    };
  });

  // Thermal calculation values
  let thermalData = {
    exponentN: 1.28,
    flowDt70: 1215.78,
    flowDt50: 782.9,
    flowDt35: 501.09,
    radiationShareS: 0.3,
    atmCorrectionFb: 1.0,
    correctedDt70: 1215.78,
    correctedDt50: 782.9,
    correctedDt35: 501.09,
    nominalFlowQ0: 1212,
    nominalFlowPerSection: 101,
    passportFlowDt70: 102,
    deviationPercent: -1.0,
    equationFormula: 'Qi = 1211,7x(ΔTi / 70)^1,28',
  };

  if (type === 'convector') {
    thermalData = {
      exponentN: 1.41,
      flowDt70: 1026.18,
      flowDt50: 631.81,
      flowDt35: 380.18,
      radiationShareS: 0.05,
      atmCorrectionFb: 1.02,
      correctedDt70: 1027.21,
      correctedDt50: 643.81,
      correctedDt35: 387.4,
      nominalFlowQ0: 1029,
      nominalFlowPerSection: undefined,
      passportFlowDt70: 1041,
      deviationPercent: -1.15,
      equationFormula: 'Qi = 1029,4x(ΔTi / 70)^1,41',
    };
  } else if (type === 'cast_iron') {
    thermalData = {
      exponentN: 1.31,
      flowDt70: 617.76,
      flowDt50: 397.0,
      flowDt35: 247.47,
      radiationShareS: 0.3,
      atmCorrectionFb: 1.016,
      correctedDt70: 620.73,
      correctedDt50: 401.45,
      correctedDt35: 250.24,
      nominalFlowQ0: 622,
      nominalFlowPerSection: 124,
      passportFlowDt70: 124,
      deviationPercent: 0.0,
      equationFormula: 'Qi = 621,84x(ΔTi / 70)^1,31',
    };
  }

  // Sample names by radiator type
  let defaultSampleName = 'Стальной трубчатый радиатор торговой марки «ROYAL THERMO», модели Shift Q30-VC2050.12.9016 (3 шт). Образцы получены в потребительской упаковке';
  let defaultDocNumber = '4/26';
  let defaultDocDate = '19 января 2026 г.';
  let defaultReason = 'направление от ОС «Посейдон» №1211252 21.11.2025';
  let defaultManuf = '«JIANGXI AVONFLOW HVAC TECH CO.,LTD», Китай';

  if (type === 'cast_iron') {
    defaultSampleName = 'отопительные радиаторы чугунные моделей РАДИМАКС YORK 400, 5 секций, (3 шт). Образцы получены в потребительской упаковке';
    defaultDocNumber = '196/26';
    defaultDocDate = '06 августа 2026 г.';
    defaultReason = 'направление от ОС «ИнтерТестСтрой+» №01231 от 17.06.2026';
    defaultManuf = 'ООО «ПКФ Радимакс», Россия';
  } else if (type === 'convector') {
    defaultSampleName = 'конвекторы отопления торговой марки «ARBONIA» естественной конвекции серий AVN, моделей AVN36110125L01X (3 шт). Образцы получены в потребительской упаковке';
    defaultDocNumber = '151/26';
    defaultDocDate = '09 июля 2026 г.';
    defaultReason = 'Направление № 01223 от 20.06.2026';
    defaultManuf = 'Общество с ограниченной ответственностью "Консоль", Россия';
  } else if (type === 'steel_panel') {
    defaultSampleName = 'Стальной панельный радиатор 22х300х1500 марки RUTERM, 3 шт. Образцы получены в потребительской упаковке.';
    defaultDocNumber = '215/26';
    defaultDocDate = '20 августа 2026 г.';
    defaultReason = 'заявка от ООО «Рутерм» № 07/20 от 20.07.2026';
    defaultManuf = 'ООО «Рутерм», Россия';
  } else if (type === 'aluminum_bimetal') {
    defaultSampleName = 'Радиаторы отопления алюминиевые секционные марки МИКТЕРМ 500, 6 секций (3 шт). Образцы получены в потребительской упаковке';
    defaultDocNumber = '88/26';
    defaultDocDate = '14 мая 2026 г.';
    defaultReason = 'направление от ОС «СТРОЙСЕРТ» № 441 от 02.05.2026';
    defaultManuf = 'ООО «Миктерм», Россия';
  }

  const base: TestProtocol = {
    id: `protocol-${Date.now()}`,
    radiatorType: type,
    title: `Протокол испытаний (${RADIATOR_TYPES.find((t) => t.id === type)?.shortName}) №${defaultDocNumber}`,
    protocolNumber: defaultDocNumber,
    protocolDate: defaultDocDate,
    updatedAt: new Date().toISOString(),
    labHeader: {
      labOrgName: 'Общество с ограниченной ответственностью «Научно-исследовательский институт «ИКСЭл» (ООО «НИИ «ИКСЭл»)',
      labOrgShortName: 'ООО «НИИ «ИКСЭл»',
      legalAddress: '601021, Владимирская область, м. р-н Киржачский, г.п. город Киржач, мкр. Красный Октябрь, ул Первомайская, д. 1/87, этаж 3, помещ. 174',
      labActivityAddress: '601021, Владимирская область, м. р-н Киржачский, г.п. город Киржач, мкр. Красный Октябрь, ул Первомайская, д. 1',
      contacts: 'e-mail: info@niixel.ru, тел.8(985)760-54-07',
      accreditationNumber: 'RA.RU.21PP37',
      approverPosition: 'Руководитель ИЛ',
      approverOrg: 'ООО «НИИ «ИКСЭл»',
      approverName: 'Маслов А.В.',
      approvalDate: '',
      includeStamp: true,
    },
    generalInfo: {
      labActivityPlace: '601021, Владимирская область, м. р-н Киржачский, г.п. город Киржач, мкр. Красный Октябрь, ул Первомайская, д. 1, e-mail: info@niixel.ru, тел.8(985)760-54-07',
      sampleName: defaultSampleName,
      reason: defaultReason,
      manufacturer: defaultManuf,
      customerInfo: 'Орган по сертификации продукции\nтел. +7 926 175 11 64\nE-mail: msk.poseidon@mail.ru\nЮридический адрес: 1088817, Россия, город Москва, Внуковское поселение, бульвар Андрея Тарковского, дом 9 эт.1 пом. VIII',
      samplingAct: defaultReason,
      sampleReceiptDate: '14.01.2026',
      testingPeriod: '14.01.2026-19.01.2026',
    },
    equipment: fullEquipment,
    testResults: {
      legend: 'Рмакс - максимальное избыточное рабочее давление по техническому паспорту производителя;\nРисп - давление при испытании  Ратм - атмосферное давление  Твод - температура воды при испытании',
      samples,
      rows: testRows,
      footnotes: [
        '1) Идентификационный номер образца, присвоенный ИЛ «НИИ «ИКСЭл»',
        '2) См. Мнения и интерпретации п.11.1',
        '3) См. Мнения и интерпретации п.11.2',
        '4) См. Мнения и интерпретации п.11.3',
        '5) См. Мнения и интерпретации п.11.4',
      ],
    },
    interpretations: {
      sectionNumber: '11.1',
      title: 'Отопительные приборы должны соответствовать требованиям нормативной документации:',
      legend: 'Таблица 1\nНаличие содержимого - V ; отсутствие - ---',
      items: passportItems,
      additionalText: '',
      specialStatements,
      passportTable: {
        enabled: true,
        title: '11.2.1 Содержание паспорта на отопительный прибор:',
        items: passportItems,
      },
      manualTable: {
        enabled: true,
        title: '11.2.2 Содержание Инструкции по монтажу и эксплуатации отопительного прибора:',
        items: manualItems,
      },
      thermalTable: {
        enabled: true,
        title: '11.3 Первичные данные для расчета номинального теплового потока электрическим методом:',
        data: thermalData,
      },
      coatingTable: {
        enabled: true,
        title: '11.4 Показатели для определения класса покрытия (Таблица 4):',
        conclusion: 'В соответствии с ГОСТ 35094-2024 п.5.1 Таблица 2 покрытие соответствует IV классу',
        rows: coatingRows,
      },
    },
    photos: [],
    notesSection: {
      notes: [
        '*-образцы и информация по ним предоставлены Заказчиком;',
        '**-сведения о неопределенности измерений указывается по запросу Заказчика, согласно заявке, указание данной информации в протоколе не требуется.',
        'Испытательная лаборатория не несёт ответственность за информацию, предоставленную Заказчиком.',
        'Результаты относятся только к объектам, предоставленным Заказчиком и прошедшим исследования (испытания) и измерения.',
        'Настоящий протокол не может быть воспроизведён не в полном объёме без разрешения руководителя испытательной лаборатории.',
      ],
      endText: 'КОНЕЦ ПРОТОКОЛА',
      engineerPosition: 'Инженер-испытатель',
      engineerName: 'Иванов И.И.',
      includeEngineerSignature: false,
    },
  };

  return { ...base, ...custom };
}

/**
 * Intelligent detector for RadiatorType from arbitrary text string
 */
export function detectRadiatorTypeFromText(text: string): RadiatorType {
  if (!text) return 'steel_panel';
  const lower = text.toLowerCase();

  // 1. Cast iron (Чугунные)
  if (
    lower.includes('чугун') ||
    lower.includes('чугунный') ||
    lower.includes('чугунные') ||
    lower.includes('радиамакс') ||
    lower.includes('radimax') ||
    lower.includes('york') ||
    lower.includes('мс-140') ||
    lower.includes('мс 140') ||
    lower.includes('мс-90') ||
    lower.includes('мс 90') ||
    lower.includes('мси') ||
    lower.includes('ностальгия') ||
    lower.includes('exemet') ||
    lower.includes('viadrus') ||
    lower.includes('guratec')
  ) {
    return 'cast_iron';
  }

  // 2. Convectors (Конвекторы)
  if (
    lower.includes('конвектор') ||
    lower.includes('конвекторы') ||
    lower.includes('arbonia') ||
    lower.includes('арбония') ||
    lower.includes('консоль') ||
    lower.includes('изотерм') ||
    lower.includes('дорнован') ||
    lower.includes('оребрени') ||
    lower.includes('внутрипольный') ||
    lower.includes('напольный конвектор') ||
    lower.includes('настенный конвектор') ||
    lower.includes('varmann') ||
    lower.includes('minib') ||
    lower.includes('techno')
  ) {
    return 'convector';
  }

  // 3. Steel panel (Стальные панельные радиаторы)
  // Check panel keywords and common panel indicators BEFORE generic sectionals
  if (
    lower.includes('панельн') ||
    lower.includes('панель') ||
    lower.includes('panel') ||
    lower.includes('стальной панельный') ||
    lower.includes('стальные панельные') ||
    lower.includes('smartinstall') ||
    lower.includes('смартинсталл') ||
    lower.includes('afulise') ||
    lower.includes('афулисе') ||
    lower.includes('ruterm') ||
    lower.includes('рутерм') ||
    lower.includes('prado') ||
    lower.includes('прадо') ||
    lower.includes('lemax') ||
    lower.includes('лемакс') ||
    lower.includes('kermi') ||
    lower.includes('керми') ||
    lower.includes('buderus') ||
    lower.includes('будерус') ||
    lower.includes('purmo') ||
    lower.includes('пурмо') ||
    lower.includes('лидея') ||
    lower.includes('oasis pro') ||
    lower.includes('borsan') ||
    lower.includes('sanica') ||
    lower.includes('heaton') ||
    lower.includes('ventil') ||
    lower.includes('compact') ||
    lower.includes('profil') ||
    lower.includes('hygiene') ||
    /тип\s*(?:10|11|12|20|21|22|30|33|44)/i.test(lower) ||
    /type\s*(?:10|11|12|20|21|22|30|33|44)/i.test(lower) ||
    /\b(?:10|11|20|21|22|30|33)[\s\-_хx*]+(?:300|400|500|600|900)[\s\-_хx*]+(?:400|500|600|700|800|900|1000|1100|1200|1300|1400|1500|1600|1800|2000|2200|2400|2600|3000)/i.test(lower) ||
    /\b[сc][123][0123]\b/i.test(lower) ||
    /\b[vв][123][0123]\b/i.test(lower) ||
    /\bvc[123][0123]\b/i.test(lower) ||
    /\bvk[123][0123]\b/i.test(lower)
  ) {
    return 'steel_panel';
  }

  // 4. Steel tubular (Стальные трубчатые)
  if (
    lower.includes('трубчат') ||
    lower.includes('трубчатый') ||
    lower.includes('трубчатые') ||
    lower.includes('tubular') ||
    lower.includes('shift') ||
    lower.includes('royal thermo') ||
    lower.includes('гармония') ||
    lower.includes('соло') ||
    lower.includes('quadrum') ||
    lower.includes('zehnder') ||
    lower.includes('charleston') ||
    lower.includes('irsap') ||
    lower.includes('tubog')
  ) {
    return 'steel_tubular';
  }

  // 5. Aluminum / Bimetal (Алюминиевые и биметаллические секционные)
  if (
    lower.includes('алюмин') ||
    lower.includes('биметал') ||
    lower.includes('секционн') ||
    lower.includes('литой алюминий') ||
    lower.includes('миктерм') ||
    lower.includes('mikterm') ||
    lower.includes('monolit') ||
    lower.includes('monolite') ||
    lower.includes('rifar') ||
    lower.includes('рифар') ||
    lower.includes('tenrad') ||
    lower.includes('fondital') ||
    lower.includes('global') ||
    lower.includes('radena')
  ) {
    return 'aluminum_bimetal';
  }

  return 'steel_panel';
}
