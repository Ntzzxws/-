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
  Header,
  Footer,
  PageNumber,
  PageBreak,
  Packer,
  TabStopType,
  TabStopPosition,
  ImageRun,
} from 'docx';
import { saveAs } from 'file-saver';
import { TestProtocol, EquipmentItem } from '../types';
import { NIIXL_LOGO_PNG_BASE64, ACCREDITATION_MARK_PNG_BASE64 } from '../data/imagesBase64';
import { parseFootnoteTokens, normalizeSuperscriptText } from './footnoteFormatter';

const FONT_FAMILY = 'Times New Roman';

function base64ToUint8Array(base64: string): Uint8Array {
  // Strip data URL prefix if present
  const cleanBase64 = base64.replace(/^data:image\/[a-zA-Z0-9+]+;base64,/, '').trim();
  const binaryString = atob(cleanBase64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Total printable width on A4 with Left margin 20mm (1134 dxa) and Right margin 12mm (680 dxa)
// A4 width = 210mm = 11906 dxa -> 11906 - 1134 - 680 = 10092 dxa
const PAGE_TABLE_WIDTH_DXA = 10092;

const cellBorder = {
  style: BorderStyle.SINGLE,
  size: 4, // 0.5 pt solid black line
  color: '000000',
};

const tableBorders = {
  top: cellBorder,
  bottom: cellBorder,
  left: cellBorder,
  right: cellBorder,
  insideHorizontal: cellBorder,
  insideVertical: cellBorder,
};

// Generous, professional cell margins (in dxa) for balanced vertical height and horizontal breathing room
const standardCellMargins = {
  top: 130, // ~6.5 pt
  bottom: 130,
  left: 140, // ~7 pt
  right: 140,
};

const spaciousCellMargins = {
  top: 150, // ~7.5 pt
  bottom: 150,
  left: 150,
  right: 150,
};

const compactCellMargins = {
  top: 90, // ~4.5 pt (used for 15-row results table)
  bottom: 90,
  left: 110,
  right: 110,
};

// Helper to split text into normal TextRuns and superscript TextRuns for footnotes
function splitFootnoteRuns(
  text: string,
  options?: {
    bold?: boolean;
    italic?: boolean;
    size?: number;
    color?: string;
  }
): TextRun[] {
  const bold = options?.bold ?? false;
  const italics = options?.italic ?? false;
  const size = options?.size ?? 20;
  const color = options?.color ?? '000000';

  const tokens = parseFootnoteTokens(text);
  const runs: TextRun[] = [];

  for (const token of tokens) {
    if (token.isFootnote) {
      runs.push(
        new TextRun({
          text: normalizeSuperscriptText(token.text),
          bold,
          italics,
          font: FONT_FAMILY,
          size,
          color,
          superScript: true,
        })
      );
    } else {
      runs.push(
        new TextRun({
          text: token.text,
          bold,
          italics,
          font: FONT_FAMILY,
          size,
          color,
        })
      );
    }
  }

  return runs;
}

// Reusable Paragraph creator for table cell to enforce clean compact line spacing
function createCellParagraph(
  text: string,
  options?: {
    bold?: boolean;
    italic?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    size?: number;
    lineSpacing?: number;
  }
): Paragraph {
  const align = options?.align ?? AlignmentType.LEFT;
  const lineSpacing = options?.lineSpacing ?? 260; // 1.08x line height

  return new Paragraph({
    alignment: align,
    spacing: { before: 0, after: 0, line: lineSpacing },
    children: splitFootnoteRuns(text, options),
  });
}

function createMultilineCellParagraphs(
  text: string,
  options?: {
    bold?: boolean;
    italic?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    size?: number;
    lineSpacing?: number;
  }
): Paragraph[] {
  const lines = (text || '').split('\n');
  return lines.map((line) => createCellParagraph(line, options));
}

export async function generateWordDocument(protocol: TestProtocol): Promise<Blob> {
  const docElements: (Paragraph | Table)[] = [];

  const logoBytes = protocol.labHeader.logoBase64
    ? base64ToUint8Array(protocol.labHeader.logoBase64)
    : base64ToUint8Array(NIIXL_LOGO_PNG_BASE64);

  const accreditationBytes = protocol.labHeader.accreditationMarkBase64
    ? base64ToUint8Array(protocol.labHeader.accreditationMarkBase64)
    : base64ToUint8Array(ACCREDITATION_MARK_PNG_BASE64);

  // =========================================================================
  // PAGE 1: Laboratory Header, Approval Block, Protocol Title, Table 1-8
  // =========================================================================
  const t1Col1Width = 600;  // 6% (№)
  const t1Col2Width = 4492; // ~44.5%
  const t1Col3Width = 5000; // ~49.5%

  docElements.push(
    // 0. Top Page 1 Header: Left-aligned Logo & Accreditation Mark
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { before: 0, after: 60 },
      children: [
        new ImageRun({
          data: logoBytes,
          transformation: {
            width: 140,
            height: 25,
          },
          type: 'png',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { before: 0, after: 120 },
      children: [
        new ImageRun({
          data: accreditationBytes,
          transformation: {
            width: 140,
            height: 66,
          },
          type: 'png',
        }),
      ],
    }),

    // 1. Organization Header (Centered across full width)
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 20, line: 240 },
      children: [
        new TextRun({
          text: 'Общество с ограниченной ответственностью\n«Научно-исследовательский институт «ИКСЭл»\n(ООО «НИИ «ИКСЭл»)',
          bold: true,
          font: FONT_FAMILY,
          size: 21, // 10.5 pt
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 15, line: 240 },
      children: [
        new TextRun({
          text: `Адрес: ${protocol.labHeader.legalAddress}`,
          font: FONT_FAMILY,
          size: 19, // 9.5 pt
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 20, after: 15, line: 240 },
      children: [
        new TextRun({
          text: 'Испытательная лаборатория',
          bold: true,
          font: FONT_FAMILY,
          size: 21, // 10.5 pt
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 15, line: 240 },
      children: [
        new TextRun({
          text: `Адрес: ${protocol.labHeader.labActivityAddress}`,
          font: FONT_FAMILY,
          size: 19, // 9.5 pt
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 20, line: 240 },
      children: [
        new TextRun({
          text: protocol.labHeader.contacts,
          font: FONT_FAMILY,
          size: 19, // 9.5 pt
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 120, line: 240 },
      children: [
        new TextRun({
          text: `Уникальный номер записи в реестре аккредитованных лиц: ${protocol.labHeader.accreditationNumber}`,
          bold: true,
          font: FONT_FAMILY,
          size: 20, // 10 pt
        }),
      ],
    }),

    // 2. Approval Block: 2-Column Table (Left: М.П., Right: УТВЕРЖДАЮ)
    new Table({
      width: { size: PAGE_TABLE_WIDTH_DXA, type: WidthType.DXA },
      borders: {
        top: { style: BorderStyle.NONE, size: 0, color: 'auto' },
        bottom: { style: BorderStyle.NONE, size: 0, color: 'auto' },
        left: { style: BorderStyle.NONE, size: 0, color: 'auto' },
        right: { style: BorderStyle.NONE, size: 0, color: 'auto' },
        insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'auto' },
        insideVertical: { style: BorderStyle.NONE, size: 0, color: 'auto' },
      },
      rows: [
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: 5200, type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              margins: { top: 40, bottom: 40, left: 0, right: 0 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 0, after: 0, line: 240 },
                  children: [
                    new TextRun({
                      text: 'М.П.',
                      bold: true,
                      font: FONT_FAMILY,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 4892, type: WidthType.DXA },
              verticalAlign: VerticalAlign.TOP,
              margins: { top: 40, bottom: 40, left: 100, right: 0 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.LEFT,
                  spacing: { before: 0, after: 15, line: 240 },
                  children: [
                    new TextRun({
                      text: 'УТВЕРЖДАЮ',
                      bold: true,
                      font: FONT_FAMILY,
                      size: 20,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.LEFT,
                  spacing: { before: 0, after: 15, line: 240 },
                  children: [
                    new TextRun({
                      text: protocol.labHeader.approverPosition,
                      bold: true,
                      font: FONT_FAMILY,
                      size: 20,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.LEFT,
                  spacing: { before: 0, after: 15, line: 240 },
                  children: [
                    new TextRun({
                      text: protocol.labHeader.approverOrg,
                      bold: true,
                      font: FONT_FAMILY,
                      size: 20,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.LEFT,
                  spacing: { before: 15, after: 0, line: 240 },
                  children: [
                    new TextRun({
                      text: `____________ /${protocol.labHeader.approverName}/`,
                      bold: true,
                      font: FONT_FAMILY,
                      size: 20,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    }),

    // 3. Protocol Title
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 90, after: 120, line: 260 },
      children: [
        new TextRun({
          text: `Протокол испытаний № ${protocol.protocolNumber} от ${protocol.protocolDate}`,
          bold: true,
          font: FONT_FAMILY,
          size: 24, // 12 pt
        }),
      ],
    }),

    // 4. General Info Table (1-8) - Full DXA width & comfortable row padding
    new Table({
      width: { size: PAGE_TABLE_WIDTH_DXA, type: WidthType.DXA },
      borders: tableBorders,
      rows: [
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: t1Col1Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: [createCellParagraph('1', { bold: true, align: AlignmentType.CENTER, size: 20 })],
            }),
            new TableCell({
              width: { size: t1Col2Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: [createCellParagraph('Место осуществление лабораторной деятельности', { bold: true, size: 20 })],
            }),
            new TableCell({
              width: { size: t1Col3Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: createMultilineCellParagraphs(protocol.generalInfo.labActivityPlace, { size: 20 }),
            }),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: t1Col1Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: [createCellParagraph('2', { bold: true, align: AlignmentType.CENTER, size: 20 })],
            }),
            new TableCell({
              width: { size: t1Col2Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: [createCellParagraph('Наименование образца испытаний ( количество в шт)', { bold: true, size: 20 })],
            }),
            new TableCell({
              width: { size: t1Col3Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: createMultilineCellParagraphs(protocol.generalInfo.sampleName, { size: 20 }),
            }),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: t1Col1Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: [createCellParagraph('3', { bold: true, align: AlignmentType.CENTER, size: 20 })],
            }),
            new TableCell({
              width: { size: t1Col2Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: [createCellParagraph('Основание для проведения испытаний', { bold: true, size: 20 })],
            }),
            new TableCell({
              width: { size: t1Col3Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: createMultilineCellParagraphs(protocol.generalInfo.reason, { size: 20 }),
            }),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: t1Col1Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: [createCellParagraph('4', { bold: true, align: AlignmentType.CENTER, size: 20 })],
            }),
            new TableCell({
              width: { size: t1Col2Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: [createCellParagraph('Предприятие-изготовитель, страна', { bold: true, size: 20 })],
            }),
            new TableCell({
              width: { size: t1Col3Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: createMultilineCellParagraphs(protocol.generalInfo.manufacturer, { size: 20 }),
            }),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: t1Col1Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: [createCellParagraph('5', { bold: true, align: AlignmentType.CENTER, size: 20 })],
            }),
            new TableCell({
              width: { size: t1Col2Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: [
                createCellParagraph('Наименование и контактные данные Заказчика\nЮридический адрес, так и Фактический адрес места осуществления деятельности Заказчика', { bold: true, size: 20 }),
              ],
            }),
            new TableCell({
              width: { size: t1Col3Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: createMultilineCellParagraphs(protocol.generalInfo.customerInfo, { size: 20 }),
            }),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: t1Col1Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: [createCellParagraph('6', { bold: true, align: AlignmentType.CENTER, size: 20 })],
            }),
            new TableCell({
              width: { size: t1Col2Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: [createCellParagraph('№, дата акта отбора образцов*', { bold: true, size: 20 })],
            }),
            new TableCell({
              width: { size: t1Col3Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: createMultilineCellParagraphs(protocol.generalInfo.samplingAct, { size: 20 }),
            }),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: t1Col1Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: [createCellParagraph('7', { bold: true, align: AlignmentType.CENTER, size: 20 })],
            }),
            new TableCell({
              width: { size: t1Col2Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: [createCellParagraph('Дата получения образца', { bold: true, size: 20 })],
            }),
            new TableCell({
              width: { size: t1Col3Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: createMultilineCellParagraphs(protocol.generalInfo.sampleReceiptDate, { size: 20 }),
            }),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: t1Col1Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: [createCellParagraph('8', { bold: true, align: AlignmentType.CENTER, size: 20 })],
            }),
            new TableCell({
              width: { size: t1Col2Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: [createCellParagraph('Сроки проведения испытаний', { bold: true, size: 20 })],
            }),
            new TableCell({
              width: { size: t1Col3Width, type: WidthType.DXA },
              margins: standardCellMargins,
              verticalAlign: VerticalAlign.CENTER,
              children: createMultilineCellParagraphs(protocol.generalInfo.testingPeriod, { size: 20 }),
            }),
          ],
        }),
      ],
    })
  );

  // =========================================================================
  // PAGE 2 & 3: Section 9 - Equipment Table (DXA widths, comfortable padding)
  // =========================================================================
  const eqColWidths = {
    num: 500,        // 5%
    name: 2600,      // 26%
    param: 1600,     // 16%
    range: 1500,     // 15%
    accuracy: 1792,  // 17.7%
    verification: 2100, // 20.8%
  };

  const eqHeaderRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: [
      new TableCell({
        width: { size: eqColWidths.num, type: WidthType.DXA },
        margins: standardCellMargins,
        verticalAlign: VerticalAlign.CENTER,
        children: [createCellParagraph('№', { bold: true, align: AlignmentType.CENTER, size: 19 })],
      }),
      new TableCell({
        width: { size: eqColWidths.name, type: WidthType.DXA },
        margins: standardCellMargins,
        verticalAlign: VerticalAlign.CENTER,
        children: [createCellParagraph('Оборудование', { bold: true, align: AlignmentType.CENTER, size: 19 })],
      }),
      new TableCell({
        width: { size: eqColWidths.param, type: WidthType.DXA },
        margins: standardCellMargins,
        verticalAlign: VerticalAlign.CENTER,
        children: [createCellParagraph('Измеряемая величина', { bold: true, align: AlignmentType.CENTER, size: 19 })],
      }),
      new TableCell({
        width: { size: eqColWidths.range, type: WidthType.DXA },
        margins: standardCellMargins,
        verticalAlign: VerticalAlign.CENTER,
        children: [createCellParagraph('Диапазон измеряемых величин', { bold: true, align: AlignmentType.CENTER, size: 19 })],
      }),
      new TableCell({
        width: { size: eqColWidths.accuracy, type: WidthType.DXA },
        margins: standardCellMargins,
        verticalAlign: VerticalAlign.CENTER,
        children: [
          createCellParagraph('Класс точности (разряд), погрешность и (или) неопределенность (класс, разряд)', {
            bold: true,
            align: AlignmentType.CENTER,
            size: 18,
          }),
        ],
      }),
      new TableCell({
        width: { size: eqColWidths.verification, type: WidthType.DXA },
        margins: standardCellMargins,
        verticalAlign: VerticalAlign.CENTER,
        children: [createCellParagraph('Данные о поверке/калибровке', { bold: true, align: AlignmentType.CENTER, size: 19 })],
      }),
    ],
  });

  // Balance split 10 items on page 2, remaining on page 3
  const equipment1to10 = protocol.equipment.slice(0, 10);
  const equipment11toEnd = protocol.equipment.slice(10);

  function makeEqRow(eq: EquipmentItem, idx: number) {
    return new TableRow({
      cantSplit: true,
      children: [
        new TableCell({
          width: { size: eqColWidths.num, type: WidthType.DXA },
          margins: standardCellMargins,
          verticalAlign: VerticalAlign.CENTER,
          children: [createCellParagraph(String(eq.num || idx + 1), { align: AlignmentType.CENTER, size: 19 })],
        }),
        new TableCell({
          width: { size: eqColWidths.name, type: WidthType.DXA },
          margins: standardCellMargins,
          verticalAlign: VerticalAlign.CENTER,
          children: createMultilineCellParagraphs(eq.name, { size: 19 }),
        }),
        new TableCell({
          width: { size: eqColWidths.param, type: WidthType.DXA },
          margins: standardCellMargins,
          verticalAlign: VerticalAlign.CENTER,
          children: createMultilineCellParagraphs(eq.parameter, { size: 19 }),
        }),
        new TableCell({
          width: { size: eqColWidths.range, type: WidthType.DXA },
          margins: standardCellMargins,
          verticalAlign: VerticalAlign.CENTER,
          children: createMultilineCellParagraphs(eq.range, { size: 19 }),
        }),
        new TableCell({
          width: { size: eqColWidths.accuracy, type: WidthType.DXA },
          margins: standardCellMargins,
          verticalAlign: VerticalAlign.CENTER,
          children: createMultilineCellParagraphs(eq.accuracy, { size: 18 }),
        }),
        new TableCell({
          width: { size: eqColWidths.verification, type: WidthType.DXA },
          margins: standardCellMargins,
          verticalAlign: VerticalAlign.CENTER,
          children: createMultilineCellParagraphs(eq.verificationInfo, { size: 18 }),
        }),
      ],
    });
  }

  docElements.push(
    new Paragraph({
      children: [new PageBreak()],
    }),
    new Paragraph({
      spacing: { before: 40, after: 90, line: 260 },
      children: [
        new TextRun({
          text: '9. Средства измерений',
          bold: true,
          font: FONT_FAMILY,
          size: 22,
        }),
      ],
    }),
    new Table({
      width: { size: PAGE_TABLE_WIDTH_DXA, type: WidthType.DXA },
      borders: tableBorders,
      rows: [eqHeaderRow, ...equipment1to10.map((eq, idx) => makeEqRow(eq, idx))],
    })
  );

  // PAGE 3: Section 9 Continued
  if (equipment11toEnd.length > 0) {
    docElements.push(
      new Paragraph({
        children: [new PageBreak()],
      }),
      new Table({
        width: { size: PAGE_TABLE_WIDTH_DXA, type: WidthType.DXA },
        borders: tableBorders,
        rows: [eqHeaderRow, ...equipment11toEnd.map((eq, idx) => makeEqRow(eq, idx + 10))],
      })
    );
  }

  // =========================================================================
  // PAGE 4: Section 10 - Test Results + Legend & Footnotes
  // =========================================================================
  const samples = protocol.testResults.samples || ['0607261-19', '0607261-21', '0607261-24'];
  const sampleCount = Math.max(1, samples.length);
  const totalSampleWidth = 3300;
  const sampleColWidth = Math.floor(totalSampleWidth / sampleCount);

  const t10Col1Width = 500;  // 5% (№)
  const t10Col2Width = 3292; // 32.6% (Наименование)
  const t10Col3Width = 800;  // 7.9% (Ед. изм.)
  const t10Col5Width = 2200; // 21.8% (НД)

  const testHeaderRow1 = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: [
      new TableCell({
        width: { size: t10Col1Width, type: WidthType.DXA },
        rowSpan: 2,
        margins: compactCellMargins,
        verticalAlign: VerticalAlign.CENTER,
        children: [createCellParagraph('№', { bold: true, align: AlignmentType.CENTER, size: 19 })],
      }),
      new TableCell({
        width: { size: t10Col2Width, type: WidthType.DXA },
        rowSpan: 2,
        margins: compactCellMargins,
        verticalAlign: VerticalAlign.CENTER,
        children: [createCellParagraph('Наименование показателей', { bold: true, align: AlignmentType.CENTER, size: 19 })],
      }),
      new TableCell({
        width: { size: t10Col3Width, type: WidthType.DXA },
        rowSpan: 2,
        margins: compactCellMargins,
        verticalAlign: VerticalAlign.CENTER,
        children: [createCellParagraph('Единицы измерений', { bold: true, align: AlignmentType.CENTER, size: 18 })],
      }),
      new TableCell({
        width: { size: totalSampleWidth, type: WidthType.DXA },
        columnSpan: samples.length,
        margins: compactCellMargins,
        verticalAlign: VerticalAlign.CENTER,
        children: [createCellParagraph('Результаты испытаний для образцов: 1)', { bold: true, align: AlignmentType.CENTER, size: 19 })],
      }),
      new TableCell({
        width: { size: t10Col5Width, type: WidthType.DXA },
        rowSpan: 2,
        margins: compactCellMargins,
        verticalAlign: VerticalAlign.CENTER,
        children: [
          createCellParagraph('Нормативные документы на методы испытаний и требования', {
            bold: true,
            align: AlignmentType.CENTER,
            size: 18,
          }),
        ],
      }),
    ],
  });

  const testHeaderRow2 = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: samples.map(
      (s) =>
        new TableCell({
          width: { size: sampleColWidth, type: WidthType.DXA },
          margins: compactCellMargins,
          verticalAlign: VerticalAlign.CENTER,
          children: [createCellParagraph(s, { bold: true, align: AlignmentType.CENTER, size: 18 })],
        })
    ),
  });

  docElements.push(
    new Paragraph({
      children: [new PageBreak()],
    }),
    new Paragraph({
      spacing: { before: 40, after: 60, line: 260 },
      children: [
        new TextRun({
          text: '10. Результаты испытаний',
          bold: true,
          font: FONT_FAMILY,
          size: 22,
        }),
      ],
    }),
    ...(protocol.testResults.legend
      ? [
          new Paragraph({
            spacing: { before: 0, after: 90, line: 220 },
            children: [
              new TextRun({
                text: protocol.testResults.legend,
                font: FONT_FAMILY,
                size: 18, // 9 pt
              }),
            ],
          }),
        ]
      : []),
    new Table({
      width: { size: PAGE_TABLE_WIDTH_DXA, type: WidthType.DXA },
      borders: tableBorders,
      rows: [
        testHeaderRow1,
        testHeaderRow2,
        ...protocol.testResults.rows.map(
          (row, idx) =>
            new TableRow({
              cantSplit: true,
              children: [
                new TableCell({
                  width: { size: t10Col1Width, type: WidthType.DXA },
                  margins: compactCellMargins,
                  verticalAlign: VerticalAlign.CENTER,
                  children: [createCellParagraph(String(row.num || idx + 1), { bold: true, align: AlignmentType.CENTER, size: 19 })],
                }),
                new TableCell({
                  width: { size: t10Col2Width, type: WidthType.DXA },
                  margins: compactCellMargins,
                  verticalAlign: VerticalAlign.CENTER,
                  children: createMultilineCellParagraphs(row.parameter, { size: 19 }),
                }),
                new TableCell({
                  width: { size: t10Col3Width, type: WidthType.DXA },
                  margins: compactCellMargins,
                  verticalAlign: VerticalAlign.CENTER,
                  children: [createCellParagraph(row.unit, { align: AlignmentType.CENTER, size: 19 })],
                }),
                ...samples.map((s) =>
                  new TableCell({
                    width: { size: sampleColWidth, type: WidthType.DXA },
                    margins: compactCellMargins,
                    verticalAlign: VerticalAlign.CENTER,
                    children: createMultilineCellParagraphs(row.results[s] || '-', { align: AlignmentType.CENTER, size: 19 }),
                  })
                ),
                new TableCell({
                  width: { size: t10Col5Width, type: WidthType.DXA },
                  margins: compactCellMargins,
                  verticalAlign: VerticalAlign.CENTER,
                  children: createMultilineCellParagraphs(row.standard, { size: 18 }),
                }),
              ],
            })
        ),
      ],
    }),
    ...(protocol.testResults.footnotes && protocol.testResults.footnotes.length > 0
      ? protocol.testResults.footnotes.map(
          (fn) =>
            new Paragraph({
              spacing: { before: 30, after: 10, line: 220 },
              children: splitFootnoteRuns(fn, { size: 18 }),
            })
        )
      : [])
  );

  // =========================================================================
  // PAGE 5: Section 11 - Opinions & Interpretations + Section 11.2.1 Passport Table 1
  // =========================================================================
  const t11Col1Width = 600;
  const t11Col2Width = 6192;

  docElements.push(
    new Paragraph({
      children: [new PageBreak()],
    }),
    new Paragraph({
      spacing: { before: 40, after: 80, line: 260 },
      children: [
        new TextRun({
          text: '11. Мнения и интерпретации:',
          bold: true,
          font: FONT_FAMILY,
          size: 22,
        }),
      ],
    }),
    new Paragraph({
      spacing: { before: 0, after: 40, line: 240 },
      children: [
        new TextRun({
          text: '11.1. Внешний вид и конструкция отопительных приборов:',
          bold: true,
          font: FONT_FAMILY,
          size: 20,
        }),
      ],
    }),
    ...(protocol.interpretations.specialStatements && protocol.interpretations.specialStatements.length > 0
      ? protocol.interpretations.specialStatements.map(
          (stmt) =>
            new Paragraph({
              spacing: { before: 0, after: 40, line: 240 },
              children: [
                new TextRun({
                  text: stmt,
                  font: FONT_FAMILY,
                  size: 20,
                }),
              ],
            })
        )
      : []),
    new Paragraph({
      spacing: { before: 60, after: 30, line: 240 },
      children: [
        new TextRun({
          text: '11.2. Соответствие эксплуатационной документации требованиям ГОСТ 31311-2022:',
          bold: true,
          font: FONT_FAMILY,
          size: 20,
        }),
      ],
    }),
    new Paragraph({
      spacing: { before: 0, after: 50, line: 240 },
      children: [
        new TextRun({
          text: '11.2.1. Содержание паспорта на отопительный прибор (Таблица 1):',
          bold: true,
          font: FONT_FAMILY,
          size: 20,
        }),
      ],
    })
  );

  if (protocol.interpretations.passportTable) {
    const pTable = protocol.interpretations.passportTable;
    docElements.push(
      new Table({
        width: { size: PAGE_TABLE_WIDTH_DXA, type: WidthType.DXA },
        borders: tableBorders,
        rows: [
          new TableRow({
            tableHeader: true,
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: t11Col1Width, type: WidthType.DXA },
                margins: standardCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('№', { bold: true, align: AlignmentType.CENTER, size: 19 })],
              }),
              new TableCell({
                width: { size: t11Col2Width, type: WidthType.DXA },
                margins: standardCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Требования к содержанию паспорта', { bold: true, align: AlignmentType.CENTER, size: 19 })],
              }),
              ...samples.map((s) =>
                new TableCell({
                  width: { size: sampleColWidth, type: WidthType.DXA },
                  margins: standardCellMargins,
                  verticalAlign: VerticalAlign.CENTER,
                  children: [createCellParagraph(s, { bold: true, align: AlignmentType.CENTER, size: 18 })],
                })
              ),
            ],
          }),
          ...pTable.items.map(
            (item, idx) =>
              new TableRow({
                cantSplit: true,
                children: [
                  new TableCell({
                    width: { size: t11Col1Width, type: WidthType.DXA },
                    margins: standardCellMargins,
                    verticalAlign: VerticalAlign.CENTER,
                    children: [createCellParagraph(String(item.num || idx + 1), { align: AlignmentType.CENTER, size: 19 })],
                  }),
                  new TableCell({
                    width: { size: t11Col2Width, type: WidthType.DXA },
                    margins: standardCellMargins,
                    verticalAlign: VerticalAlign.CENTER,
                    children: createMultilineCellParagraphs(item.section, { size: 19 }),
                  }),
                  ...samples.map((s) =>
                    new TableCell({
                      width: { size: sampleColWidth, type: WidthType.DXA },
                      margins: standardCellMargins,
                      verticalAlign: VerticalAlign.CENTER,
                      children: [createCellParagraph(item.checks[s] || 'V', { bold: true, align: AlignmentType.CENTER, size: 20 })],
                    })
                  ),
                ],
              })
          ),
        ],
      })
    );
  }

  // =========================================================================
  // PAGE 6: Section 11.2.2 - Manual Checklist Table 2
  // =========================================================================
  if (protocol.interpretations.manualTable) {
    const mTable = protocol.interpretations.manualTable;
    docElements.push(
      new Paragraph({
        children: [new PageBreak()],
      }),
      new Paragraph({
        spacing: { before: 40, after: 60, line: 260 },
        children: [
          new TextRun({
            text: '11.2.2. Содержание Инструкции по монтажу и эксплуатации отопительного прибора (Таблица 2):',
            bold: true,
            font: FONT_FAMILY,
            size: 20,
          }),
        ],
      }),
      new Table({
        width: { size: PAGE_TABLE_WIDTH_DXA, type: WidthType.DXA },
        borders: tableBorders,
        rows: [
          new TableRow({
            tableHeader: true,
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: t11Col1Width, type: WidthType.DXA },
                margins: standardCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('№', { bold: true, align: AlignmentType.CENTER, size: 19 })],
              }),
              new TableCell({
                width: { size: t11Col2Width, type: WidthType.DXA },
                margins: standardCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Требования к содержанию инструкции', { bold: true, align: AlignmentType.CENTER, size: 19 })],
              }),
              ...samples.map((s) =>
                new TableCell({
                  width: { size: sampleColWidth, type: WidthType.DXA },
                  margins: standardCellMargins,
                  verticalAlign: VerticalAlign.CENTER,
                  children: [createCellParagraph(s, { bold: true, align: AlignmentType.CENTER, size: 18 })],
                })
              ),
            ],
          }),
          ...mTable.items.map(
            (item, idx) =>
              new TableRow({
                cantSplit: true,
                children: [
                  new TableCell({
                    width: { size: t11Col1Width, type: WidthType.DXA },
                    margins: standardCellMargins,
                    verticalAlign: VerticalAlign.CENTER,
                    children: [createCellParagraph(String(item.num || idx + 1), { align: AlignmentType.CENTER, size: 19 })],
                  }),
                  new TableCell({
                    width: { size: t11Col2Width, type: WidthType.DXA },
                    margins: standardCellMargins,
                    verticalAlign: VerticalAlign.CENTER,
                    children: createMultilineCellParagraphs(item.section, { size: 19 }),
                  }),
                  ...samples.map((s) =>
                    new TableCell({
                      width: { size: sampleColWidth, type: WidthType.DXA },
                      margins: standardCellMargins,
                      verticalAlign: VerticalAlign.CENTER,
                      children: [createCellParagraph(item.checks[s] || 'V', { bold: true, align: AlignmentType.CENTER, size: 20 })],
                    })
                  ),
                ],
              })
          ),
        ],
      })
    );
  }

  // =========================================================================
  // PAGE 7: Section 11.3 - Thermal Flow Calculations Table 3
  // =========================================================================
  if (protocol.interpretations.thermalTable) {
    const tTable = protocol.interpretations.thermalTable;
    const t3Col1Width = 4692; // 46.5%
    const t3Col2Width = 2500; // 24.8%
    const t3Col3Width = 2900; // 28.7%

    docElements.push(
      new Paragraph({
        children: [new PageBreak()],
      }),
      new Paragraph({
        spacing: { before: 40, after: 60, line: 260 },
        children: [
          new TextRun({
            text: '11.3. Первичные данные для расчета номинального теплового потока электрическим методом (Таблица 3):',
            bold: true,
            font: FONT_FAMILY,
            size: 20,
          }),
        ],
      }),
      new Table({
        width: { size: PAGE_TABLE_WIDTH_DXA, type: WidthType.DXA },
        borders: tableBorders,
        rows: [
          new TableRow({
            tableHeader: true,
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: t3Col1Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Параметр', { bold: true, align: AlignmentType.CENTER, size: 20 })],
              }),
              new TableCell({
                width: { size: t3Col2Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Обозначение / Ед.', { bold: true, align: AlignmentType.CENTER, size: 20 })],
              }),
              new TableCell({
                width: { size: t3Col3Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Значение', { bold: true, align: AlignmentType.CENTER, size: 20 })],
              }),
            ],
          }),
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: t3Col1Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Тепловой поток при нормальных условиях', { bold: true, size: 20 })],
              }),
              new TableCell({
                width: { size: t3Col2Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Q₀ (Вт)', { bold: true, align: AlignmentType.CENTER, size: 20 })],
              }),
              new TableCell({
                width: { size: t3Col3Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph(String(tTable.data.nominalFlowQ0 || '1212'), { bold: true, align: AlignmentType.CENTER, size: 20 })],
              }),
            ],
          }),
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: t3Col1Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Тепловой поток по паспорту производителя', { bold: true, size: 20 })],
              }),
              new TableCell({
                width: { size: t3Col2Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Qпасп (Вт)', { bold: true, align: AlignmentType.CENTER, size: 20 })],
              }),
              new TableCell({
                width: { size: t3Col3Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph(String(tTable.data.passportFlowDt70 || '102'), { bold: true, align: AlignmentType.CENTER, size: 20 })],
              }),
            ],
          }),
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: t3Col1Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Показатель степени характеристики теплоотдачи', { size: 20 })],
              }),
              new TableCell({
                width: { size: t3Col2Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('n', { bold: true, align: AlignmentType.CENTER, size: 20 })],
              }),
              new TableCell({
                width: { size: t3Col3Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph(String(tTable.data.exponentN || '1.28'), { align: AlignmentType.CENTER, size: 20 })],
              }),
            ],
          }),
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: t3Col1Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Тепловой поток при ΔT = 70 °C', { size: 20 })],
              }),
              new TableCell({
                width: { size: t3Col2Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Q₇₀ (Вт)', { align: AlignmentType.CENTER, size: 20 })],
              }),
              new TableCell({
                width: { size: t3Col3Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph(String(tTable.data.flowDt70 || '1215.78'), { align: AlignmentType.CENTER, size: 20 })],
              }),
            ],
          }),
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: t3Col1Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Тепловой поток при ΔT = 50 °C', { size: 20 })],
              }),
              new TableCell({
                width: { size: t3Col2Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Q₅₀ (Вт)', { align: AlignmentType.CENTER, size: 20 })],
              }),
              new TableCell({
                width: { size: t3Col3Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph(String(tTable.data.flowDt50 || '782.9'), { align: AlignmentType.CENTER, size: 20 })],
              }),
            ],
          }),
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: t3Col1Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Тепловой поток при ΔT = 35 °C', { size: 20 })],
              }),
              new TableCell({
                width: { size: t3Col2Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Q₃₅ (Вт)', { align: AlignmentType.CENTER, size: 20 })],
              }),
              new TableCell({
                width: { size: t3Col3Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph(String(tTable.data.flowDt35 || '501.09'), { align: AlignmentType.CENTER, size: 20 })],
              }),
            ],
          }),
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: t3Col1Width, type: WidthType.DXA },
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Характеристическое уравнение теплоотдачи', { bold: true, size: 20 })],
              }),
              new TableCell({
                width: { size: t3Col2Width + t3Col3Width, type: WidthType.DXA },
                columnSpan: 2,
                margins: spaciousCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph(tTable.data.equationFormula || 'Qi = 1211,7x(ΔTi / 70)^1,28', { bold: true, align: AlignmentType.CENTER, size: 20 })],
              }),
            ],
          }),
        ],
      })
    );
  }

  // =========================================================================
  // PAGE 8: Section 11.4 - Coating Table 4 + Section 12 Notes + Signatures
  // =========================================================================
  const t4Col1Width = 600;  // 6% (№)
  const t4Col2Width = 3692; // 36.6% (Показатель)
  const t4Col3Width = 2500; // 24.8% (Метод)

  docElements.push(
    new Paragraph({
      children: [new PageBreak()],
    }),
    new Paragraph({
      spacing: { before: 40, after: 60, line: 260 },
      children: [
        new TextRun({
          text: '11.4. Показатели для определения класса покрытия по ГОСТ 35094-2024 (Таблица 4):',
          bold: true,
          font: FONT_FAMILY,
          size: 20,
        }),
      ],
    })
  );

  if (protocol.interpretations.coatingTable) {
    const cTable = protocol.interpretations.coatingTable;
    docElements.push(
      new Table({
        width: { size: PAGE_TABLE_WIDTH_DXA, type: WidthType.DXA },
        borders: tableBorders,
        rows: [
          new TableRow({
            tableHeader: true,
            cantSplit: true,
            children: [
              new TableCell({
                width: { size: t4Col1Width, type: WidthType.DXA },
                margins: standardCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('№', { bold: true, align: AlignmentType.CENTER, size: 19 })],
              }),
              new TableCell({
                width: { size: t4Col2Width, type: WidthType.DXA },
                margins: standardCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Показатель', { bold: true, align: AlignmentType.CENTER, size: 19 })],
              }),
              new TableCell({
                width: { size: t4Col3Width, type: WidthType.DXA },
                margins: standardCellMargins,
                verticalAlign: VerticalAlign.CENTER,
                children: [createCellParagraph('Метод измерения', { bold: true, align: AlignmentType.CENTER, size: 19 })],
              }),
              ...samples.map((s) =>
                new TableCell({
                  width: { size: sampleColWidth, type: WidthType.DXA },
                  margins: standardCellMargins,
                  verticalAlign: VerticalAlign.CENTER,
                  children: [createCellParagraph(s, { bold: true, align: AlignmentType.CENTER, size: 18 })],
                })
              ),
            ],
          }),
          ...cTable.rows.flatMap((row, idx) => {
            if (row.subRows && row.subRows.length > 0) {
              const cellBorderNone = { style: BorderStyle.NONE, size: 0, color: 'auto' };
              const topRow = new TableRow({
                cantSplit: true,
                children: [
                  new TableCell({
                    width: { size: t4Col1Width, type: WidthType.DXA },
                    rowSpan: 1 + row.subRows.length,
                    margins: standardCellMargins,
                    verticalAlign: VerticalAlign.CENTER,
                    borders: {
                      top: cellBorder,
                      bottom: cellBorder,
                      left: cellBorder,
                      right: cellBorder,
                    },
                    children: [createCellParagraph(String(row.num || idx + 1), { bold: true, align: AlignmentType.CENTER, size: 19 })],
                  }),
                  new TableCell({
                    width: { size: t4Col2Width, type: WidthType.DXA },
                    margins: standardCellMargins,
                    verticalAlign: VerticalAlign.CENTER,
                    borders: {
                      top: cellBorder,
                      bottom: cellBorderNone,
                      left: cellBorder,
                      right: cellBorder,
                    },
                    children: createMultilineCellParagraphs(row.parameter, { bold: true, size: 19 }),
                  }),
                  new TableCell({
                    width: { size: t4Col3Width, type: WidthType.DXA },
                    margins: standardCellMargins,
                    verticalAlign: VerticalAlign.CENTER,
                    borders: {
                      top: cellBorder,
                      bottom: cellBorderNone,
                      left: cellBorder,
                      right: cellBorder,
                    },
                    children: createMultilineCellParagraphs(row.method, { size: 18 }),
                  }),
                  ...samples.map((s) =>
                    new TableCell({
                      width: { size: sampleColWidth, type: WidthType.DXA },
                      margins: standardCellMargins,
                      verticalAlign: VerticalAlign.CENTER,
                      borders: {
                        top: cellBorder,
                        bottom: cellBorderNone,
                        left: cellBorder,
                        right: cellBorder,
                      },
                      children: [createCellParagraph(row.results[s] || 'отсутствуют', { align: AlignmentType.CENTER, size: 19 })],
                    })
                  ),
                ],
              });

              const subTableRows = row.subRows.map((sub, subIdx) => {
                const isLast = subIdx === row.subRows!.length - 1;
                const bottomBorder = isLast ? cellBorder : cellBorderNone;
                return new TableRow({
                  cantSplit: true,
                  children: [
                    new TableCell({
                      width: { size: t4Col2Width, type: WidthType.DXA },
                      margins: standardCellMargins,
                      verticalAlign: VerticalAlign.CENTER,
                      borders: {
                        top: cellBorderNone,
                        bottom: bottomBorder,
                        left: cellBorder,
                        right: cellBorder,
                      },
                      children: createMultilineCellParagraphs(sub.parameter, { size: 19 }),
                    }),
                    new TableCell({
                      width: { size: t4Col3Width, type: WidthType.DXA },
                      margins: standardCellMargins,
                      verticalAlign: VerticalAlign.CENTER,
                      borders: {
                        top: cellBorderNone,
                        bottom: bottomBorder,
                        left: cellBorder,
                        right: cellBorder,
                      },
                      children: createMultilineCellParagraphs(sub.method, { size: 18 }),
                    }),
                    ...samples.map((s) =>
                      new TableCell({
                        width: { size: sampleColWidth, type: WidthType.DXA },
                        margins: standardCellMargins,
                        verticalAlign: VerticalAlign.CENTER,
                        borders: {
                          top: cellBorderNone,
                          bottom: bottomBorder,
                          left: cellBorder,
                          right: cellBorder,
                        },
                        children: [createCellParagraph(sub.results[s] || '-', { align: AlignmentType.CENTER, size: 19 })],
                      })
                    ),
                  ],
                });
              });

              return [topRow, ...subTableRows];
            }

            return [
              new TableRow({
                cantSplit: true,
                children: [
                  new TableCell({
                    width: { size: t4Col1Width, type: WidthType.DXA },
                    margins: standardCellMargins,
                    verticalAlign: VerticalAlign.CENTER,
                    children: [createCellParagraph(String(row.num || idx + 1), { bold: true, align: AlignmentType.CENTER, size: 19 })],
                  }),
                  new TableCell({
                    width: { size: t4Col2Width, type: WidthType.DXA },
                    margins: standardCellMargins,
                    verticalAlign: VerticalAlign.CENTER,
                    children: createMultilineCellParagraphs(row.parameter, { bold: true, size: 19 }),
                  }),
                  new TableCell({
                    width: { size: t4Col3Width, type: WidthType.DXA },
                    margins: standardCellMargins,
                    verticalAlign: VerticalAlign.CENTER,
                    children: createMultilineCellParagraphs(row.method, { size: 18 }),
                  }),
                  ...samples.map((s) =>
                    new TableCell({
                      width: { size: sampleColWidth, type: WidthType.DXA },
                      margins: standardCellMargins,
                      verticalAlign: VerticalAlign.CENTER,
                      children: [createCellParagraph(row.results[s] || 'отсутствует', { align: AlignmentType.CENTER, size: 19 })],
                    })
                  ),
                ],
              }),
            ];
          }),
        ],
      }),
      new Paragraph({
        spacing: { before: 50, after: 100, line: 240 },
        children: [
          new TextRun({
            text: cTable.conclusion || 'В соответствии с ГОСТ 35094-2024 п.5.1 Таблица 2 покрытие соответствует IV классу',
            italics: true,
            font: FONT_FAMILY,
            size: 20,
          }),
        ],
      })
    );
  }

  // Section 12 Notes
  docElements.push(
    new Paragraph({
      spacing: { before: 60, after: 60, line: 260 },
      children: [
        new TextRun({
          text: '12. Примечания:',
          bold: true,
          font: FONT_FAMILY,
          size: 22,
        }),
      ],
    }),
    ...protocol.notesSection.notes.map(
      (note) =>
        new Paragraph({
          spacing: { before: 0, after: 30, line: 220 },
          children: [
            new TextRun({
              text: note,
              font: FONT_FAMILY,
              size: 19,
            }),
          ],
        })
    ),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 120, line: 260 },
      children: [
        new TextRun({
          text: protocol.notesSection.endText || 'КОНЕЦ ПРОТОКОЛА',
          bold: true,
          font: FONT_FAMILY,
          size: 22,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { before: 60, after: 0, line: 240 },
      children: [
        new TextRun({
          text: 'Испытания провел:\n',
          bold: true,
          font: FONT_FAMILY,
          size: 20,
        }),
        new TextRun({
          text: `${protocol.notesSection.engineerPosition || 'Инженер-испытатель'} ________________ /${protocol.notesSection.engineerName || 'Иванов И.И.'}/`,
          font: FONT_FAMILY,
          size: 20,
        }),
      ],
    })
  );

  // =========================================================================
  // Assemble Word Document with Native Running Headers and Footers
  // =========================================================================
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: FONT_FAMILY,
            size: 20,
            color: '000000',
          },
          paragraph: {
            spacing: {
              line: 260,
              before: 0,
              after: 0,
            },
          },
        },
      },
    },
    sections: [
      {
        properties: {
          titlePage: true, // Page 1 has no running header
          page: {
            margin: {
              top: 850, // 15mm
              bottom: 850, // 15mm
              left: 1134, // 20mm
              right: 680, // 12mm
            },
          },
        },
        headers: {
          first: new Header({
            children: [],
          }),
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.LEFT,
                spacing: { after: 100, line: 240 },
                children: [
                  new ImageRun({
                    data: logoBytes,
                    transformation: {
                      width: 130,
                      height: 23,
                    },
                    type: 'png',
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          first: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                spacing: { before: 60, line: 240 },
                children: [
                  new TextRun({
                    text: `Протокол №${protocol.protocolNumber}   Страница `,
                    font: FONT_FAMILY,
                    size: 19,
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: FONT_FAMILY,
                    size: 19,
                  }),
                  new TextRun({
                    text: ' из ',
                    font: FONT_FAMILY,
                    size: 19,
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    font: FONT_FAMILY,
                    size: 19,
                  }),
                ],
              }),
            ],
          }),
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                spacing: { before: 60, line: 240 },
                children: [
                  new TextRun({
                    text: `Протокол №${protocol.protocolNumber}   Страница `,
                    font: FONT_FAMILY,
                    size: 19,
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: FONT_FAMILY,
                    size: 19,
                  }),
                  new TextRun({
                    text: ' из ',
                    font: FONT_FAMILY,
                    size: 19,
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    font: FONT_FAMILY,
                    size: 19,
                  }),
                ],
              }),
            ],
          }),
        },
        children: docElements,
      },
    ],
  });

  return await Packer.toBlob(doc);
}

export async function downloadWordProtocol(protocol: TestProtocol): Promise<void> {
  const blob = await generateWordDocument(protocol);
  const fileName = `Протокол_испытаний_${(protocol.protocolNumber || '000').replace(/[^\wа-яА-ЯёЁ0-9_-]/g, '_')}.docx`;
  saveAs(blob, fileName);
}
