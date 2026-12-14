import * as XLSX from 'xlsx';
import { ExcelRegistryEntry, TestProtocol, RadiatorType } from '../types';
import { detectRadiatorTypeFromText } from '../data/radiatorPresets';

export const EXCEL_REGISTRY_STORAGE_KEY = 'lab_excel_radiator_registry_v1';

// Seeded dataset matching the user's Excel screenshot exactly
export const DEMO_EXCEL_REGISTRY: ExcelRegistryEntry[] = [
  {
    id: 'demo-row-26',
    regNumber: '08\\10-1',
    receiptDate: '10.08.2026',
    referralNumber: '01202',
    applicant: '«ИнтерТестСтрой+»',
    sampleName: 'радиаторы отопления из литого алюминия секционные торговой марки МИКТЕРМ моделей О 500 14 6 секций,',
    acceptanceDate: '10.08.2026',
    sampleCount: 3,
    sampleIds: ['08\\10-7', '08\\10-8', '08\\10-9'],
    protocolNumber: '218\\26',
    protocolIssueDate: '19.08.2026',
    rowIndex: 26,
  },
  {
    id: 'demo-row-27',
    regNumber: '08\\10-1',
    receiptDate: '10.08.2026',
    referralNumber: '01202',
    applicant: '«ИнтерТестСтрой+»',
    sampleName: 'радиаторы отопления из литого алюминия секционные торговой марки МИКТЕРМ моделей А 350 С80 10 секций,',
    acceptanceDate: '10.08.2026',
    sampleCount: 3,
    sampleIds: ['08\\10-10', '08\\10-11', '08\\10-12'],
    protocolNumber: '219\\26',
    protocolIssueDate: '19.08.2026',
    rowIndex: 27,
  },
  {
    id: 'demo-row-28',
    regNumber: '08\\10-2',
    receiptDate: '10.08.2026',
    referralNumber: '01203',
    applicant: '«ИнтерТестСтрой+»',
    sampleName: 'радиаторы отопления биметаллические секционные торговой марки МИКТЕРМ моделей В-500 14 С1 6 секций,',
    acceptanceDate: '10.08.2026',
    sampleCount: 3,
    sampleIds: ['08\\10-13', '08\\10-14', '08\\10-15'],
    protocolNumber: '220\\26',
    protocolIssueDate: '19.08.2026',
    rowIndex: 28,
  },
  {
    id: 'demo-row-29',
    regNumber: '08\\10-2',
    receiptDate: '10.08.2026',
    referralNumber: '01203',
    applicant: '«ИнтерТестСтрой+»',
    sampleName: 'радиаторы отопления биметаллические секционные торговой марки МИКТЕРМ моделей , ВО-500 17 С3, 6 секций',
    acceptanceDate: '10.08.2026',
    sampleCount: 3,
    sampleIds: ['08\\10-16', '08\\10-17', '08\\10-18'],
    protocolNumber: '221\\26',
    protocolIssueDate: '19.08.2026',
    rowIndex: 29,
  },
  {
    id: 'demo-row-30',
    regNumber: '08\\10-3',
    receiptDate: '10.08.2026',
    referralNumber: '01169',
    applicant: '«ИнтерТестСтрой+»',
    sampleName: 'радиаторы отопления стальные панельные торговой марки AFULISE типа 11 высотой 500 мм длиной 1000 мм с боковым подключением, Compact © ( 11-500-1000 C)',
    acceptanceDate: '10.08.2026',
    sampleCount: 3,
    sampleIds: ['08\\10-19', '08\\10-20', '08\\10-21'],
    protocolNumber: '222\\26',
    protocolIssueDate: '19.08.2026',
    rowIndex: 30,
  },
  {
    id: 'demo-row-31',
    regNumber: '08\\10-3',
    receiptDate: '10.08.2026',
    referralNumber: '01169',
    applicant: '«ИнтерТестСтрой+»',
    sampleName: 'радиаторы отопления стальные панельные торговой марки AFULISE типа 21 высотой 500 мм длиной 1000 мм с боковым подключением, Compact (C) (21-500-1000 C)',
    acceptanceDate: '10.08.2026',
    sampleCount: 3,
    sampleIds: ['08\\10-22', '08\\10-23', '08\\10-24'],
    protocolNumber: '223\\26',
    protocolIssueDate: '19.08.2026',
    rowIndex: 31,
  },
  {
    id: 'demo-row-32',
    regNumber: '08\\10-3',
    receiptDate: '10.08.2026',
    referralNumber: '01169',
    applicant: '«ИнтерТестСтрой+»',
    sampleName: 'радиаторы отопления стальные панельные торговой марки AFULISE типа 22 высотой 500 мм длиной 500 мм с боковым подключением, Compact (C) (22-500-500 C)',
    acceptanceDate: '10.08.2026',
    sampleCount: 3,
    sampleIds: ['08\\10-25', '08\\10-26', '08\\10-27'],
    protocolNumber: '224\\26',
    protocolIssueDate: '19.08.2026',
    rowIndex: 32,
  },
  {
    id: 'demo-row-33',
    regNumber: '08\\10-3',
    receiptDate: '10.08.2026',
    referralNumber: '01169',
    applicant: '«ИнтерТестСтрой+»',
    sampleName: 'радиаторы отопления стальные панельные торговой марки AFULISE типа 33 высотой 300 длиной 500 мм с боковым подключением, Compact (C) , (33-300-500 C)',
    acceptanceDate: '10.08.2026',
    sampleCount: 3,
    sampleIds: ['08\\10-28', '08\\10-29', '08\\10-30'],
    protocolNumber: '225\\26',
    protocolIssueDate: '19.08.2026',
    rowIndex: 33,
  },
  {
    id: 'demo-row-225',
    regNumber: '08\\10-1',
    receiptDate: '10.08.2026',
    referralNumber: '01202',
    applicant: '«ИнтерТестСтрой+»',
    sampleName: 'радиаторы отопления из литого алюминия секционные торговой марки МИКТЕРМ моделей ТЛ 500 10 С2 6 секций',
    acceptanceDate: '10.08.2026',
    sampleCount: 3,
    sampleIds: ['08\\10-4', '08\\10-5', '08\\10-6'],
    protocolNumber: '217\\26',
    protocolIssueDate: '19.08.2026',
    rowIndex: 225,
  },
];

/**
 * Parses ID strings from Excel cells (which may contain multiple lines or separators)
 */
export function parseSampleIdsFromCell(cellValue: any): string[] {
  if (!cellValue) return [];
  const text = String(cellValue).trim();
  if (!text) return [];

  // Split by line breaks, semicolons, commas, or multiple spaces
  const parts = text
    .split(/[\r\n;,]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  if (parts.length > 0) return parts;

  // Fallback: search for pattern like 08\10-28 or ID 08/10-28
  const matched = text.match(/[A-Za-z0-9А-Яа-яЁё_/\\-]+(?:\s*-\s*[A-Za-z0-9]+)*/g);
  return matched ? matched.map((m) => m.trim()) : [text];
}

/**
 * Safely loads the Excel registry from localStorage, falling back to DEMO_EXCEL_REGISTRY
 */
export function getStoredExcelRegistry(): ExcelRegistryEntry[] {
  try {
    const saved = localStorage.getItem(EXCEL_REGISTRY_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Ensure entries are valid (have sampleName and sampleIds)
        const valid = parsed.filter(
          (e) => e && typeof e.sampleName === 'string' && e.sampleName.trim().length > 3 && Array.isArray(e.sampleIds) && e.sampleIds.length > 0
        );
        if (valid.length > 0) return valid;
      }
    }
  } catch (e) {
    console.error('Error reading saved Excel registry:', e);
  }
  return DEMO_EXCEL_REGISTRY;
}

/**
 * Normalizes string for fuzzy comparison (removes punctuation, lowercase, extra spaces)
 */
export function normalizeRadiatorText(text: string): string {
  return (text || '')
    .toLowerCase()
    .replace(/[©®™]/g, ' c ')
    .replace(/\(c\)/gi, ' c ')
    .replace(/[«»""''()\[\],.;:]/g, ' ')
    .replace(/\\/g, '/')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Parses an uploaded Excel File (.xlsx, .xls, .csv) with resilient multi-level auto-detection
 */
export async function parseExcelFile(file: File): Promise<{
  entries: ExcelRegistryEntry[];
  sheetNames: string[];
  totalRows: number;
}> {
  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: true });

  const sheetNames = workbook.SheetNames;
  if (sheetNames.length === 0) {
    throw new Error('В Excel файле не найдено листов');
  }

  const entries: ExcelRegistryEntry[] = [];
  const firstSheet = workbook.Sheets[sheetNames[0]];
  const rawRows: any[][] = XLSX.utils.sheet_to_json(firstSheet, {
    header: 1,
    defval: '',
    raw: false,
  });

  if (!rawRows || rawRows.length === 0) {
    throw new Error('Лист Excel пуст');
  }

  // Detect header row index
  let headerRowIndex = -1;
  const colMap = {
    regNumber: -1,
    receiptDate: -1,
    referralNumber: -1,
    applicant: -1,
    sampleName: -1,
    acceptanceDate: -1,
    sampleCount: -1,
    sampleIds: -1,
    protocolNumber: -1,
    protocolIssueDate: -1,
  };

  // Look for header keywords across the top 25 rows
  for (let r = 0; r < Math.min(25, rawRows.length); r++) {
    const row = rawRows[r];
    if (!row || !Array.isArray(row)) continue;
    const rowStr = row.map((cell) => String(cell || '').toLowerCase()).join(' ');

    if (
      rowStr.includes('наименование') ||
      rowStr.includes('образец') ||
      rowStr.includes('образцов') ||
      rowStr.includes('продукц') ||
      rowStr.includes('объект') ||
      rowStr.includes('идентификац') ||
      rowStr.includes('шифр') ||
      rowStr.includes('заявк')
    ) {
      headerRowIndex = r;
      row.forEach((cellVal, colIdx) => {
        const h = String(cellVal || '').toLowerCase().trim();
        if (!h) return;

        if (h.includes('регистрацион') || h.includes('внутренний') || h.includes('№ п/п') || h.includes('п/п')) {
          if (colMap.regNumber === -1) colMap.regNumber = colIdx;
        }
        if (h.includes('поступлен') || h.includes('дата пост') || h.includes('получен')) {
          if (colMap.receiptDate === -1) colMap.receiptDate = colIdx;
        }
        if ((h.includes('направлен') || h.includes('заявк') || h.includes('письмо')) && !h.includes('наименование')) {
          if (colMap.referralNumber === -1) colMap.referralNumber = colIdx;
        }
        if (h.includes('заявител') || h.includes('заказчик') || h.includes('организац') || h.includes('клиент')) {
          if (colMap.applicant === -1) colMap.applicant = colIdx;
        }
        if (
          (h.includes('наименование') || h.includes('образец') || h.includes('образцов') || h.includes('продукц') || h.includes('объект') || h.includes('модел') || h.includes('марка')) &&
          !h.includes('заявител') &&
          !h.includes('изготовител') &&
          !h.includes('код') &&
          !h.includes('шифр')
        ) {
          if (colMap.sampleName === -1) colMap.sampleName = colIdx;
        }
        if (h.includes('приемк') || h.includes('отбор') || h.includes('дата при')) {
          if (colMap.acceptanceDate === -1) colMap.acceptanceDate = colIdx;
        }
        if (h.includes('количеств') || h.includes('кол-во') || h.includes('кол.') || h.includes('штук')) {
          if (colMap.sampleCount === -1) colMap.sampleCount = colIdx;
        }
        if (h.includes('идентификац') || h.includes('код (id)') || h.includes('шифр') || h.includes('id') || h.includes('номера образцов')) {
          if (colMap.sampleIds === -1) colMap.sampleIds = colIdx;
        }
        if (h.includes('номер протокол') || (h.includes('протокол') && (h.includes('№') || h.includes('номер')))) {
          if (colMap.protocolNumber === -1) colMap.protocolNumber = colIdx;
        }
        if (h.includes('выдачи') || (h.includes('дата') && h.includes('протокол'))) {
          if (colMap.protocolIssueDate === -1) colMap.protocolIssueDate = colIdx;
        }
      });
      break;
    }
  }

  const startRow = headerRowIndex >= 0 ? headerRowIndex + 1 : 0;

  // Helper to check if string is radiator/sample description
  const isSampleDescription = (str: string): boolean => {
    const s = str.toLowerCase();
    return (
      s.includes('радиатор') ||
      s.includes('отоплен') ||
      s.includes('панельн') ||
      s.includes('секцион') ||
      s.includes('стальн') ||
      s.includes('алюмин') ||
      s.includes('биметал') ||
      s.includes('afulise') ||
      s.includes('миктерм') ||
      s.includes('тип ') ||
      s.includes('модел') ||
      s.includes('секций') ||
      s.includes('высот') ||
      s.length > 25
    );
  };

  // Iterate over data rows
  for (let r = startRow; r < rawRows.length; r++) {
    const row = rawRows[r];
    if (!row || !Array.isArray(row) || row.length === 0) continue;

    // Check if entire row is empty
    const nonBlankCells = row.filter((c) => String(c || '').trim().length > 0);
    if (nonBlankCells.length === 0) continue;

    // 1. Resolve Sample Name with smart fallbacks
    let sampleName = '';
    if (colMap.sampleName >= 0 && row[colMap.sampleName]) {
      const candidate = String(row[colMap.sampleName]).trim();
      // If the mapped column gave a pure number like "3" or "1", it is NOT sample name!
      if (!/^\d+$/.test(candidate) && candidate.length > 2) {
        sampleName = candidate;
      }
    }

    // If still empty or was wrong column: scan row for the most descriptive cell
    if (!sampleName) {
      let bestCandidate = '';
      let bestLength = 0;

      for (let c = 0; c < row.length; c++) {
        const cellStr = String(row[c] || '').trim();
        if (!cellStr || /^\d+$/.test(cellStr)) continue; // skip pure numbers
        if (cellStr.length > 3 && isSampleDescription(cellStr)) {
          bestCandidate = cellStr;
          break;
        }
        if (cellStr.length > bestLength && !cellStr.startsWith('ООО') && !cellStr.startsWith('«') && !cellStr.includes('@')) {
          bestLength = cellStr.length;
          bestCandidate = cellStr;
        }
      }
      sampleName = bestCandidate;
    }

    // 2. Resolve Sample IDs
    let sampleIds: string[] = [];
    if (colMap.sampleIds >= 0 && row[colMap.sampleIds]) {
      sampleIds = parseSampleIdsFromCell(row[colMap.sampleIds]);
    }

    if (sampleIds.length === 0) {
      // Look for ID pattern in any cell (e.g. 06\19-10, 08\10-28, ID-148-1)
      for (let c = 0; c < row.length; c++) {
        const cellStr = String(row[c] || '').trim();
        if (cellStr && (cellStr.includes('\\') || cellStr.includes('/') || cellStr.toLowerCase().includes('id-'))) {
          // ensure it is not just the regNumber
          if (c !== colMap.regNumber && cellStr !== String(row[colMap.regNumber] || '')) {
            const parsed = parseSampleIdsFromCell(cellStr);
            if (parsed.length > 0) {
              sampleIds = parsed;
              break;
            }
          }
        }
      }
    }

    // 3. Resolve Sample Count
    let sampleCount = 3;
    if (colMap.sampleCount >= 0 && row[colMap.sampleCount]) {
      const parsedCount = parseInt(String(row[colMap.sampleCount]), 10);
      if (!isNaN(parsedCount) && parsedCount > 0) sampleCount = parsedCount;
    } else {
      // Find single digit number in row
      for (let c = 0; c < row.length; c++) {
        const cellStr = String(row[c] || '').trim();
        if (/^[1-9]\d?$/.test(cellStr)) {
          const num = parseInt(cellStr, 10);
          if (num > 0 && num <= 30) {
            sampleCount = num;
            break;
          }
        }
      }
      if (sampleIds.length > 0) {
        sampleCount = sampleIds.length;
      }
    }

    // 4. Resolve Applicant
    let applicant = colMap.applicant >= 0 ? String(row[colMap.applicant] || '').trim() : '';
    if (!applicant) {
      for (let c = 0; c < row.length; c++) {
        const cellStr = String(row[c] || '').trim();
        if (cellStr.startsWith('ООО') || cellStr.startsWith('«') || cellStr.startsWith('ЗАО') || cellStr.startsWith('АО') || cellStr.startsWith('ИП')) {
          applicant = cellStr;
          break;
        }
      }
    }

    // 5. Other fields
    const regNumber = colMap.regNumber >= 0 ? String(row[colMap.regNumber] || '').trim() : String(row[0] || '').trim();
    const receiptDate = colMap.receiptDate >= 0 ? String(row[colMap.receiptDate] || '').trim() : String(row[1] || '').trim();
    const referralNumber = colMap.referralNumber >= 0 ? String(row[colMap.referralNumber] || '').trim() : String(row[2] || '').trim();
    const acceptanceDate = colMap.acceptanceDate >= 0 ? String(row[colMap.acceptanceDate] || '').trim() : receiptDate;
    const protocolNumber = colMap.protocolNumber >= 0 ? String(row[colMap.protocolNumber] || '').trim() : '';
    const protocolIssueDate = colMap.protocolIssueDate >= 0 ? String(row[colMap.protocolIssueDate] || '').trim() : '';

    // If still no sampleName at all, generate a meaningful label from available row data
    if (!sampleName) {
      if (regNumber || sampleIds.length > 0) {
        sampleName = `Образец радиатора (${regNumber || sampleIds.join(', ')})`;
      } else {
        continue; // Skip entirely empty/uninformative rows
      }
    }

    if (sampleIds.length === 0) {
      sampleIds = [`ID-${r}-1`, `ID-${r}-2`, `ID-${r}-3`];
    }

    const entry: ExcelRegistryEntry = {
      id: `excel-row-${r}-${Date.now()}`,
      regNumber: regNumber || '—',
      receiptDate: receiptDate || '—',
      referralNumber: referralNumber || '—',
      applicant: applicant || '—',
      sampleName: sampleName,
      acceptanceDate: acceptanceDate || receiptDate || '—',
      sampleCount: sampleCount,
      sampleIds: sampleIds,
      protocolNumber: protocolNumber,
      protocolIssueDate: protocolIssueDate,
      sheetName: sheetNames[0],
      rowIndex: r + 1,
    };

    entries.push(entry);
  }

  return {
    entries,
    sheetNames,
    totalRows: entries.length,
  };
}

/**
 * Parses raw copied TSV text (copied straight from Excel via Ctrl+C)
 */
export function parsePastedExcelText(text: string): ExcelRegistryEntry[] {
  if (!text || !text.trim()) return [];
  const lines = text.trim().split(/\r?\n/);
  const entries: ExcelRegistryEntry[] = [];

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    const cols = line.split('\t');
    if (cols.length < 2) continue;

    // Check if line looks like header
    if (idx === 0 && (line.includes('Наименование') || line.includes('образца') || line.includes('ID'))) {
      continue;
    }

    // Try finding the column with longest text as sample name, or column E (index 4)
    let sampleName = cols[4] || '';
    let idsCol = cols[7] || '';

    // If sampleName is just a number like "3" or "1", reset it
    if (/^\d+$/.test(sampleName.trim())) {
      sampleName = '';
    }

    if (!sampleName) {
      // Find candidate with model words or longest text
      let longestCol = '';
      for (let c = 0; c < cols.length; c++) {
        const val = cols[c].trim();
        if (/^\d+$/.test(val)) continue;
        if (val.length > 10 && (val.includes('радиатор') || val.includes('отоплен') || val.includes('марки') || val.includes('тип') || val.includes('модел') || val.includes('afulise') || val.includes('миктерм'))) {
          sampleName = val;
          break;
        }
        if (val.length > longestCol.length && !val.startsWith('ООО') && !val.startsWith('«')) {
          longestCol = val;
        }
      }
      if (!sampleName) {
        sampleName = longestCol || cols[0] || 'Образец';
      }
    }

    if (!idsCol) {
      for (let c = 0; c < cols.length; c++) {
        if (cols[c].includes('\\') || cols[c].includes('/') || cols[c].includes('ID')) {
          idsCol不易: idsCol = cols[c];
        }
      }
    }

    const sampleIds = parseSampleIdsFromCell(idsCol || cols[cols.length - 1]);

    entries.push({
      id: `paste-row-${idx}-${Date.now()}`,
      regNumber: cols[0] || '',
      receiptDate: cols[1] || '',
      referralNumber: cols[2] || '',
      applicant: cols[3] || '',
      sampleName: sampleName.trim(),
      acceptanceDate: cols[5] || cols[1] || '',
      sampleCount: parseInt(cols[6], 10) || sampleIds.length || 3,
      sampleIds: sampleIds.length > 0 ? sampleIds : [`ID-${idx + 1}-1`, `ID-${idx + 1}-2`, `ID-${idx + 1}-3`],
      protocolNumber: cols[8] || '',
      protocolIssueDate: cols[9] || '',
      rowIndex: idx + 1,
    });
  }

  return entries;
}

export interface MatchScoreResult {
  entry: ExcelRegistryEntry;
  score: number; // 0 to 100
  matchedTokens: string[];
  isExact: boolean;
}

/**
 * Searches for matching entries in the Excel registry given a radiator text query and optional referral number
 */
export function findMatchingExcelEntries(
  query: string,
  registry: ExcelRegistryEntry[],
  referralNumber?: string
): MatchScoreResult[] {
  if (!query || !query.trim() || !registry || registry.length === 0) {
    return [];
  }

  const normQuery = normalizeRadiatorText(query);
  const queryTokens = normQuery.split(' ').filter((t) => t.length > 1);
  const cleanRefNum = referralNumber ? String(referralNumber).replace(/\D/g, '') : '';

  const results: MatchScoreResult[] = [];

  for (const entry of registry) {
    // Skip empty or corrupted rows (e.g. single digit row numbers)
    if (!entry.sampleName || entry.sampleName.trim().length < 5 || !entry.sampleIds || entry.sampleIds.length === 0) {
      continue;
    }

    const normEntry = normalizeRadiatorText(entry.sampleName);
    const entryTokens = normEntry.split(' ').filter((t) => t.length > 1);
    const entryRefNum = entry.referralNumber ? String(entry.referralNumber).replace(/\D/g, '') : '';

    // Check referral number match boost
    const isRefMatched = cleanRefNum && entryRefNum && (cleanRefNum === entryRefNum || entryRefNum.includes(cleanRefNum) || cleanRefNum.includes(entryRefNum));

    // Check exact match
    if (normEntry === normQuery) {
      results.push({
        entry,
        score: isRefMatched ? 100 : 99,
        matchedTokens: queryTokens,
        isExact: true,
      });
      continue;
    }

    // Check substring match
    if (normEntry.includes(normQuery) || normQuery.includes(normEntry)) {
      results.push({
        entry,
        score: isRefMatched ? 98 : 95,
        matchedTokens: queryTokens,
        isExact: false,
      });
      continue;
    }

    // Token intersection & model code matching (e.g. "11-500-1000", "21-500-1000", "33-300-500", "TL 500", "AFULISE")
    let matchCount = 0;
    const matchedTokens: string[] = [];

    for (const qToken of queryTokens) {
      if (entryTokens.includes(qToken) || normEntry.includes(qToken)) {
        matchCount++;
        matchedTokens.push(qToken);
      }
    }

    // Critical model identifiers bonus and dimension penalties
    const modelDimensions = [
      { pattern: /33[\s\-_]*300[\s\-_]*500/i, name: '33-300-500' },
      { pattern: /22[\s\-_]*500[\s\-_]*500/i, name: '22-500-500' },
      { pattern: /21[\s\-_]*500[\s\-_]*1000/i, name: '21-500-1000' },
      { pattern: /11[\s\-_]*500[\s\-_]*1000/i, name: '11-500-1000' },
      { pattern: /тип\s*33/i, name: 'тип 33' },
      { pattern: /тип\s*22/i, name: 'тип 22' },
      { pattern: /тип\s*21/i, name: 'тип 21' },
      { pattern: /тип\s*11/i, name: 'тип 11' },
      { pattern: /тл[\s\-_]*500/i, name: 'ТЛ 500' },
      { pattern: /о[\s\-_]*500/i, name: 'О 500' },
      { pattern: /а[\s\-_]*350/i, name: 'А 350' },
      { pattern: /в[\s\-_]*500/i, name: 'В-500' },
      { pattern: /во[\s\-_]*500/i, name: 'ВО-500' },
      { pattern: /afulise/i, name: 'AFULISE' },
      { pattern: /миктерм/i, name: 'МИКТЕРМ' },
    ];

    let bonus = 0;
    for (const item of modelDimensions) {
      const qHas = item.pattern.test(query);
      const eHas = item.pattern.test(entry.sampleName);
      if (qHas && eHas) {
        bonus += 30;
      } else if (qHas !== eHas && item.name.includes('-')) {
        // Dimension mismatch penalty (e.g. 11-500-1000 query vs 21-500-1000 entry)
        bonus -= 35;
      }
    }

    if (isRefMatched) {
      bonus += 35;
    }

    if (queryTokens.length > 0) {
      const baseScore = Math.round((matchCount / queryTokens.length) * 60) + bonus;
      const finalScore = Math.min(96, Math.max(0, baseScore));

      if (finalScore >= 35) {
        results.push({
          entry,
          score: finalScore,
          matchedTokens,
          isExact: false,
        });
      }
    }
  }

  // Sort by score descending
  return results.sort((a, b) => b.score - a.score);
}

/**
 * Applies an Excel Registry Entry to an existing TestProtocol, remapping all sample IDs and indicators
 */
export function applyExcelEntryToProtocol(
  currentProtocol: TestProtocol,
  entry: ExcelRegistryEntry,
  options: {
    updateProtocolNumber?: boolean;
    updateDates?: boolean;
    updateSampleName?: boolean;
    updateApplicant?: boolean;
    updateReason?: boolean;
  } = {
    updateProtocolNumber: true,
    updateDates: true,
    updateSampleName: true,
    updateApplicant: true,
    updateReason: true,
  }
): TestProtocol {
  const newSampleIds = entry.sampleIds.length > 0 ? entry.sampleIds : currentProtocol.testResults.samples;
  const oldSampleIds = currentProtocol.testResults.samples;

  // Remap test results rows
  const updatedRows = currentProtocol.testResults.rows.map((row) => {
    const newResults: Record<string, string> = {};
    newSampleIds.forEach((newId, idx) => {
      const oldId = oldSampleIds[idx];
      // preserve previous value by position or direct key
      newResults[newId] = (oldId && row.results[oldId]) ? row.results[oldId] : row.results[newId] || '';
    });
    return {
      ...row,
      results: newResults,
    };
  });

  // Remap Checklist items (11.1)
  const updatedItems = (currentProtocol.interpretations.items || []).map((item) => {
    const newChecks: Record<string, string> = {};
    newSampleIds.forEach((newId, idx) => {
      const oldId = oldSampleIds[idx];
      newChecks[newId] = (oldId && item.checks[oldId]) ? item.checks[oldId] : item.checks[newId] || 'V';
    });
    return {
      ...item,
      checks: newChecks,
    };
  });

  // Remap Passport checklist
  const updatedPassport = currentProtocol.interpretations.passportTable
    ? {
        ...currentProtocol.interpretations.passportTable,
        items: currentProtocol.interpretations.passportTable.items.map((item) => {
          const newChecks: Record<string, string> = {};
          newSampleIds.forEach((newId, idx) => {
            const oldId = oldSampleIds[idx];
            newChecks[newId] = (oldId && item.checks[oldId]) ? item.checks[oldId] : item.checks[newId] || 'V';
          });
          return { ...item, checks: newChecks };
        }),
      }
    : undefined;

  // Remap Manual checklist
  const updatedManual = currentProtocol.interpretations.manualTable
    ? {
        ...currentProtocol.interpretations.manualTable,
        items: currentProtocol.interpretations.manualTable.items.map((item) => {
          const newChecks: Record<string, string> = {};
          newSampleIds.forEach((newId, idx) => {
            const oldId = oldSampleIds[idx];
            newChecks[newId] = (oldId && item.checks[oldId]) ? item.checks[oldId] : item.checks[newId] || 'V';
          });
          return { ...item, checks: newChecks };
        }),
      }
    : undefined;

  // Remap Coating table
  const updatedCoating = currentProtocol.interpretations.coatingTable
    ? {
        ...currentProtocol.interpretations.coatingTable,
        rows: currentProtocol.interpretations.coatingTable.rows.map((row) => {
          const newResults: Record<string, string> = {};
          newSampleIds.forEach((newId, idx) => {
            const oldId = oldSampleIds[idx];
            newResults[newId] = (oldId && row.results[oldId]) ? row.results[oldId] : row.results[newId] || 'отсутствует';
          });
          const updatedSubRows = row.subRows?.map((sub) => {
            const subResults: Record<string, string> = {};
            newSampleIds.forEach((newId, idx) => {
              const oldId = oldSampleIds[idx];
              subResults[newId] = (oldId && sub.results[oldId]) ? sub.results[oldId] : sub.results[newId] || '-';
            });
            return { ...sub, results: subResults };
          });
          return { ...row, results: newResults, subRows: updatedSubRows };
        }),
      }
    : undefined;

  // Detect radiator type from sample name if possible
  const detectedType = detectRadiatorTypeFromText(entry.sampleName);

  // Generate updated protocol
  const updated: TestProtocol = {
    ...currentProtocol,
    radiatorType: detectedType || currentProtocol.radiatorType,
    protocolNumber: options.updateProtocolNumber && entry.protocolNumber ? entry.protocolNumber : currentProtocol.protocolNumber,
    protocolDate: options.updateDates && entry.protocolIssueDate ? entry.protocolIssueDate : currentProtocol.protocolDate,
    generalInfo: {
      ...currentProtocol.generalInfo,
      sampleName: options.updateSampleName
        ? `${entry.sampleName}${entry.sampleCount ? `, ${entry.sampleCount} шт. Образцы получены в потребительской упаковке.` : ''}`
        : currentProtocol.generalInfo.sampleName,
      reason: options.updateReason && (entry.referralNumber || entry.regNumber)
        ? `направление на испытания № ${entry.referralNumber || '—'} от ${entry.receiptDate || entry.acceptanceDate || '—'}, заявка № ${entry.regNumber || '—'}`
        : currentProtocol.generalInfo.reason,
      sampleReceiptDate: options.updateDates && entry.acceptanceDate ? entry.acceptanceDate : currentProtocol.generalInfo.sampleReceiptDate,
      customerInfo: options.updateApplicant && entry.applicant
        ? entry.applicant
        : currentProtocol.generalInfo.customerInfo,
    },
    testResults: {
      ...currentProtocol.testResults,
      samples: newSampleIds,
      rows: updatedRows,
    },
    interpretations: {
      ...currentProtocol.interpretations,
      items: updatedItems,
      passportTable: updatedPassport,
      manualTable: updatedManual,
      coatingTable: updatedCoating,
    },
    updatedAt: new Date().toISOString(),
  };

  return updated;
}
