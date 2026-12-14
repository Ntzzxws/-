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
const TABLE_WIDTH_DXA = 9638;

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
        size: 26,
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
        size: 23,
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

function makeNoteBox(title: string, text: string): Table {
  return new Table({
    width: { size: TABLE_WIDTH_DXA, type: WidthType.DXA },
    columnWidths: [TABLE_WIDTH_DXA],
    borders: {
      top: { style: BorderStyle.SINGLE, size: 6, color: '4F46E5' },
      bottom: { style: BorderStyle.SINGLE, size: 6, color: '4F46E5' },
      left: { style: BorderStyle.SINGLE, size: 18, color: '4F46E5' },
      right: { style: BorderStyle.SINGLE, size: 6, color: '4F46E5' },
    },
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: TABLE_WIDTH_DXA, type: WidthType.DXA },
            margins: { top: 110, bottom: 110, left: 160, right: 160 },
            shading: { fill: 'EEF2FF', type: ShadingType.CLEAR },
            children: [
              new Paragraph({
                spacing: { before: 0, after: 40, line: 252 },
                children: [
                  new TextRun({
                    text: title,
                    bold: true,
                    font: FONT_FAMILY,
                    size: 22,
                    color: '312E81',
                  }),
                ],
              }),
              new Paragraph({
                spacing: { before: 0, after: 0, line: 252 },
                children: [
                  new TextRun({
                    text,
                    font: FONT_FAMILY,
                    size: 21,
                    color: '1E293B',
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function makeTwoColTable(rows: [string, string][], col1Width = 3100): Table {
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

export function buildUserGuideDocument(): Document {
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
              top: 1134,
              bottom: 1134,
              left: 1134,
              right: 1134,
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
                    text: 'Руководство пользователя: Генератор протоколов испытаний   |   Страница ',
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
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 80 },
            children: [
              new TextRun({
                text: 'РУКОВОДСТВО ПОЛЬЗОВАТЕЛЯ',
                bold: true,
                font: FONT_FAMILY,
                size: 32,
                color: '0F172A',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 200 },
            children: [
              new TextRun({
                text: 'Работа с программой «Генератор протоколов испытаний (Word DOCX)»',
                bold: true,
                font: FONT_FAMILY,
                size: 24,
                color: '334155',
              }),
            ],
          }),

          makeParagraph(
            'Программа предназначена для быстрого оформления, расчёта показателей и выгрузки в формат Microsoft Word (.docx) официальных протоколов испытаний отопительных приборов в соответствии с ГОСТ 31311-2022, ГОСТ Р 53583-2009, ГОСТ 35094-2024 и ГОСТ ИСО/МЭК 17025.'
          ),

          makeNoteBox(
            'Автоматическое сохранение данных',
            'Все введённые реквизиты, таблицы, расчёты и загруженные знаки (логотип НИИ, знак аккредитации) автоматически сохраняются на вашем компьютере. При закрытии и повторном открытии программы данные и знаки заново загружать не нужно.'
          ),

          makeHeading('1. Назначение кнопок верхней панели'),
          makeTwoColTable([
            ['Кнопка / элемент', 'Назначение'],
            ['Редактор / Сплит-вид / Бланк А4', 'Переключение режима экрана: только поля ввода, одновременный просмотр с бланком (по умолчанию) или только лист А4.'],
            ['Журнал Excel (ID)', 'Загрузка файла Excel с журналом регистрации заявок для быстрого подбора номеров протоколов, дат и ID образцов.'],
            ['Импорт направления', 'Автоматическое заполнение протокола из текста, Word (.docx), Excel (.xlsx) или скана/PDF Направления на испытания.'],
            ['Шаблоны ГОСТ', 'Конструктор для настройки перечня показателей, пунктов ГОСТ и формулировок для каждого типа прибора.'],
            ['Шаблоны', 'Выбор отраслевого шаблона радиатора, сохранение/загрузка резервной копии (.json), скачивание Паспорта и Инструкции.'],
            ['Печать / PDF', 'Вывод готового 8-страничного бланка на печать или сохранение в PDF средствами системы.'],
            ['Скачать в Word (.docx)', 'Основная кнопка экспорта — формирует готовый многостраничный файл Word с логотипами, таблицами и подписями.'],
          ]),

          makeHeading('2. Пошаговая инструкция по созданию протокола'),

          makeSubHeading('Шаг 1. Выбор типа прибора или импорт направления (вкладка «Общие сведения»)'),
          makeBullet(
            'Быстрый старт по Направлению: ',
            'нажмите «Загрузить направление» (или «Импорт направления» сверху). Вставьте текст документа либо выберите файл (.docx, .xlsx, скан/PDF). Программа сама определит тип отопительного прибора, изготовителя, орган по сертификации и количество образцов.'
          ),
          makeBullet(
            'Ручной выбор типа прибора: ',
            'в тёмном верхнем блоке «Тип отопительного прибора» выберите нужную категорию: Алюминий / Биметалл, Трубчатые, Панельные, Чугунные или Конвекторы. При этом таблица испытаний, нормы толщины стенок и резьбовые калибры подставятся автоматически.'
          ),
          makeBullet(
            'Подстановка ID из журнала Excel: ',
            'если загружен журнал через «Журнал Excel (ID)», выберите нужную строку в виджете сопоставления во вкладке «Общие сведения» — номер протокола, даты и ID образцов заполнятся автоматически.'
          ),

          makeSubHeading('Шаг 2. Номер протокола, реквизиты и загрузка своих знаков'),
          makeBullet('Номер и дата: ', 'укажите номер протокола (например, 215/26) и дату утверждения.'),
          makeBullet(
            'Загрузка знака НИИ и знака аккредитации: ',
            'в разделе «Реквизиты испытательной лаборатории и аккредитация» нажмите «Загрузить свой знак НИИ» или «Загрузить знак аккредитации» и выберите изображение (PNG, JPG, WebP). Знаки сразу появятся в предпросмотре и попадут в итоговый Word-документ. Кнопка «Сбросить» возвращает стандартные знаки лаборатории.'
          ),
          makeBullet(
            'Руководитель и печать: ',
            'проверьте должность и ФИО утверждающего руководителя, при необходимости включите отображение печати/штампа.'
          ),

          makeSubHeading('Шаг 3. Средства измерений (вкладка «Средства измерений», Раздел 9)'),
          makeParagraph(
            'Таблица уже предзаполнена комплектом из 20+ приборов и испытательных стендов. Вы можете изменять характеристики, дублировать строки, менять их порядок или добавлять новые средства измерений из встроенного «Каталога оборудования».'
          ),

          makeSubHeading('Шаг 4. Результаты испытаний и калькулятор давлений (вкладка «Результаты испытаний», Раздел 10)'),
          makeBullet(
            'Идентификаторы образцов: ',
            'проверьте список столбцов образцов (например, 0607261-19, 0607261-21, 0607261-24). При необходимости добавьте, переименуйте или удалите столбцы.'
          ),
          makeBullet(
            'Быстрое заполнение давлений (Рмакс): ',
            'в верхней панели калькулятора введите рабочее давление Рмакс (МПа) и температуру воды Твод (°С) один раз и нажмите кнопку применения. Программа автоматически заполнит все столбцы образцов в строках «Герметичность» (Рисп = 1,5 × Рмакс) и «Статическая прочность» (Рисп = 2,5 × Рмакс).'
          ),
          makeBullet(
            'Автосинхронизация при ручном вводе: ',
            'если изменить число после «Рмакс=» вручную в одной из ячеек герметичности или статической прочности, программа автоматически пересчитает все три столбца и обновит парную строку.'
          ),
          makeBullet(
            'Остальные показатели и сноски: ',
            'заполните значения толщины стенки, теплового потока, класса покрытия и проверьте примечания-сноски 1)–5) под таблицей.'
          ),

          makeSubHeading('Шаг 5. Маркировка и мнения (вкладка «Маркировка и мнения», Раздел 11)'),
          makeBullet(
            'Чек-листы (Таблицы 1–2): ',
            'для каждого образца выберите отметку наличия (V) или отсутствия (---) элементов маркировки, сведений в паспорте и руководстве по эксплуатации.'
          ),
          makeBullet(
            'Расчёт теплового потока (Таблица 3): ',
            'введите коэффициент степени n, измеренные потоки при ΔT = 70 / 50 / 35 °C, номинальный поток Q0 и паспортное значение для автоматического определения отклонения в %.'
          ),
          makeBullet(
            'Качество покрытия и фотофиксация: ',
            'укажите параметры лакокрасочного покрытия по ГОСТ 35094-2024 и при необходимости загрузите фотографии образцов.'
          ),

          makeSubHeading('Шаг 6. Примечания, проверка бланка и выгрузка в Word (Раздел 12)'),
          makeBullet(
            'Примечания и подписи: ',
            'во вкладке «Примечания и подписи» проверьте обязательные оговорки по ГОСТ ИСО/МЭК 17025, должность и ФИО инженера-испытателя.'
          ),
          makeBullet(
            'Контроль перед выгрузкой: ',
            'пролистайте 8 страниц А4 в правом окне предпросмотра (кнопками «-» / «+» можно менять масштаб).'
          ),
          makeBullet(
            'Получение готового файла: ',
            'нажмите «Скачать в Word (.docx)» — готовый протокол сохранится на компьютер для печати или подписания.'
          ),

          makeHeading('3. Резервное копирование и частые вопросы'),
          makeBullet(
            'Как перенести протокол или сохранить его копию? ',
            'Нажмите «Шаблоны» → «Сохранить проект в JSON-файл». В файл сохранятся все таблицы, фото и загруженные знаки. На другом компьютере откройте «Шаблоны» → «Загрузить из JSON-файла».'
          ),
          makeBullet(
            'Как настроить свои пункты ГОСТ для типа радиатора? ',
            'Нажмите «Шаблоны ГОСТ» в верхней панели (или во вкладке «Общие сведения») — изменения сохранятся для последующих протоколов этого типа.'
          ),
          makeBullet(
            'Как вернуться к исходному образцу? ',
            'Откройте «Шаблоны» и нажмите «Сбросить к образцу НИИ ИКСЭл».'
          ),
        ],
      },
    ],
  });
}

export async function downloadUserGuideDocx(): Promise<void> {
  const doc = buildUserGuideDocument();
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Инструкция_пользователя_Генератор_протоколов.docx';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
