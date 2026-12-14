import React, { useState, useRef, useEffect, useMemo } from 'react';
import { TestProtocol, ReferralParsedData, ReferralProduct, TestResultRow, ExcelRegistryEntry, RadiatorType } from '../types';
import { parseReferralTextLocally } from '../utils/localReferralParser';
import {
  RADIATOR_TYPES,
  getPresetProtocol,
  detectRadiatorTypeFromText,
} from '../data/radiatorPresets';
import {
  getStoredExcelRegistry,
  findMatchingExcelEntries,
  EXCEL_REGISTRY_STORAGE_KEY,
} from '../utils/excelRegistryParser';
// @ts-ignore
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import {
  FileText,
  Upload,
  Sparkles,
  Check,
  AlertCircle,
  FileCheck,
  Layers,
  ArrowRight,
  RefreshCw,
  Eye,
  CheckCircle2,
  Copy,
  ChevronRight,
  Shield,
  FileSearch,
  Cpu,
  Zap,
  Tag,
  FileSpreadsheet,
  Flame,
  Settings,
} from 'lucide-react';

interface ReferralUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProtocol: TestProtocol;
  onApplyReferralData: (updatedProtocol: TestProtocol) => void;
}

// Pre-extracted sample 1: Aluminum sectionals (МИКТЕРМ)
const DEMO_REFERRAL_DATA: ReferralParsedData = {
  referralNumber: "01202",
  referralDate: "23.05.2026",
  certificationBody: {
    name: "ОРГАН ПО СЕРТИФИКАЦИИ ПРОДУКЦИИ «ИнтерТестСтрой+»",
    address: "141021, Московская область, г. Мытищи, ул. Благовещенская д. 15, помещение XXXIV",
    phone: "+79160166335",
    email: "itssert@mail.ru",
    accreditationNumber: "RA.RU.11АГ16",
  },
  laboratory: {
    name: "испытательная лаборатория «НИИ ИКСЭл»",
    accreditationNumber: "RA.RU.21PP37",
    address: "601021, Владимирская область, м. р-н Киржачский, г. п. город Киржач, мкр. Красный Октябрь, ул. Первомайская, д. 1/87, этаж 3, помещ. 174",
  },
  samplingActNumber: "01202",
  samplingActDate: "23.05.2026",
  samplingActFull: "Акт отбора образцов (проб) 01202 от 23.05.2026",
  manufacturer: "NAWAS ООО С.П.",
  manufacturerAddress: "Republic of Uzbekistan, Andijan Region, Andijan District, MFY Terakh Tagi, AsakaYuli Street, House 124 / Республика Узбекистан, Андижанская область, Андижанский район, МФМ ТерахТаги, улица АсакаЙули, дом 124, 40.783380, 72.350670, Узбекистан",
  expertName: "Т.В. Радецкая",
  additionalInfo: "образцы утилизируются после испытаний ИЛ",
  products: [
    {
      index: 1,
      name: "радиаторы отопления из литого алюминия секционные торговой марки МИКТЕРМ моделей A 500 09 6 секций",
      unit: "шт",
      sampleCount: 3,
      manufactureDate: "2026",
      standardDoc: "ГОСТ 31311-2022",
      detectedType: "aluminum_bimetal",
      indicators: [
        "п.5..2. герметичность- пробное давление превышающее в 1,5 раза максимальное рабочее давление",
        "п.5.3 гидравлические испытания на статическую прочность",
        "п.5.4 Номинальный тепловой поток",
        "п.5.5. качество защитного покрытия",
        "п.5.6 испытания по наличию заусенцев, острых кромок и других дефектов, которые могут травмировать людей",
        "п.5.7. Трубные резьбы деталей отопительных приборов",
        "п.5.11 Толщина стенки радиатора",
        "п.5.18 комплектность",
        "п.5.19, маркировка",
      ],
    },
    {
      index: 2,
      name: "радиаторы отопления из литого алюминия секционные торговой марки МИКТЕРМ моделей ТЛ 500 10 С2 6 секций",
      unit: "шт",
      sampleCount: 3,
      manufactureDate: "2026",
      standardDoc: "ГОСТ 31311-2022",
      detectedType: "aluminum_bimetal",
      indicators: [
        "п.5..2. герметичность- пробное давление превышающее в 1,5 раза максимальное рабочее давление",
        "п.5.3 гидравлические испытания на статическую прочность",
        "п.5.4 Номинальный тепловой поток",
        "п.5.5. качество защитного покрытия",
        "п.5.6 испытания по наличию заусенцев, острых кромок и других дефектов, которые могут травмировать людей",
        "п.5.7. Трубные резьбы деталей отопительных приборов",
        "п.5.11 Толщина стенки радиатора",
        "п.5.18 комплектность",
        "п.5.19, маркировка",
      ],
    },
    {
      index: 3,
      name: "радиаторы отопления из литого алюминия секционные торговой марки МИКТЕРМ моделей О 500 14 6 секций",
      unit: "шт",
      sampleCount: 3,
      manufactureDate: "2026",
      standardDoc: "ГОСТ 31311-2022",
      detectedType: "aluminum_bimetal",
      indicators: [
        "п.5..2. герметичность- пробное давление превышающее в 1,5 раза максимальное рабочее давление",
        "п.5.3 гидравлические испытания на статическую прочность",
        "п.5.4 Номинальный тепловой поток",
        "п.5.5. качество защитного покрытия",
        "п.5.6 испытания по наличию заусенцев, острых кромок и других дефектов, которые могут травмировать людей",
        "п.5.7. Трубные резьбы деталей отопительных приборов",
        "п.5.11 Толщина стенки радиатора",
        "п.5.18 комплектность",
        "п.5.19, маркировка",
      ],
    },
    {
      index: 4,
      name: "радиаторы отопления из литого алюминия секционные торговой марки МИКТЕРМ моделей А 350 С80 10 секций",
      unit: "шт",
      sampleCount: 3,
      manufactureDate: "2026",
      standardDoc: "ГОСТ 31311-2022",
      detectedType: "aluminum_bimetal",
      indicators: [
        "п.5..2. герметичность- пробное давление превышающее в 1,5 раза максимальное рабочее давление",
        "п.5.3 гидравлические испытания на статическую прочность",
        "п.5.4 Номинальный тепловой поток",
        "п.5.5. качество защитного покрытия",
        "п.5.6 испытания по наличию заусенцев, острых кромок и других дефектов, которые могут травмировать людей",
        "п.5.7. Трубные резьбы деталей отопительных приборов",
        "п.5.11 Толщина стенки радиатора",
        "п.5.18 комплектность",
        "п.5.19, маркировка",
      ],
    },
  ],
};

// Pre-extracted sample 2: Steel panel radiators (AFULISE / Стальные панельные)
const DEMO_STEEL_PANEL_REFERRAL: ReferralParsedData = {
  referralNumber: "01169",
  referralDate: "10.08.2026",
  certificationBody: {
    name: "ОРГАН ПО СЕРТИФИКАЦИИ ПРОДУКЦИИ «ИнтерТестСтрой+»",
    address: "141021, Московская область, г. Мытищи, ул. Благовещенская д. 15, помещение XXXIV",
    phone: "+79160166335",
    email: "itssert@mail.ru",
    accreditationNumber: "RA.RU.11АГ16",
  },
  laboratory: {
    name: "испытательная лаборатория «НИИ ИКСЭл»",
    accreditationNumber: "RA.RU.21PP37",
    address: "601021, Владимирская область, м. р-н Киржачский, г. п. город Киржач, мкр. Красный Октябрь, ул. Первомайская, д. 1/87, этаж 3, помещ. 174",
  },
  samplingActNumber: "01169",
  samplingActDate: "10.08.2026",
  samplingActFull: "Акт отбора образцов (проб) 01169 от 10.08.2026",
  manufacturer: "AFULISE HEATING EQUIPMENT CO., LTD.",
  manufacturerAddress: "No. 88 Industrial Avenue, High-Tech Development Zone, Zhejiang Province, China / Китай",
  expertName: "Т.В. Радецкая",
  additionalInfo: "образцы утилизируются после испытаний ИЛ",
  products: [
    {
      index: 1,
      name: "Радиаторы отопления стальные панельные торговой марки AFULISE типа 22 500х500",
      unit: "шт",
      sampleCount: 3,
      manufactureDate: "2026",
      standardDoc: "ГОСТ 31311-2022",
      detectedType: "steel_panel",
      indicators: [
        "п.5.2 герметичность - пробное давление превышающее в 1,5 раза максимальное рабочее давление (1,5 МПа)",
        "п.5.3 гидравлические испытания на статическую прочность (2,5 МПа)",
        "п.5.4 Номинальный тепловой поток прибора",
        "п.5.5 качество защитно-декоративного лакокрасочного покрытия",
        "п.5.6 отсутствие заусенцев, острых кромок и других дефектов",
        "п.5.7 Трубные резьбы деталей отопительных приборов (калибры G 1/2)",
        "п.5.10 Толщина стенки панели (не менее 1,2 мм)",
        "п.5.18 комплектность",
        "п.5.19 маркировка и упаковка",
      ],
    },
    {
      index: 2,
      name: "Радиаторы отопления стальные панельные торговой марки AFULISE типа 21 500х1000",
      unit: "шт",
      sampleCount: 3,
      manufactureDate: "2026",
      standardDoc: "ГОСТ 31311-2022",
      detectedType: "steel_panel",
      indicators: [
        "п.5.2 герметичность",
        "п.5.3 статическая прочность",
        "п.5.4 Номинальный тепловой поток прибора",
        "п.5.5 качество защитного покрытия",
        "п.5.10 Толщина стенки панели (не менее 1,2 мм)",
        "п.5.18 комплектность",
        "п.5.19 маркировка",
      ],
    },
    {
      index: 3,
      name: "Радиаторы отопления стальные панельные торговой марки AFULISE типа 11 500х800",
      unit: "шт",
      sampleCount: 3,
      manufactureDate: "2026",
      standardDoc: "ГОСТ 31311-2022",
      detectedType: "steel_panel",
      indicators: [
        "п.5.2 герметичность",
        "п.5.3 статическая прочность",
        "п.5.4 Номинальный тепловой поток прибора",
        "п.5.10 Толщина стенки панели",
        "п.5.18 комплектность",
      ],
    },
  ],
};

export const ReferralUploadModal: React.FC<ReferralUploadModalProps> = ({
  isOpen,
  onClose,
  currentProtocol,
  onApplyReferralData,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'text' | 'preview'>('upload');
  const [engineMode, setEngineMode] = useState<'local' | 'ai'>('local');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<ReferralParsedData | null>(null);
  const [selectedProductIndex, setSelectedProductIndex] = useState<number>(0);
  const [overrideRadiatorType, setOverrideRadiatorType] = useState<RadiatorType | null>(null);
  const [manualText, setManualText] = useState<string>('');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [cachedFilePayloads, setCachedFilePayloads] = useState<Array<{ data: string; mimeType: string; name: string }>>([]);
  const [registry, setRegistry] = useState<ExcelRegistryEntry[]>(() => getStoredExcelRegistry());
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync registry from localStorage when open
  useEffect(() => {
    if (isOpen) {
      setRegistry(getStoredExcelRegistry());
    }
  }, [isOpen]);

  // Selected product & auto-detected radiator type
  const selectedProduct = parsedData?.products && parsedData.products.length > 0
    ? parsedData.products[selectedProductIndex] || parsedData.products[0]
    : null;

  const autoDetectedType: RadiatorType = useMemo(() => {
    if (!selectedProduct) return 'steel_panel';
    if (selectedProduct.detectedType) return selectedProduct.detectedType;
    return detectRadiatorTypeFromText(selectedProduct.name + ' ' + (parsedData?.referralNumber || ''));
  }, [selectedProduct, parsedData]);

  const activeRadiatorType: RadiatorType = overrideRadiatorType || autoDetectedType;

  if (!isOpen) return null;

  const parseWithGeminiAPI = async (filePayloads: Array<{ data: string; mimeType: string; name: string }>) => {
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/parse-referral', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          images: filePayloads,
        }),
      });

      const resJson = await response.json();
      if (resJson.success && resJson.data) {
        setParsedData(resJson.data);
        setSelectedProductIndex(0);
        setOverrideRadiatorType(null);
        setActiveTab('preview');
      } else {
        throw new Error(resJson.error || 'Не удалось распознать данные из направления.');
      }
    } catch (err: any) {
      console.error('Error parsing referral file with AI:', err);
      let errMsg = err.message || 'Ошибка обработки файла.';
      if (errMsg.includes('503') || errMsg.includes('high demand') || errMsg.includes('UNAVAILABLE')) {
        errMsg = 'Сервис нейросети Gemini временно перегружен (503). Рекомендуем переключиться на «Локальный режим» (без отправки в Gemini) или вставить текст документа.';
      }
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setError(null);
    setIsLoading(true);
    const fileList: File[] = Array.from(files);
    setUploadedFiles(fileList);

    try {
      const firstFile = fileList[0];
      const fileNameLower = firstFile.name.toLowerCase();

      // 1. If DOCX file: extract raw text directly in browser with Mammoth (100% offline)
      if (fileNameLower.endsWith('.docx')) {
        const arrayBuffer = await firstFile.arrayBuffer();
        const { value: docxText } = await mammoth.extractRawText({ arrayBuffer });
        if (docxText && docxText.trim().length > 10) {
          const localParsed = parseReferralTextLocally(docxText);
          setParsedData(localParsed);
          setManualText(docxText);
          setSelectedProductIndex(0);
          setOverrideRadiatorType(null);
          setActiveTab('preview');
          setIsLoading(false);
          if (e.target) e.target.value = '';
          return;
        }
      }

      // 2. If XLSX / XLS file: extract sheet text directly in browser (100% offline)
      if (fileNameLower.endsWith('.xlsx') || fileNameLower.endsWith('.xls') || fileNameLower.endsWith('.csv')) {
        const arrayBuffer = await firstFile.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });
        let combinedText = '';
        workbook.SheetNames.forEach((sheetName) => {
          const sheet = workbook.Sheets[sheetName];
          combinedText += `\n--- Лист: ${sheetName} ---\n` + XLSX.utils.sheet_to_csv(sheet);
        });

        if (combinedText.trim().length > 10) {
          const localParsed = parseReferralTextLocally(combinedText);
          setParsedData(localParsed);
          setManualText(combinedText);
          setSelectedProductIndex(0);
          setOverrideRadiatorType(null);
          setActiveTab('preview');
          setIsLoading(false);
          if (e.target) e.target.value = '';
          return;
        }
      }

      // 3. If TXT file: read text directly
      if (fileNameLower.endsWith('.txt')) {
        const txt = await firstFile.text();
        const localParsed = parseReferralTextLocally(txt);
        setParsedData(localParsed);
        setManualText(txt);
        setSelectedProductIndex(0);
        setOverrideRadiatorType(null);
        setActiveTab('preview');
        setIsLoading(false);
        if (e.target) e.target.value = '';
        return;
      }

      // 4. For Images / Scans / PDF files:
      // Convert to base64
      const fileDataPromises = fileList.map((file: File) => {
        return new Promise<{ data: string; mimeType: string; name: string }>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (event) => {
            const result = event.target?.result as string;
            resolve({
              data: result,
              mimeType: file.type || (file.name.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
              name: file.name,
            });
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      });

      const filePayloads = await Promise.all(fileDataPromises);
      setCachedFilePayloads(filePayloads);

      // If user selected AI mode (or if it's image/scan)
      if (engineMode === 'ai') {
        await parseWithGeminiAPI(filePayloads);
      } else {
        // In local mode for PDFs/images, suggest OCR/text tab or switch to AI
        setError('Выбран локальный режим (без отправки в Gemini). Для мгновенного разбора без ИИ вставьте текст направления или загрузите файл .docx / .xlsx / .txt. Если это скан/картинка, переключите режим на «Нейросеть Gemini».');
        setIsLoading(false);
      }
    } catch (err: any) {
      console.error('Error reading files:', err);
      setError(`Ошибка чтения файла: ${err.message || 'попробуйте выбрать другой файл'}`);
      setIsLoading(false);
    } finally {
      if (e.target) e.target.value = '';
    }
  };

  const handleRetryUpload = () => {
    if (cachedFilePayloads.length > 0) {
      parseWithGeminiAPI(cachedFilePayloads);
    } else {
      fileInputRef.current?.click();
    }
  };

  const handleTextParse = async () => {
    if (!manualText.trim()) {
      setError('Введите или вставьте текст направления.');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      if (engineMode === 'local') {
        // 100% LOCAL DETERMINISTIC PARSER — NO GEMINI API CALL, ZERO DELAY
        const localResult = parseReferralTextLocally(manualText);
        setParsedData(localResult);
        setSelectedProductIndex(0);
        setOverrideRadiatorType(null);
        setActiveTab('preview');
        setIsLoading(false);
        return;
      }

      // If AI mode is explicitly chosen
      const response = await fetch('/api/parse-referral', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: manualText }),
      });

      const resJson = await response.json();
      if (resJson.success && resJson.data) {
        setParsedData(resJson.data);
        setSelectedProductIndex(0);
        setOverrideRadiatorType(null);
        setActiveTab('preview');
      } else {
        // Local fallback
        const localResult = parseReferralTextLocally(manualText);
        setParsedData(localResult);
        setSelectedProductIndex(0);
        setOverrideRadiatorType(null);
        setActiveTab('preview');
      }
    } catch (err: any) {
      console.error('Error parsing text, using local rule-based engine:', err);
      // Fallback to local parser immediately
      const localResult = parseReferralTextLocally(manualText);
      setParsedData(localResult);
      setSelectedProductIndex(0);
      setOverrideRadiatorType(null);
      setActiveTab('preview');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadDemoAluminum = () => {
    setError(null);
    setParsedData(DEMO_REFERRAL_DATA);
    setSelectedProductIndex(0);
    setOverrideRadiatorType(null);
    setActiveTab('preview');
  };

  const handleLoadDemoSteelPanel = () => {
    setError(null);
    setParsedData(DEMO_STEEL_PANEL_REFERRAL);
    setSelectedProductIndex(0);
    setOverrideRadiatorType(null);
    setActiveTab('preview');
  };

  const applyDataToProtocol = () => {
    if (!parsedData) return;

    const selectedProd = parsedData.products[selectedProductIndex] || parsedData.products[0];
    const refNum = parsedData.referralNumber || '01202';
    const refDate = parsedData.referralDate || '23.05.2026';

    // Automatic match check against Excel registry
    const excelMatches = findMatchingExcelEntries(selectedProd.name, registry, parsedData.referralNumber);
    const bestExcelMatch = excelMatches.length > 0 && excelMatches[0].score >= 35 ? excelMatches[0].entry : null;

    // Load full preset protocol for the active radiator type
    const basePreset = getPresetProtocol(activeRadiatorType);

    const customerDetails = parsedData.certificationBody
      ? `${parsedData.certificationBody.name || ''}, ${parsedData.certificationBody.address || ''}. Телефон ${parsedData.certificationBody.phone || ''}, адрес электронной почты ${parsedData.certificationBody.email || ''}. № ${parsedData.certificationBody.accreditationNumber || ''}`.trim()
      : currentProtocol.generalInfo.customerInfo;

    const manufacturerDetails = parsedData.manufacturer
      ? `${parsedData.manufacturer} ${parsedData.manufacturerAddress ? parsedData.manufacturerAddress : ''}`.trim()
      : currentProtocol.generalInfo.manufacturer;

    const sampleCount = bestExcelMatch?.sampleIds?.length || selectedProd.sampleCount || 3;
    const sampleIds = bestExcelMatch && bestExcelMatch.sampleIds.length > 0
      ? bestExcelMatch.sampleIds
      : Array.from({ length: sampleCount }, (_, i) => `ID ${refNum.slice(0, 2)}/${refNum.slice(2)}-${i + 1}`);

    const protocolNumber = bestExcelMatch?.protocolNumber
      ? bestExcelMatch.protocolNumber
      : `08/${refNum.slice(0, 2)}-${refNum.slice(2, 4) || '03'}`;

    const protocolDate = bestExcelMatch?.protocolIssueDate || refDate;
    const receiptDate = bestExcelMatch?.acceptanceDate || refDate;
    const regNumber = bestExcelMatch?.regNumber || '';

    // Adapt preset test results to the real sample IDs
    const presetSampleKeys = basePreset.testResults.samples; // ['01', '02', '03']
    const adaptedTestRows: TestResultRow[] = basePreset.testResults.rows.map((row) => {
      const newResults: Record<string, string> = {};
      sampleIds.forEach((sid, idx) => {
        const oldKey = presetSampleKeys[idx] || presetSampleKeys[0];
        newResults[sid] = row.results[oldKey] !== undefined ? row.results[oldKey] : (Object.values(row.results)[0] || 'соответствует');
      });
      return {
        ...row,
        results: newResults,
      };
    });

    // Adapt interpretations checklist to sample IDs
    const adaptedChecklist = basePreset.interpretations.items.map((item) => {
      const newChecks: Record<string, string> = {};
      sampleIds.forEach((sid) => {
        newChecks[sid] = 'V';
      });
      return {
        ...item,
        checks: newChecks,
      };
    });

    // Adapt coating table if present
    const adaptedCoatingTable = basePreset.interpretations.coatingTable ? {
      ...basePreset.interpretations.coatingTable,
      rows: basePreset.interpretations.coatingTable.rows.map((r) => {
        const newResults: Record<string, string> = {};
        sampleIds.forEach((sid, idx) => {
          const oldKey = presetSampleKeys[idx] || presetSampleKeys[0];
          newResults[sid] = r.results[oldKey] !== undefined ? r.results[oldKey] : (Object.values(r.results)[0] || 'отсутствует');
        });
        const newSubRows = r.subRows?.map((sub) => {
          const subResults: Record<string, string> = {};
          sampleIds.forEach((sid, idx) => {
            const oldKey = presetSampleKeys[idx] || presetSampleKeys[0];
            subResults[sid] = sub.results[oldKey] !== undefined ? sub.results[oldKey] : (Object.values(sub.results)[0] || '-');
          });
          return { ...sub, results: subResults };
        });
        return { ...r, results: newResults, subRows: newSubRows };
      }),
    } : undefined;

    const updatedProtocol: TestProtocol = {
      ...basePreset,
      protocolNumber,
      protocolDate,
      radiatorType: activeRadiatorType,
      labHeader: currentProtocol.labHeader,
      generalInfo: {
        ...basePreset.generalInfo,
        sampleName: selectedProd ? selectedProd.name : basePreset.generalInfo.sampleName,
        reason: `Направление органа по сертификации ${parsedData.certificationBody?.name || '«ИнтерТестСтрой+»'} № ${refNum} от ${refDate}${regNumber ? `, заявка № ${regNumber}` : ''}`,
        customerInfo: customerDetails,
        manufacturer: manufacturerDetails,
        samplingAct: parsedData.samplingActFull || `Акт отбора образцов (проб) ${refNum} от ${refDate}`,
        sampleReceiptDate: receiptDate,
        testingPeriod: `${receiptDate} - ${refDate.split('.').map((p, idx) => idx === 0 ? String(Math.min(31, parseInt(p) + 7)).padStart(2, '0') : p).join('.')}`,
      },
      testResults: {
        ...basePreset.testResults,
        samples: sampleIds,
        rows: adaptedTestRows,
      },
      interpretations: {
        ...basePreset.interpretations,
        items: adaptedChecklist,
        coatingTable: adaptedCoatingTable,
      },
      notesSection: {
        ...basePreset.notesSection,
        notes: [
          '*-образцы и информация по ним предоставлены Заказчиком;',
          '**-сведения о неопределенности измерений указывается по запросу Заказчика, согласно заявке, указание данной информации в протоколе не требуется.',
          'Испытательная лаборатория не несёт ответственность за информацию, предоставленную Заказчиком.',
          'Результаты относятся только к объектам, предоставленным Заказчиком и прошедшим исследования (испытания) и измерения.',
          'Настоящий протокол не может быть воспроизведён не в полном объёме без разрешения руководителя испытательной лаборатории.',
          parsedData.additionalInfo ? `Дополнительно: ${parsedData.additionalInfo}` : 'Образцы утилизируются после испытаний ИЛ.',
        ],
      },
      photos: currentProtocol.photos && currentProtocol.photos.length > 0 ? currentProtocol.photos : basePreset.photos,
    };

    onApplyReferralData(updatedProtocol);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-indigo-800 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white border border-white/20">
              <Zap className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">
                Импорт данных из Направления / Акта отбора
              </h2>
              <p className="text-xs text-indigo-100 mt-0.5">
                Мгновенное локальное распознавание реквизитов, радиаторов, типа прибора и показателей ГОСТ
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm font-bold transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Engine Switch & Sample Demo Controls */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-1.5 bg-slate-200/80 p-1 rounded-lg">
            <button
              onClick={() => setEngineMode('local')}
              className={`px-3 py-1 rounded-md font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                engineMode === 'local'
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-emerald-600" />
              <span>⚡ Локальный режим (мгновенно, офлайн)</span>
            </button>
            <button
              onClick={() => setEngineMode('ai')}
              className={`px-3 py-1 rounded-md font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                engineMode === 'ai'
                  ? 'bg-white text-indigo-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>✨ Нейросеть Gemini</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">Демо-примеры:</span>
            <button
              onClick={handleLoadDemoSteelPanel}
              className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 border border-blue-300 text-blue-900 rounded-lg font-medium flex items-center gap-1.5 transition-colors cursor-pointer text-[11px]"
              title="Загрузить пример стального панельного радиатора AFULISE тип 22"
            >
              <FileCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Панельный (AFULISE)</span>
            </button>
            <button
              onClick={handleLoadDemoAluminum}
              className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 rounded-lg font-medium flex items-center gap-1.5 transition-colors cursor-pointer text-[11px]"
              title="Загрузить готовый пример направления ИнтерТестСтрой+ № 01202"
            >
              <FileCheck className="w-3.5 h-3.5 text-amber-600" />
              <span>Алюминий (МИКТЕРМ)</span>
            </button>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-slate-200 bg-white px-6 pt-3 gap-2">
          <button
            onClick={() => setActiveTab('upload')}
            className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === 'upload'
                ? 'bg-white border-indigo-600 text-indigo-600 shadow-xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Загрузить файл (.docx, .xlsx, PDF, фото)</span>
          </button>

          <button
            onClick={() => setActiveTab('text')}
            className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === 'text'
                ? 'bg-white border-indigo-600 text-indigo-600 shadow-xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Вставить текст направления / OCR</span>
          </button>

          {parsedData && (
            <button
              onClick={() => setActiveTab('preview')}
              className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
                activeTab === 'preview'
                  ? 'bg-white border-indigo-600 text-indigo-600 shadow-xs'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Распознанные данные ({parsedData.products?.length || 1} поз.)</span>
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading && (
            <div className="py-16 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-14 h-14 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-800">
                  {engineMode === 'local' ? 'Локальный разбор документа...' : 'Нейросеть Gemini обрабатывает направление...'}
                </h3>
                <p className="text-xs text-slate-500 max-w-sm">
                  Извлечение органа по сертификации, лаборатории, изготовителя, моделей радиаторов, типа и показателей ГОСТ
                </p>
              </div>
            </div>
          )}

          {!isLoading && error && (
            <div className="mb-5 p-4 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl text-xs space-y-2.5 shadow-xs">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1 font-medium leading-relaxed">{error}</div>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setEngineMode('local');
                    setActiveTab('text');
                  }}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Вставить текст и разобрать локально (без Gemini)</span>
                </button>
                {engineMode === 'ai' && cachedFilePayloads.length > 0 && (
                  <button
                    type="button"
                    onClick={handleRetryUpload}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Повторить запрос в Gemini</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleLoadDemoSteelPanel}
                  className="px-3 py-1.5 bg-blue-100 hover:bg-blue-200 text-blue-900 border border-blue-300 font-semibold rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-700" />
                  <span>Панельный образец № 01169</span>
                </button>
              </div>
            </div>
          )}

          {!isLoading && activeTab === 'upload' && (
            <div className="space-y-6">
              {/* Dropzone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-indigo-200 hover:border-indigo-500 bg-indigo-50/30 hover:bg-indigo-50/60 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all group"
              >
                <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Upload className="w-7 h-7" />
                </div>
                <h3 className="text-sm font-bold text-slate-800 mb-1">
                  Нажмите для выбора файла или перетащите его сюда
                </h3>
                <p className="text-xs text-slate-500 max-w-md mb-4">
                  Файлы <strong>Word (.docx)</strong>, <strong>Excel (.xlsx, .xls)</strong> и <strong>.txt</strong> разбираются <strong>мгновенно и локально на вашем компьютере</strong> без отправки во внешние сервисы.
                </p>
                <span className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold shadow-xs">
                  Выбрать файл (.docx, .xlsx, .txt, .pdf, картинки)
                </span>
                <input
                  type="file"
                  ref={fileInputRef}
                  multiple
                  accept=".docx,.xlsx,.xls,.txt,.csv,.pdf,image/*"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </div>

              {/* Instant Demo Helpers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-600 text-white rounded-full">
                        Стальной панельный
                      </span>
                      <span className="text-xs font-bold text-slate-800">№ 01169</span>
                    </div>
                    <p className="text-[11px] text-slate-600 line-clamp-1">
                      AFULISE типа 22 500х500, 21 500х1000, 11 500х800 (п. 5.10 ГОСТ)
                    </p>
                  </div>
                  <button
                    onClick={handleLoadDemoSteelPanel}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
                  >
                    <span>Загрузить</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-600 text-white rounded-full">
                        Алюминий секционный
                      </span>
                      <span className="text-xs font-bold text-slate-800">№ 01202</span>
                    </div>
                    <p className="text-[11px] text-slate-600 line-clamp-1">
                      МИКТЕРМ A 500, ТЛ 500, О 500, А 350 (п. 5.11 ГОСТ)
                    </p>
                  </div>
                  <button
                    onClick={handleLoadDemoAluminum}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
                  >
                    <span>Загрузить</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {!isLoading && activeTab === 'text' && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Вставьте текст направления, акта отбора или результат OCR:
                  </label>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                    ⚡ Разбор происходит локально за 0.01 сек
                  </span>
                </div>
                <textarea
                  rows={11}
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  placeholder="В аккредитованную испытательную лабораторию «НИИ ИКСЭл»... НАПРАВЛЕНИЕ № 01169 от 10.08.2026... ОРГАН ПО СЕРТИФИКАЦИИ ПРОДУКЦИИ... Радиаторы отопления стальные панельные марки AFULISE типа 22 500х500... 3 шт."
                  className="w-full p-3 border border-slate-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-indigo-500 outline-none leading-relaxed"
                />
              </div>

              <div className="flex justify-between items-center gap-2">
                <span className="text-[11px] text-slate-500">
                  Вы можете скопировать текст прямо из Word, PDF или файла заявки (Ctrl+C / Ctrl+V).
                </span>
                <button
                  onClick={handleTextParse}
                  className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <Zap className="w-4 h-4 text-amber-300" />
                  <span>Разобрать локально без Gemini</span>
                </button>
              </div>
            </div>
          )}

          {!isLoading && activeTab === 'preview' && parsedData && (
            <div className="space-y-6">
              {/* Product Selector if multiple */}
              {parsedData.products && parsedData.products.length > 1 && (
                <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-indigo-600" />
                      В направлении найдено {parsedData.products.length} позиций продукции. Выберите объект для этого протокола:
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                    {parsedData.products.map((prod, idx) => {
                      const prodMatches = findMatchingExcelEntries(prod.name, registry, parsedData.referralNumber);
                      const prodExcel = prodMatches.length > 0 && prodMatches[0].score >= 35 ? prodMatches[0] : null;

                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            setSelectedProductIndex(idx);
                            setOverrideRadiatorType(null);
                          }}
                          className={`p-3 rounded-lg text-left text-xs border transition-all cursor-pointer ${
                            selectedProductIndex === idx
                              ? 'bg-indigo-600 text-white border-indigo-700 font-semibold shadow-xs'
                              : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold">Позиция #{prod.index || idx + 1}</span>
                            <div className="flex items-center gap-1">
                              {prodExcel && (
                                <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${selectedProductIndex === idx ? 'bg-emerald-500 text-slate-950' : 'bg-emerald-100 text-emerald-800'}`}>
                                  ID: {prodExcel.entry.sampleIds[0]}..
                                </span>
                              )}
                              <span className={`text-[10px] px-2 py-0.5 rounded-full ${selectedProductIndex === idx ? 'bg-indigo-800 text-indigo-100' : 'bg-slate-100 text-slate-600'}`}>
                                {prod.sampleCount || 3} {prod.unit || 'шт'}
                              </span>
                            </div>
                          </div>
                          <p className={`text-[11px] mt-1 line-clamp-2 ${selectedProductIndex === idx ? 'text-indigo-100' : 'text-slate-500'}`}>
                            {prod.name}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* RADIATOR TYPE SELECTOR & VERIFICATION CARD */}
              <div className="bg-gradient-to-br from-indigo-50/90 via-sky-50/50 to-white p-4 rounded-xl border border-indigo-200 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                      <Flame className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-wider">
                        Тип отопительного прибора и методика ГОСТ 31311-2022
                      </h4>
                      <p className="text-[11px] text-slate-600">
                        Определяет формулы, толщину стенки (п. 5.10 / 5.11), резьбовые калибры (G 1/2 / G 1) и шаблоны испытаний
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] px-2.5 py-1 bg-white border border-indigo-200 text-indigo-900 rounded-lg font-bold shadow-xs">
                    {overrideRadiatorType ? 'Выбран вручную' : 'Определен автоматически'}
                  </span>
                </div>

                {/* 5 Radiator Type Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-1">
                  {(Object.keys(RADIATOR_TYPES) as RadiatorType[]).map((typeKey) => {
                    const preset = RADIATOR_TYPES[typeKey];
                    const isSelected = activeRadiatorType === typeKey;

                    return (
                      <button
                        key={typeKey}
                        type="button"
                        onClick={() => setOverrideRadiatorType(typeKey)}
                        className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'bg-indigo-600 text-white border-indigo-700 shadow-md ring-2 ring-indigo-400/40'
                            : 'bg-white text-slate-700 hover:bg-indigo-50/60 border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                              {preset.name}
                            </span>
                            {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />}
                          </div>
                          <p className={`text-[10px] line-clamp-2 ${isSelected ? 'text-indigo-100' : 'text-slate-500'}`}>
                            {preset.standardClause}
                          </p>
                        </div>
                        <div className="mt-2 pt-1 border-t border-indigo-100/30 flex items-center justify-between text-[10px]">
                          <span className={isSelected ? 'text-indigo-200' : 'text-slate-400'}>Резьба:</span>
                          <span className={`font-mono font-bold ${isSelected ? 'text-white' : 'text-indigo-600'}`}>
                            {preset.threadSpec}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Extracted Fields Summary Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Referral & Certification Body */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <FileSearch className="w-3.5 h-3.5 text-indigo-600" />
                    Реквизиты направления и Заказчика
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="text-slate-500 block text-[11px]">Направление:</span>
                      <span className="font-semibold text-slate-800">
                        № {parsedData.referralNumber || '—'} от {parsedData.referralDate || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Орган по сертификации (Заказчик):</span>
                      <span className="font-semibold text-slate-800">
                        {parsedData.certificationBody?.name || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Аттестат аккредитации Заказчика:</span>
                      <span className="font-mono font-bold text-indigo-600">
                        {parsedData.certificationBody?.accreditationNumber || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Акт отбора проб:</span>
                      <span className="font-medium text-slate-800">
                        {parsedData.samplingActFull || `Акт № ${parsedData.samplingActNumber} от ${parsedData.samplingActDate}`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Laboratory & Manufacturer */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-indigo-600" />
                    Изготовитель и Лаборатория
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="text-slate-500 block text-[11px]">Изготовитель:</span>
                      <span className="font-semibold text-slate-800">
                        {parsedData.manufacturer || '—'}
                      </span>
                      <span className="text-[11px] text-slate-500 block mt-0.5 line-clamp-2">
                        {parsedData.manufacturerAddress}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Лаборатория:</span>
                      <span className="font-medium text-slate-800">
                        {parsedData.laboratory?.name || 'ИЛ «НИИ ИКСЭл»'} ({parsedData.laboratory?.accreditationNumber || 'RA.RU.21PP37'})
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Эксперт ОС:</span>
                      <span className="font-medium text-slate-800">
                        {parsedData.expertName || '—'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Selected Product Details & Excel ID Verification */}
              {parsedData.products[selectedProductIndex] && (() => {
                const currentProd = parsedData.products[selectedProductIndex];
                const matches = findMatchingExcelEntries(currentProd.name, registry, parsedData.referralNumber);
                const currentExcel = matches.length > 0 && matches[0].score >= 35 ? matches[0] : null;

                return (
                  <div className="bg-white p-4 rounded-xl border border-indigo-100 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Выбранный объект испытаний:
                      </h4>
                      {currentExcel && (
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-600" />
                          Синхронизировано с Excel ({currentExcel.score}%)
                        </span>
                      )}
                    </div>

                    <div className="p-3 bg-indigo-50/40 rounded-lg border border-indigo-100">
                      <span className="font-bold text-xs text-indigo-900 block">
                        {currentProd.name}
                      </span>
                      <div className="flex flex-wrap gap-4 mt-2 text-[11px] text-slate-600">
                        <span>Стандарт: <strong>{currentProd.standardDoc || 'ГОСТ 31311-2022'}</strong></span>
                        <span>Кол-во: <strong>{currentProd.sampleCount || 3} шт.</strong></span>
                        <span>Год изготовления: <strong>{currentProd.manufactureDate || '2026'}</strong></span>
                      </div>
                    </div>

                    {/* Excel ID Matcher Verification Box */}
                    {currentExcel ? (
                      <div className="p-3 bg-emerald-50/90 border border-emerald-300 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span className="text-xs font-bold text-emerald-950">
                              Соответствие найдено в Журнале Excel (Строка #{currentExcel.entry.rowIndex})
                            </span>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-200/80 px-2 py-0.5 rounded">
                            {currentExcel.entry.regNumber ? `Заявка: ${currentExcel.entry.regNumber}` : `Напр.: №${currentExcel.entry.referralNumber}`}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 border-t border-emerald-200/70 text-xs">
                          <div className="bg-white p-2 rounded-lg border border-emerald-200">
                            <span className="text-slate-500 block text-[10px] font-medium">ID образцов:</span>
                            <span className="font-mono font-bold text-emerald-800 text-xs">
                              {currentExcel.entry.sampleIds.join(' , ')}
                            </span>
                          </div>
                          <div className="bg-white p-2 rounded-lg border border-emerald-200">
                            <span className="text-slate-500 block text-[10px] font-medium">Номер протокола:</span>
                            <span className="font-mono font-bold text-indigo-700 text-xs">
                              № {currentExcel.entry.protocolNumber || '—'}
                            </span>
                          </div>
                          <div className="bg-white p-2 rounded-lg border border-emerald-200">
                            <span className="text-slate-500 block text-[10px] font-medium">Дата поступления:</span>
                            <span className="font-medium text-slate-800 text-xs">
                              {currentExcel.entry.acceptanceDate || parsedData.referralDate || '—'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between text-xs text-amber-900">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                          <span className="text-[11px]">
                            Для данной позиции нет точного совпадения в Excel. Будут созданы ID по номеру направления.
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Indicators */}
                    <div>
                      <span className="text-xs font-bold text-slate-700 block mb-1.5">
                        Контролируемые показатели ({currentProd.indicators?.length || 0} пунктов):
                      </span>
                      <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                        {currentProd.indicators?.map((ind, i) => (
                          <div key={i} className="text-[11px] text-slate-600 bg-slate-50 p-1.5 rounded flex items-start gap-2">
                            <span className="text-indigo-600 font-bold">•</span>
                            <span>{ind}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-xs font-medium cursor-pointer"
          >
            Отмена
          </button>

          {parsedData && (
            <button
              onClick={applyDataToProtocol}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs sm:text-sm font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Заполнить протокол данными из направления ({RADIATOR_TYPES[activeRadiatorType]?.name})</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

