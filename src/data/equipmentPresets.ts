import { EquipmentItem } from '../types';

export interface EquipmentPreset {
  id: string;
  name: string;
  parameter: string;
  range: string;
  accuracy: string;
  verificationInfo: string;
  category?: 'pressure' | 'geometry' | 'temperature' | 'electrical' | 'general' | 'custom';
}

export const DEFAULT_EQUIPMENT_PRESETS: EquipmentPreset[] = [
  {
    id: 'preset-eq-1',
    name: 'Стенд тепловых испытаний\nИнв.№03001',
    parameter: 'Тепловой поток',
    range: '50-7500 Вт',
    accuracy: '–',
    verificationInfo: 'Аттестат №005 от 17.11.2025,\nДата след. аттестации 16.11.2026',
    category: 'temperature',
  },
  {
    id: 'preset-eq-2',
    name: 'Манометрический стенд Инв.№03002',
    parameter: 'Давление',
    range: 'От 0 до 250 кгс/см2',
    accuracy: '-',
    verificationInfo: 'Аттестат №006 от 17.11.2025\nДата след. аттестации 16.11.2026',
    category: 'pressure',
  },
  {
    id: 'preset-eq-3',
    name: 'Манометр цифровой МЦ-И-521-Р. Рег. №86705-22',
    parameter: 'Давление',
    range: 'От (0 до 25) МПа',
    accuracy: 'Класс точности 0,25',
    verificationInfo: 'СП №С-ДЛЮ/23-12-2025/491598580 от 23.12.25 ЗАО «РОСМА».\nДата след. Поверки 26.11.2028',
    category: 'pressure',
  },
  {
    id: 'preset-eq-4',
    name: 'Микрометр МТ 25, зав.№20210, инв.№02011',
    parameter: 'Толщина стенки',
    range: '(0-25) мм',
    accuracy: '1 класс, ±2 мкм',
    verificationInfo: 'СП №С-ДЮП/03-10-2025/473231080 ООО «ПРОММАШ ТЕСТ МЕТРОЛОГ»\nДата след. поверки 02.10.2026',
    category: 'geometry',
  },
  {
    id: 'preset-eq-5',
    name: 'Штангенциркуль ШЦЦ-I-150-0,01 зав. № 84721',
    parameter: 'Линейные размеры',
    range: '0-150 мм',
    accuracy: '±0,02 мм',
    verificationInfo: 'СП № С-СПБ/14-04-2025/38192014 ФБУ «Тест-С.-Петербург»\nДата след. поверки 13.04.2026',
    category: 'geometry',
  },
  {
    id: 'preset-eq-6',
    name: 'Термометр биметаллический БТ-52.211 зав. № 3515887, инв. № 02083',
    parameter: 'Температура',
    range: '(-30 … +70)°C',
    accuracy: 'класс точности 1,5',
    verificationInfo: 'СП № С-ДЛЮ/28-11-2023/297505540 от 28.11.2023 ЗАО «РОСМА»\nДата след. Поверки 27.11.2026',
    category: 'temperature',
  },
  {
    id: 'preset-eq-7',
    name: 'Термометр лабораторный электронный Зав.№ 87250574 Датчик № Э 87250574-1',
    parameter: 'Температура',
    range: '(-50..+200) °С',
    accuracy: '± 0,02 °С',
    verificationInfo: 'СП №С-ГХТ/18-07-2025/449918004\nСП № С-ГХТ/18-07-2025/449917997\nООО "ТЕРМЭКС"\nДата след. Поверки 17.07.2026',
    category: 'temperature',
  },
  {
    id: 'preset-eq-8',
    name: 'Термометр лабораторный электронный Зав.№ 87250574 Датчик № Э 87250574-2',
    parameter: 'Температура',
    range: '(-50..+200) °С',
    accuracy: '± 0,02 °С',
    verificationInfo: 'СП №С-ГХТ/18-07-2025/449917975\nСП №С-ГХТ/18-07-2025/449917988\nООО "ТЕРМЭКС"\nДата след. Поверки 17.07.2026',
    category: 'temperature',
  },
  {
    id: 'preset-eq-9',
    name: 'Термометр лабораторный электронный Зав.№ 87250572 Датчик № Э 87250572-1',
    parameter: 'Температура',
    range: '(-50..+200) °С',
    accuracy: '± 0,02 °С',
    verificationInfo: 'СП №С-ГХТ/18-07-2025/449918033\nСП №С-ГХТ/18-07-2025/449918027\nООО "ТЕРМЭКС"\nДата след. Поверки 17.07.2026',
    category: 'temperature',
  },
  {
    id: 'preset-eq-10',
    name: 'Калибр резьбовой для трубной цилиндрической резьбы G 1/2 В ПР зав.№ 38, инв.№0210',
    parameter: 'Контроль трубной цилиндрической резьбы по ГОСТ 6357-81',
    range: 'G 1/2',
    accuracy: 'по ГОСТ 6357-81',
    verificationInfo: 'СК №26-026425 от 24.04.2026\nООО «АМАТЕСТ»',
    category: 'geometry',
  },
  {
    id: 'preset-eq-11',
    name: 'Калибр резьбовой для трубной цилиндрической резьбы G 1/2 В НЕ зав.№37, инв.№02002',
    parameter: 'Контроль трубной цилиндрической резьбы по ГОСТ 6357-81',
    range: 'G 1/2',
    accuracy: 'по ГОСТ 6357-81',
    verificationInfo: 'СК №26-026426 от 24.04.2026\nООО «АМАТЕСТ»',
    category: 'geometry',
  },
  {
    id: 'preset-eq-12',
    name: 'Калибр резьбовой для трубной цилиндрической резьбы G 1 В ПР зав.№ 12, инв.№02055',
    parameter: 'Контроль трубной цилиндрической резьбы по ГОСТ 6357-81',
    range: 'G 1',
    accuracy: 'по ГОСТ 6357-81',
    verificationInfo: 'СК №26-026425 от 24.04.2026\nООО «АМАТЕСТ»',
    category: 'geometry',
  },
  {
    id: 'preset-eq-13',
    name: 'Калибр резьбовой для трубной цилиндрической резьбы G 1 В НЕ зав.№ 14, инв.№02056',
    parameter: 'Контроль трубной цилиндрической резьбы по ГОСТ 6357-81',
    range: 'G 1',
    accuracy: 'по ГОСТ 6357-81',
    verificationInfo: 'СК №26-026426 от 24.04.2026\nООО «АМАТЕСТ»',
    category: 'geometry',
  },
  {
    id: 'preset-eq-14',
    name: 'Калибр резьбовой для трубной цилиндрической резьбы G 1 1/4 В ПР зав.№ 45, инв.№02066',
    parameter: 'Контроль трубной цилиндрической резьбы по ГОСТ 6357-81',
    range: 'G 1 1/4',
    accuracy: 'по ГОСТ 6357-81',
    verificationInfo: 'СК №26-026429 от 24.04.2026\nООО «АМАТЕСТ»',
    category: 'geometry',
  },
  {
    id: 'preset-eq-15',
    name: 'Калибр резьбовой для трубной цилиндрической резьбы G 3/4 В ПР зав.№ 17, инв.№02006',
    parameter: 'Контроль трубной цилиндрической резьбы по ГОСТ 6357-81',
    range: 'G 3/4',
    accuracy: 'по ГОСТ 6357-81',
    verificationInfo: 'СК №26-026431 от 24.04.2026\nООО «АМАТЕСТ»',
    category: 'geometry',
  },
  {
    id: 'preset-eq-16',
    name: 'Преобразователь расхода ЛГК410 зав. № 10260, инв. № 02098',
    parameter: 'Расход',
    range: '0,024-6 м3/час',
    accuracy: 'класс точности 1',
    verificationInfo: 'СП №С-ДГС/23-04-2024/335646860 от 23.04.2024 АО «ТЭМ»\nДата след. поверки 22.04.2028',
    category: 'electrical',
  },
  {
    id: 'preset-eq-17',
    name: 'Ваттметр многофункциональный цифровой СМ3010 Зав № 0132, инв. № 02041',
    parameter: 'Измерение тока, напряжения, активной мощности и частоты',
    range: 'U от 0,1 UП до 1,05 UП, I от 0,1 IП до 1,05 IП',
    accuracy: 'Класс точности 0.1',
    verificationInfo: 'СП№ С-ГХС/19-08-2025/458306921 ООО "ЦМ"\nДата след. поверки 18.08.2027',
    category: 'electrical',
  },
  {
    id: 'preset-eq-18',
    name: 'Источник питания постоянного тока лабораторный программируемый EA-PS 9500-60 3U Зав.№2428570001 Инв.№02108',
    parameter: 'Напряжение Сила тока Мощность',
    range: 'Макс U=500В, I=60А, P=10кВт',
    accuracy: 'U < 0,1%, I < 0,2%, P < 1%',
    verificationInfo: 'СП №С-ДЮП/12-11-2024/389026890 от 12.11.2024 ООО «ПРОММАШ ТЕСТ МЕТРОЛОГИЯ»\nДата след. поверки 11.11.2026',
    category: 'electrical',
  },
  {
    id: 'preset-eq-19',
    name: 'Барометр-анероид метеорологический МЕГЕОН БАММ-1М',
    parameter: 'Атмосферное давление',
    range: '80… 106 кПа',
    accuracy: 'Погрешность не более ±0,2 кПа',
    verificationInfo: 'СП № С-ДЮП/03-10-2025/473231074 ООО «ПРОММАШ ТЕСТ МЕТРОЛОГИЯ»\nДата след. поверки 02.10.2026',
    category: 'general',
  },
  {
    id: 'preset-eq-20',
    name: 'Рулетки измерительные металлические RGK R-5',
    parameter: 'Геометрические размеры',
    range: '0....5000 мм',
    accuracy: '+0,2 мм',
    verificationInfo: 'СП №С-ДЮП/03-10-2025/473231075 ООО «ПРОММАШ ТЕСТ МЕТРОЛОГИЯ»\nДата след. поверки 02.10.2026',
    category: 'geometry',
  },
  {
    id: 'preset-eq-21',
    name: 'Линейки измерительные металлические "Калиброн"',
    parameter: 'Геометрические размеры',
    range: '0…500 мм',
    accuracy: 'по ГОСТ 427-75',
    verificationInfo: 'СП №С-ДЮП/04-10-2024/376955302 ООО «ПРОММАШ ТЕСТ МЕТРОЛОГИЯ»\nДата след. поверки 03.10.2026',
    category: 'geometry',
  },
  {
    id: 'preset-eq-22',
    name: 'Линейки поверочные ЛД-500',
    parameter: 'Отклонения от прямолинейности и плоскостности',
    range: '0…500 мм',
    accuracy: '3,0 мкм',
    verificationInfo: 'СП№С-ДЮП/03-10-2025/473231084 ООО «ПРОММАШ ТЕСТ МЕТРОЛОГИЯ»\nДата след. поверки 03.10.2026',
    category: 'geometry',
  },
  {
    id: 'preset-eq-23',
    name: 'Лупы измерительные ЛИ-3-10х',
    parameter: 'Геометрические размеры',
    range: '0…15 мм',
    accuracy: '+ 0,020 мм',
    verificationInfo: 'СП № С-ДЮП/03-10-2025/473231072 ООО «ПРОММАШ ТЕСТ МЕТРОЛОГИЯ»\nДата след. поверки 02.10.2026',
    category: 'geometry',
  },
  {
    id: 'preset-eq-24',
    name: 'Секундомер механический однострелочный СОПпр-2а-3-000 зав. № 4129, инв № 02042',
    parameter: 'Измерение интервалов времени',
    range: 'Секундная шкала 0-60 с; Минутная шкала 0-30 мин.',
    accuracy: 'Класс точности 3',
    verificationInfo: 'СП № С-ВЦЛ/10-03-2026/510944237 от 10.03.2026, действует до 09.03.2027, ООО "НМОП"',
    category: 'general',
  },
  {
    id: 'preset-eq-25',
    name: 'Люксметр testo 540 Зав.№ 46452744, инв. № 02074',
    parameter: 'Освещенность',
    range: '(0…99999) Люкс; (0…9300) фут-свеча',
    accuracy: 'Погрешность ±3 Люкс или ±3% от изм. вел.',
    verificationInfo: 'СП№С-АК/15-09-2025/464958369 ФБУ «Мордовский ЦСМ»\nДата след. поверки 14.09.2026',
    category: 'general',
  },
  {
    id: 'preset-eq-26',
    name: 'Весы лабораторные электронные ВЛТЭ-510 зав. № 98124',
    parameter: 'Масса',
    range: '0,5 - 510 г',
    accuracy: 'II высокий, d = 0,01 г',
    verificationInfo: 'СП № С-МСК/05-02-2026/81923011 ФБУ «Ростест-Москва»\nДата след. поверки 04.02.2027',
    category: 'general',
  },
  {
    id: 'preset-eq-27',
    name: 'Пресс испытательный гидравлический П-125 зав. № 214',
    parameter: 'Сила сжатия',
    range: '10 - 1250 кН',
    accuracy: '±1%',
    verificationInfo: 'Аттестат № 102 от 04.05.2025\nДата след. аттестации 03.05.2026',
    category: 'pressure',
  },
  {
    id: 'preset-eq-28',
    name: 'Мультиметр цифровой APPA 109N зав. № 65421',
    parameter: 'Напряжение, сопротивление, ток',
    range: 'U: 0.1 мВ - 1000 В; R: 0.1 Ом - 50 МОм',
    accuracy: 'Базовая погрешность 0.06%',
    verificationInfo: 'СП № 491204 от 12.01.2026 ФБУ «ЦСМ»\nДата след. поверки 11.01.2027',
    category: 'electrical',
  },
];

// Backwards compatibility export
export const EQUIPMENT_PRESETS = DEFAULT_EQUIPMENT_PRESETS;

const STORAGE_KEY = 'gost_lab_equipment_presets_v2';

export function loadCustomEquipmentPresets(): EquipmentPreset[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to load equipment presets from localStorage', e);
  }
  return DEFAULT_EQUIPMENT_PRESETS;
}

export function saveCustomEquipmentPresets(presets: EquipmentPreset[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
  } catch (e) {
    console.error('Failed to save equipment presets to localStorage', e);
  }
}

export function resetEquipmentPresetsToDefault(): EquipmentPreset[] {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear equipment presets in localStorage', e);
  }
  return DEFAULT_EQUIPMENT_PRESETS;
}

