import {
  Document,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  VerticalAlign,
  BorderStyle,
  Footer,
  PageNumber,
  Packer,
  ShadingType,
} from 'docx';

const FONT_FAMILY = 'Times New Roman';
const TABLE_WIDTH_DXA = 9638; // A4 (11906) - 20mm left (1134) - 20mm right (1134)

const cellBorder = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: '334155',
};

const tableBorders = {
  top: cellBorder,
  bottom: cellBorder,
  left: cellBorder,
  right: cellBorder,
  insideHorizontal: cellBorder,
  insideVertical: cellBorder,
};

const cellMargins = {
  top: 100,
  bottom: 100,
  left: 130,
  right: 130,
};

function makeHeading(text: string): Paragraph {
  return new Paragraph({
    spacing: { before: 240, after: 100, line: 276 },
    keepNext: true,
    children: [
      new TextRun({
        text,
        bold: true,
        font: FONT_FAMILY,
        size: 26, // 13pt
        color: '0F172A',
      }),
    ],
  });
}

function makeSubHeading(text: string): Paragraph {
  return new Paragraph({
    spacing: { before: 160, after: 60, line: 264 },
    keepNext: true,
    children: [
      new TextRun({
        text,
        bold: true,
        font: FONT_FAMILY,
        size: 23, // 11.5pt
        color: '1E293B',
      }),
    ],
  });
}

function makeParagraph(text: string, options?: { boldPrefix?: string; spaceAfter?: number }): Paragraph {
  const children: TextRun[] = [];
  if (options?.boldPrefix) {
    children.push(
      new TextRun({
        text: options.boldPrefix,
        bold: true,
        font: FONT_FAMILY,
        size: 22,
        color: '0F172A',
      })
    );
  }
  children.push(
    new TextRun({
      text,
      font: FONT_FAMILY,
      size: 22,
      color: '1E293B',
    })
  );
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { before: 0, after: options?.spaceAfter ?? 80, line: 276 },
    children,
  });
}

function makeBullet(boldPrefix: string, text: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { before: 0, after: 60, line: 264 },
    indent: { left: 360, hanging: 180 },
    children: [
      new TextRun({ text: '• ', bold: true, font: FONT_FAMILY, size: 22, color: '1E293B' }),
      ...(boldPrefix
        ? [
            new TextRun({
              text: boldPrefix,
              bold: true,
              font: FONT_FAMILY,
              size: 22,
              color: '0F172A',
            }),
          ]
        : []),
      new TextRun({ text, font: FONT_FAMILY, size: 22, color: '1E293B' }),
    ],
  });
}

function makeCodeLine(text: string): Paragraph {
  return new Paragraph({
    spacing: { before: 0, after: 30, line: 240 },
    indent: { left: 300 },
    children: [
      new TextRun({
        text,
        font: 'Consolas',
        size: 19,
        color: '0F172A',
      }),
    ],
  });
}

function makeTwoColTable(rows: [string, string][], col1Width = 3200): Table {
  const col2Width = TABLE_WIDTH_DXA - col1Width;
  return new Table({
    width: { size: TABLE_WIDTH_DXA, type: WidthType.DXA },
    columnWidths: [col1Width, col2Width],
    borders: tableBorders,
    rows: rows.map(
      ([left, right], idx) =>
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: col1Width, type: WidthType.DXA },
              margins: cellMargins,
              verticalAlign: VerticalAlign.TOP,
              shading: idx === 0 ? { fill: 'E2E8F0', type: ShadingType.CLEAR } : { fill: 'F8FAFC', type: ShadingType.CLEAR },
              children: [
                new Paragraph({
                  spacing: { before: 0, after: 0, line: 252 },
                  children: [
                    new TextRun({
                      text: left,
                      bold: true,
                      font: FONT_FAMILY,
                      size: 21,
                      color: '0F172A',
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: col2Width, type: WidthType.DXA },
              margins: cellMargins,
              verticalAlign: VerticalAlign.TOP,
              shading: idx === 0 ? { fill: 'E2E8F0', type: ShadingType.CLEAR } : undefined,
              children: [
                new Paragraph({
                  spacing: { before: 0, after: 0, line: 252 },
                  children: [
                    new TextRun({
                      text: right,
                      bold: idx === 0,
                      font: FONT_FAMILY,
                      size: 21,
                      color: '0F172A',
                    }),
                  ],
                }),
              ],
            }),
          ],
        })
    ),
  });
}

export function buildProjectPassportDocument(): Document {
  return new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906,
              height: 16838,
            },
            margin: {
              top: 1134, // 20mm
              bottom: 1134, // 20mm
              left: 1134, // 20mm
              right: 1134, // 20mm
            },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: 'Паспорт проекта: Генератор протоколов испытаний (Word DOCX)   |   Страница ',
                    font: FONT_FAMILY,
                    size: 18,
                    color: '64748B',
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: FONT_FAMILY,
                    size: 18,
                    color: '64748B',
                  }),
                  new TextRun({
                    text: ' из ',
                    font: FONT_FAMILY,
                    size: 18,
                    color: '64748B',
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    font: FONT_FAMILY,
                    size: 18,
                    color: '64748B',
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          // Title Banner
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 80 },
            children: [
              new TextRun({
                text: 'ПАСПОРТ ПРОЕКТА',
                bold: true,
                font: FONT_FAMILY,
                size: 32, // 16pt
                color: '0F172A',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 220 },
            children: [
              new TextRun({
                text: 'Программный комплекс «Генератор протоколов испытаний (Word DOCX)»',
                bold: true,
                font: FONT_FAMILY,
                size: 24, // 12pt
                color: '334155',
              }),
            ],
          }),

          // 1. Общие сведения
          makeHeading('1. Общие сведения о проекте'),
          makeTwoColTable([
            ['Параметр', 'Значение'],
            ['Наименование продукта', 'Генератор протоколов испытаний (Word DOCX)'],
            ['Идентификатор приложения', 'com.niixel.radiators (productName: radiators-protocol)'],
            [
              'Назначение',
              'Автоматизация создания, расчёта показателей, редактирования, визуального предпросмотра А4 и экспорта в Microsoft Word (.docx) официальных протоколов испытаний отопительных приборов.',
            ],
            [
              'Целевое применение',
              'Испытательные лаборатории отопительных приборов (базовая конфигурация преднастроена для ИЛ «НИИ «ИКСЭл», аттестат аккредитации RA.RU.21PP37).',
            ],
            [
              'Нормативная база',
              'ГОСТ 31311-2022, ГОСТ Р 53583-2009, ГОСТ 35094-2024, ГОСТ ИСО/МЭК 17025.',
            ],
            [
              'Исполнения / режимы работы',
              '1) Веб-приложение (React SPA + Node.js/Express); 2) Автономное настольное приложение Windows (.exe на базе Tauri v2 или Electron).',
            ],
          ]),

          // 2. Цели и решаемые задачи
          makeHeading('2. Цели и решаемые задачи'),
          makeBullet(
            'Исключение рутинного ручного набора: ',
            'автоматическое формирование 8-страничного протокола А4 со стандартизированными полями, колонтитулами, нумерацией страниц и таблицами по ГОСТ.'
          ),
          makeBullet(
            'Минимизация арифметических ошибок: ',
            'встроенный калькулятор испытательных давлений (1,5×Pмакс для герметичности и 2,5×Pмакс для статической прочности), синхронизация сносок и расчёт теплового потока.'
          ),
          makeBullet(
            'Ускорение ввода первичных документов: ',
            'парсинг «Направления на испытания» / «Акта отбора» (текст, .docx, .xlsx, а также сканы/PDF через Gemini API) и быстрый подбор ID из журнала Excel.'
          ),
          makeBullet(
            'Полная автономность на рабочем месте: ',
            'расчёты, шаблоны, парсинг текстовых направлений, загрузка логотипов, генерация .docx и автосохранение выполняются локально без доступа в интернет.'
          ),

          // 3. Функциональные возможности
          makeHeading('3. Функциональные возможности'),

          makeSubHeading('3.1. Типы отопительных приборов и конструктор ГОСТ-шаблонов'),
          makeParagraph(
            'В систему встроены 5 отраслевых пресетов с преднастроенными пунктами ГОСТ, нормами толщины стенок и резьбовыми калибрами. Пользователь может корректировать состав показателей через встроенный редактор ГОСТ-шаблонов:'
          ),
          makeBullet('Алюминиевые / биметаллические секционные радиаторы ', '(ГОСТ 31311-2022 п. 5.11, калибры G 1 / G 1/2).'),
          makeBullet('Стальные трубчатые радиаторы ', '(ГОСТ 31311-2022 п. 5.13, стенки коллектора и вертикального канала, калибры G 1/2).'),
          makeBullet('Стальные панельные радиаторы ', '(ГОСТ 31311-2022 п. 5.10, стенки панели, калибры G 1/2).'),
          makeBullet('Чугунные секционные радиаторы ', '(ГОСТ 31311-2022 пп. 5.9.1, 5.9.3, смещение плоскостей, калибры G 1 1/4).'),
          makeBullet('Конвекторы отопления ', '(ГОСТ 31311-2022 пп. 5.14.1–5.14.4, 3 участка дорнования, калибры G 3/4).'),

          makeSubHeading('3.2. Редактор разделов протокола (5 рабочих вкладок)'),
          makeBullet(
            '1. Общие сведения: ',
            'выбор типа прибора, реквизиты ИЛ и органа по сертификации, номера и даты протокола/заявки/акта отбора, данные руководителя, загрузка и сброс собственных знаков (логотип НИИ, знак национальной системы аккредитации, печать).'
          ),
          makeBullet(
            '2. Испытательное оборудование: ',
            'редактируемая таблица СИ и стендов (20+ позиций по умолчанию), поиск, копирование строк и вставка приборов из встроенного каталога.'
          ),
          makeBullet(
            '3. Результаты испытаний: ',
            'управление идентификационными кодами образцов, строками показателей и сносками; быстрый калькулятор давления Рмакс и Твод с заполнением всех образцов и автосинхронизацией между герметичностью (×1,5) и статической прочностью (×2,5).'
          ),
          makeBullet(
            '4. Мнения и интерпретации: ',
            'чек-листы маркировки, паспорта и руководства (V / ---), расчёт теплового потока (ΔT = 70 / 50 / 35 °C, S, Fb, формула Qi, отклонение в %), таблица качества покрытия по ГОСТ 35094-2024 и блок фотофиксации образцов.'
          ),
          makeBullet(
            '5. Примечания и подписи: ',
            'официальные оговорки лаборатории по ГОСТ ИСО/МЭК 17025, должность и ФИО инженера-испытателя.'
          ),

          makeSubHeading('3.3. Импорт данных, предпросмотр и экспорт'),
          makeBullet(
            'Импорт направления: ',
            'локальный офлайн-парсер текста, .docx (mammoth) и .xlsx (xlsx), а также серверное распознавание сканов/PDF через /api/parse-referral (Gemini API).'
          ),
          makeBullet(
            'Журнал заявок Excel: ',
            'загрузка таблицы учёта образцов (.xlsx/.xls) и мгновенное сопоставление номера протокола, ID образцов и дат.'
          ),
          makeBullet(
            'Предпросмотр и экспорт: ',
            'режимы «Редактор», «Сплит-вид» и «Бланк А4» (8 страниц) с масштабированием, печатью/PDF, выгрузкой в Word (.docx) и резервным копированием в .json.'
          ),

          // 4. Технологический стек
          makeHeading('4. Технологический стек'),
          makeTwoColTable([
            ['Слой архитектуры', 'Используемые технологии и версии'],
            ['Интерфейс (Frontend)', 'React 19.0.1, TypeScript ~5.8.2, Tailwind CSS 4.1.14, Lucide React 0.546.0, Motion 12.23.24'],
            ['Сборщик', 'Vite 6.2.3 (относительный base: "./" для автономной настольной сборки)'],
            ['Генерация и чтение документов', 'docx 9.7.1 (Word), file-saver 2.0.5, xlsx 0.18.5 (Excel), mammoth 1.12.2 (.docx)'],
            ['Сервер (опциональный OCR)', 'Node.js, Express 4.21.2, @google/genai 2.4.0, dotenv 17.2.3, tsx / esbuild'],
            ['Настольная упаковка (.exe)', 'Tauri v2 (@tauri-apps/cli, Rust/Cargo в src-tauri/), альтернативно Electron (electron-main.cjs)'],
          ], 3400),

          // 5. Структура проекта
          makeHeading('5. Архитектура и структура ключевых файлов'),
          makeTwoColTable([
            ['Путь в проекте', 'Назначение модуля'],
            ['src/App.tsx', 'Корневой компонент, вкладки редактора, миграция данных, автосохранение в localStorage'],
            ['src/types.ts', 'TypeScript-модель протокола, оборудования, результатов, реестра Excel и шаблонов'],
            ['src/data/radiatorPresets.ts', '5 отраслевых пресетов приборов, конструкторы таблиц ГОСТ и автоопределение типа'],
            ['src/data/equipmentPresets.ts', 'Встроенный справочник средств измерений и испытательных стендов'],
            ['src/utils/docxGenerator.ts', 'Движок формирования 8-страничного документа Word (.docx) с динамическими логотипами'],
            ['src/utils/localReferralParser.ts', 'Офлайн-парсер направлений и актов отбора без обращения к сети'],
            ['src/utils/excelRegistryParser.ts', 'Чтение книг Excel и поиск соответствий по заявкам и образцам'],
            ['src/components/Editor/*', 'Модули редактирования: GeneralInfo, Equipment, Results, Interpretations, Notes, ExcelMatch'],
            ['src/components/Preview/DocumentPreview.tsx', 'Точный 8-страничный визуальный макет А4 для предпросмотра и печати'],
            ['server.ts', 'Сервер Express (порт 3000) с маршрутом /api/parse-referral для распознавания сканов'],
            ['src-tauri/', 'Нативная конфигурация Tauri v2 (tauri.conf.json, Cargo.toml, icons, src/) для сборки .exe'],
          ], 3700),

          // 6. Хранение данных
          makeHeading('6. Хранение данных и безопасность'),
          makeBullet(
            'Локальное сохранение (localStorage): ',
            'текущий протокол, загруженные логотип НИИ и знак аккредитации (lab_test_protocol_data_v4), пользовательские ГОСТ-пресеты (PROTOCOLS_CUSTOM_PRESETS_V1) и журнал Excel (lab_excel_radiator_registry_v1) автоматически сохраняются между сеансами.'
          ),
          makeBullet(
            'Резервное копирование: ',
            'полный экспорт и перенос состояния протокола (включая знаки и фото) выполняется через .json-файл в окне «Шаблоны».'
          ),
          makeBullet(
            'Переменные окружения: ',
            'GEMINI_API_KEY используется исключительно на серверной стороне в server.ts для OCR-распознавания сканов; при отсутствии ключа приложение работает полностью локально.'
          ),

          // 7. Команды запуска и сборки
          makeHeading('7. Команды запуска и сборки'),
          makeSubHeading('Веб-режим (разработка и сервер):'),
          makeCodeLine('npm install'),
          makeCodeLine('npm run dev      # Запуск разработки на http://localhost:3000'),
          makeCodeLine('npm run lint     # Проверка типов TypeScript (tsc --noEmit)'),
          makeCodeLine('npm run build    # Сборка dist/ и dist/server.cjs'),
          makeSubHeading('Сборка автономного Windows .exe (Tauri v2):'),
          makeCodeLine('npm install'),
          makeCodeLine('npm install-scripts approve esbuild'),
          makeCodeLine('npm run build:exe'),
          makeParagraph(
            'Готовый исполняемый файл создаётся в папке src-tauri/target/release/, а установочный пакет — в src-tauri/target/release/bundle/.',
            { spaceAfter: 40 }
          ),
        ],
      },
    ],
  });
}

export async function downloadProjectPassportDocx(): Promise<void> {
  const doc = buildProjectPassportDocument();
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Паспорт_проекта_Генератор_протоколов.docx';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
