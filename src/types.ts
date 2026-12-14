export interface LabHeaderInfo {
  labOrgName: string;
  labOrgShortName: string;
  legalAddress: string;
  labActivityAddress: string;
  contacts: string;
  accreditationNumber: string;
  logoUrl?: string;
  logoBase64?: string;
  accreditationMarkBase64?: string;
  approverPosition: string;
  approverOrg: string;
  approverName: string;
  approvalDate?: string;
  includeStamp: boolean;
  stampBase64?: string;
}

export interface GeneralInfo {
  labActivityPlace: string;
  sampleName: string;
  reason: string;
  manufacturer: string;
  customerInfo: string;
  samplingAct: string;
  sampleReceiptDate: string;
  testingPeriod: string;
}

export interface EquipmentItem {
  id: string;
  num: number;
  name: string;
  parameter: string;
  range: string;
  accuracy: string;
  verificationInfo: string;
}

export interface TestResultRow {
  id: string;
  num: number;
  parameter: string;
  unit: string;
  results: Record<string, string>; // sampleId -> value
  standard: string;
}

export interface TestResultsSection {
  legend: string;
  samples: string[]; // List of sample IDs e.g. ["ID 08/03-7", "ID 08/03-8", "ID 08/03-9"]
  rows: TestResultRow[];
  footnotes: string[];
}

export type RadiatorType =
  | 'aluminum_bimetal'
  | 'steel_tubular'
  | 'steel_panel'
  | 'cast_iron'
  | 'convector';

export interface ChecklistItem {
  id: string;
  num: number;
  section: string;
  checks: Record<string, string>; // sampleId -> 'V' | '---' | string
}

export interface ThermalCalculationData {
  exponentN: number; // e.g. 1.28
  flowDt70: number; // 1215.78
  flowDt50: number; // 782.90
  flowDt35: number; // 501.09
  radiationShareS: number; // 0.3 or 0.05
  atmCorrectionFb: number; // 1.0 or 1.016
  correctedDt70: number;
  correctedDt50: number;
  correctedDt35: number;
  nominalFlowQ0: number; // 1212 or 1029
  nominalFlowPerSection?: number; // 101 or 124
  passportFlowDt70: number; // 102
  deviationPercent: number; // -1.0
  equationFormula: string; // "Qi = 1211,7x(ΔTi / 70)^1,28"
}

export interface CoatingQualitySubRow {
  parameter: string;
  method: string;
  results: Record<string, string>; // sampleId -> value
}

export interface CoatingQualityRow {
  id: string;
  num: number;
  parameter: string;
  method: string;
  results: Record<string, string>; // sampleId -> value
  subRows?: CoatingQualitySubRow[];
}

export interface InterpretationsSection {
  sectionNumber: string; // e.g. "11.1"
  title: string; // e.g. "Отопительные приборы должны иметь следующую маркировку:"
  legend: string; // e.g. "Таблица 1\nНаличие содержимого - V ; отсутствие - ---"
  items: ChecklistItem[];
  additionalText?: string;
  specialStatements?: string[]; // e.g. 11.1, 11.1.1, 11.1.2, 11.1.3
  passportTable?: {
    enabled: boolean;
    title: string;
    items: ChecklistItem[];
  };
  manualTable?: {
    enabled: boolean;
    title: string;
    items: ChecklistItem[];
  };
  thermalTable?: {
    enabled: boolean;
    title: string;
    data: ThermalCalculationData;
  };
  coatingTable?: {
    enabled: boolean;
    title: string;
    conclusion: string; // e.g. "В соответствии с ГОСТ 35094-2024 п.5.1 Таблица 2 покрытие соответствует IV классу"
    rows: CoatingQualityRow[];
  };
}

export interface PhotoItem {
  id: string;
  title: string; // e.g. "фото.1 маркировка образца"
  subtitle?: string; // e.g. "11.2. Толщина стенки:"
  imageBase64: string;
  description?: string;
}

export interface NotesSection {
  notes: string[];
  endText: string;
  engineerPosition?: string;
  engineerName?: string;
  includeEngineerSignature?: boolean;
}

export interface ReferralProduct {
  index: number;
  name: string;
  unit: string;
  sampleCount: number;
  manufactureDate?: string;
  standardDoc?: string;
  indicators?: string[];
  detectedType?: RadiatorType;
}

export interface ReferralParsedData {
  referralNumber?: string;
  referralDate?: string;
  certificationBody?: {
    name?: string;
    address?: string;
    phone?: string;
    email?: string;
    accreditationNumber?: string;
  };
  laboratory?: {
    name?: string;
    accreditationNumber?: string;
    address?: string;
  };
  samplingActNumber?: string;
  samplingActDate?: string;
  samplingActFull?: string;
  manufacturer?: string;
  manufacturerAddress?: string;
  expertName?: string;
  additionalInfo?: string;
  products: ReferralProduct[];
}

export interface ExcelRegistryEntry {
  id: string;
  regNumber?: string; // Регистрационный (внутренний) номер заявки (например 08\10-3)
  receiptDate?: string; // Дата поступления заявки/направления (например 10.08.2026)
  referralNumber?: string; // Номер направления на испытания (например 01169)
  applicant?: string; // Наименование заявителя (например «ИнтерТестСтрой+»)
  sampleName: string; // Наименование образца (пробы)
  acceptanceDate?: string; // Дата приемки образца
  sampleCount?: number; // Количество образцов (проб), поступивших в ИЛ
  sampleIds: string[]; // Идентификационные коды (ID) образцов (например ["08\\10-28", "08\\10-29", "08\\10-30"])
  protocolNumber?: string; // Номер протокола испытаний (например 225\26)
  protocolIssueDate?: string; // Дата выдачи протокола испытаний
  sheetName?: string;
  rowIndex?: number;
}

export interface TestProtocol {
  id: string;
  radiatorType: RadiatorType;
  title: string;
  protocolNumber: string;
  protocolDate: string;
  labHeader: LabHeaderInfo;
  generalInfo: GeneralInfo;
  equipment: EquipmentItem[];
  testResults: TestResultsSection;
  interpretations: InterpretationsSection;
  photos: PhotoItem[];
  notesSection: NotesSection;
  updatedAt: string;
}

export interface CustomPresetIndicator {
  num: number;
  parameter: string;
  unit: string;
  standard: string;
  defaultResult?: string;
}

export interface CustomPresetDefinition {
  typeId: RadiatorType;
  name: string;
  shortName: string;
  badge: string;
  description: string;
  standardGost: string;
  defaultThreadGauge: string;
  wallThicknessDesc: string;
  indicators: CustomPresetIndicator[];
  passportItems?: string[];
  conclusionTemplate?: string;
}


