import React, { useState, useEffect } from 'react';
import { TestProtocol } from './types';
import { DEFAULT_PROTOCOL } from './data/sampleProtocol';
import { getPresetProtocol } from './data/radiatorPresets';
import { generateWordDocument, downloadWordProtocol } from './utils/docxGenerator';
import { AppHeader } from './components/AppHeader';
import { DocumentPreview } from './components/Preview/DocumentPreview';
import { GeneralInfoEditor } from './components/Editor/GeneralInfoEditor';
import { EquipmentEditor } from './components/Editor/EquipmentEditor';
import { ResultsEditor } from './components/Editor/ResultsEditor';
import { InterpretationsEditor } from './components/Editor/InterpretationsEditor';
import { NotesEditor } from './components/Editor/NotesEditor';
import { TemplatesModal } from './components/TemplatesModal';
import { ReferralUploadModal } from './components/ReferralUploadModal';
import { ExcelRegistryModal } from './components/ExcelRegistryModal';
import { PresetTemplateEditorModal } from './components/PresetTemplateEditorModal';
import {
  Building2,
  Wrench,
  ClipboardList,
  MessageSquare,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
  Maximize2,
  CheckCircle2,
  Download,
  FileCheck2,
  Info,
} from 'lucide-react';

const STORAGE_KEY = 'lab_test_protocol_data_v4';

export default function App() {
  const [protocol, setProtocol] = useState<TestProtocol>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.testResults?.rows) {
          parsed.testResults.rows = parsed.testResults.rows.map((r: any) => {
            let updated = { ...r };
            if (updated.parameter === 'Комплектность') {
              updated.parameter = 'Комплектность 3)';
            } else if (
              updated.parameter &&
              updated.parameter.includes('Номинальный тепловой поток') &&
              !updated.parameter.includes('4)') &&
              !updated.parameter.includes('⁴)')
            ) {
              updated.parameter = updated.parameter.replace(
                'Номинальный тепловой поток',
                'Номинальный тепловой поток 4)'
              );
            } else if (
              updated.parameter &&
              updated.parameter.includes('Класс покрытия') &&
              !updated.parameter.includes('5)') &&
              !updated.parameter.includes('⁵)')
            ) {
              updated.parameter = 'Класс покрытия 5)';
            }

            if (updated.num === 1 && updated.results) {
              const resMap: Record<string, string> = {};
              for (const [k, v] of Object.entries(updated.results)) {
                resMap[k] = v === 'соответствует' ? 'соответствует 2)' : (v as string);
              }
              updated.results = resMap;
            }
            return updated;
          });
        }

        const standardFootnotes = [
          '1) Идентификационный номер образца, присвоенный ИЛ «НИИ «ИКСЭл»',
          '2) См. Мнения и интерпретации п.11.1',
          '3) См. Мнения и интерпретации п.11.2',
          '4) См. Мнения и интерпретации п.11.3',
          '5) См. Мнения и интерпретации п.11.4',
        ];
        if (
          parsed.testResults &&
          (!parsed.testResults.footnotes || parsed.testResults.footnotes.length < 5)
        ) {
          parsed.testResults.footnotes = standardFootnotes;
        }

        if (parsed.radiatorType === 'aluminum_bimetal' && parsed.testResults?.rows) {
          parsed.testResults.rows = parsed.testResults.rows.map((r: any) => {
            if (r.parameter && (r.parameter.includes('Коллектора') || r.parameter.includes('Вертикального'))) {
              return {
                ...r,
                parameter: 'Толщина стенки',
                unit: 'мм',
                standard: 'ГОСТ 31311-2022 пп. 8.2, 5.11',
                results: Object.fromEntries(
                  Object.entries(r.results || {}).map(([k, v]) => [
                    k,
                    typeof v === 'string' && v.includes('\n') ? v.split('\n')[0] : (v || '1,75'),
                  ])
                ),
              };
            }
            return r;
          });
        }

        if (parsed.interpretations?.coatingTable?.rows) {
          const currentSamples = parsed.testResults?.samples || ['0607261-19', '0607261-21', '0607261-24'];
          const firstRow = parsed.interpretations.coatingTable.rows[0];
          if (firstRow && (!firstRow.subRows || firstRow.subRows.length === 0 || firstRow.parameter.includes('количество'))) {
            firstRow.parameter = 'Включения:';
            firstRow.method = '';
            const pluralRes: Record<string, string> = {};
            const dashRes: Record<string, string> = {};
            for (const s of currentSamples) {
              pluralRes[s] = 'отсутствуют';
              dashRes[s] = '-';
            }
            firstRow.results = pluralRes;
            firstRow.subRows = [
              {
                parameter: '- количество, шт./дм²',
                method: 'Визуальный контроль',
                results: { ...dashRes },
              },
              {
                parameter: '- размер, мм',
                method: 'Геометрические размеры',
                results: { ...dashRes },
              },
              {
                parameter: '- расстояния между включениями, мм',
                method: 'Геометрические размеры',
                results: { ...dashRes },
              },
            ];
          }

          // Ensure Потеки (row 3) and Штрихи (row 4) use 'отсутствуют' (plural)
          parsed.interpretations.coatingTable.rows.forEach((r: any) => {
            if (r.parameter === 'Потеки' || r.parameter === 'Штрихи') {
              for (const s of currentSamples) {
                if (r.results && r.results[s] === 'отсутствует') {
                  r.results[s] = 'отсутствуют';
                }
              }
            }
          });
        }

        // If saved data is incomplete (e.g. less than 20 equipment items), merge with full preset for this radiator type
        if (!parsed.equipment || parsed.equipment.length < 20 || !parsed.interpretations?.passportTable) {
          const fresh = getPresetProtocol(parsed.radiatorType || 'steel_tubular');
          return {
            ...fresh,
            ...parsed,
            equipment: fresh.equipment,
            testResults: {
              ...fresh.testResults,
              ...parsed.testResults,
              rows: parsed.testResults?.rows || fresh.testResults.rows,
            },
            interpretations: parsed.interpretations || fresh.interpretations,
          };
        }
        return parsed;
      }
    } catch (e) {
      console.error('Error loading saved protocol from localStorage:', e);
    }
    return DEFAULT_PROTOCOL;
  });

  const [activeTab, setActiveTab] = useState<
    'general' | 'equipment' | 'results' | 'interpretations' | 'notes'
  >('general');

  const [viewMode, setViewMode] = useState<'split' | 'editor' | 'preview'>('split');
  const [previewZoom, setPreviewZoom] = useState<number>(0.85);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [showTemplatesModal, setShowTemplatesModal] = useState<boolean>(false);
  const [showPresetEditorModal, setShowPresetEditorModal] = useState<boolean>(false);
  const [showReferralModal, setShowReferralModal] = useState<boolean>(false);
  const [showExcelRegistryModal, setShowExcelRegistryModal] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  // Auto-save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(protocol));
      const now = new Date();
      setLastSavedTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    } catch (e) {
      console.error('Failed to auto-save to localStorage:', e);
    }
  }, [protocol]);

  // Ensure active state consistency when radiator type is aluminum_bimetal
  useEffect(() => {
    if (protocol.radiatorType === 'aluminum_bimetal' && protocol.testResults?.rows) {
      const needsFix = protocol.testResults.rows.some(
        (r) => r.parameter && (r.parameter.includes('Коллектора') || r.parameter.includes('Вертикального'))
      );
      if (needsFix) {
        setProtocol((prev) => ({
          ...prev,
          testResults: {
            ...prev.testResults,
            rows: prev.testResults.rows.map((r) => {
              if (r.parameter && (r.parameter.includes('Коллектора') || r.parameter.includes('Вертикального'))) {
                return {
                  ...r,
                  parameter: 'Толщина стенки',
                  unit: 'мм',
                  standard: 'ГОСТ 31311-2022 пп. 8.2, 5.11',
                  results: Object.fromEntries(
                    Object.entries(r.results || {}).map(([k, v]) => [
                      k,
                      typeof v === 'string' && v.includes('\n') ? v.split('\n')[0] : (v || '1,75'),
                    ])
                  ),
                };
              }
              return r;
            }),
          },
        }));
      }
    }
  }, [protocol.radiatorType]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleExportDocx = async () => {
    try {
      setIsExporting(true);
      await downloadWordProtocol(protocol);
      showToast('Документ Word (.docx) успешно сформирован и загружен!');
    } catch (error) {
      console.error('Error generating Word document:', error);
      alert('Произошла ошибка при формировании документа Word. Проверьте консоль.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleApplyTemplate = (templateData: Partial<TestProtocol>) => {
    setProtocol((prev) => ({
      ...prev,
      ...templateData,
      id: `proto-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    }));
    showToast('Шаблон протокола успешно применен!');
  };

  const handleImportProtocol = (imported: TestProtocol) => {
    setProtocol(imported);
    showToast('Протокол успешно загружен из резервной копии!');
  };

  const tabs = [
    {
      id: 'general',
      label: 'Общие сведения',
      sublabel: 'Реквизиты и пп. 1-8',
      icon: Building2,
      badge: null,
    },
    {
      id: 'equipment',
      label: 'Средства измерений',
      sublabel: 'Раздел 9',
      icon: Wrench,
      badge: protocol.equipment.length,
    },
    {
      id: 'results',
      label: 'Результаты испытаний',
      sublabel: 'Раздел 10',
      icon: ClipboardList,
      badge: protocol.testResults.rows.length,
    },
    {
      id: 'interpretations',
      label: 'Маркировка и мнения',
      sublabel: 'Раздел 11',
      icon: MessageSquare,
      badge: protocol.interpretations.items.length,
    },
    {
      id: 'notes',
      label: 'Примечания и подписи',
      sublabel: 'Раздел 12',
      icon: ShieldCheck,
      badge: null,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col antialiased">
      {/* Top Header */}
      <AppHeader
        protocol={protocol}
        viewMode={viewMode}
        setViewMode={setViewMode}
        onExportDocx={handleExportDocx}
        isExporting={isExporting}
        onOpenTemplates={() => setShowTemplatesModal(true)}
        onOpenPresetEditor={() => setShowPresetEditorModal(true)}
        onOpenReferralModal={() => setShowReferralModal(true)}
        onOpenExcelRegistry={() => setShowExcelRegistryModal(true)}
        onSaveToStorage={() => showToast('Изменения сохранены!')}
        lastSavedTime={lastSavedTime}
      />

      {/* Quick Summary Notice */}
      <div className="bg-indigo-900 text-indigo-100 text-xs py-2 px-4 print:hidden shadow-inner">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>
              Шаблон: <strong>{protocol.title || 'Протокол испытаний'}</strong> | Аккредитация:{' '}
              <span className="font-mono">{protocol.labHeader.accreditationNumber}</span>
            </span>
          </div>
          <div className="flex items-center gap-4 text-indigo-200 text-[11px]">
            <span>Образцов: {protocol.testResults.samples.length}</span>
            <span>Приборов: {protocol.equipment.length}</span>
            <span>Показателей: {protocol.testResults.rows.length}</span>
            <button
              onClick={handleExportDocx}
              className="text-white hover:text-amber-300 font-semibold underline flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Экспорт DOCX
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 gap-6">
        {/* If in split view or editor view, show the editor tabs */}
        <div
          className={`grid gap-6 ${
            viewMode === 'split'
              ? 'lg:grid-cols-12'
              : viewMode === 'editor'
              ? 'grid-cols-1 max-w-4xl mx-auto w-full'
              : 'hidden'
          }`}
        >
          {/* Left / Main Editor Column */}
          <div className={viewMode === 'split' ? 'lg:col-span-6 space-y-4' : 'space-y-4'}>
            {/* Section Tab Bar */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-1.5 flex items-center gap-1 overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex-1 min-w-[120px] py-2 px-2.5 rounded-lg text-left transition-all cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5">
                        <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                        <span className="text-xs font-semibold truncate">{tab.label}</span>
                      </div>
                      {tab.badge !== null && (
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                            isActive ? 'bg-indigo-800 text-indigo-100' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {tab.badge}
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-[10px] mt-0.5 truncate ${
                        isActive ? 'text-indigo-100' : 'text-slate-400'
                      }`}
                    >
                      {tab.sublabel}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Editor Tab Content */}
            <div className="transition-all">
              {activeTab === 'general' && (
                <GeneralInfoEditor
                  protocol={protocol}
                  onChange={setProtocol}
                  onOpenReferralModal={() => setShowReferralModal(true)}
                  onOpenExcelRegistry={() => setShowExcelRegistryModal(true)}
                  onOpenPresetEditor={() => setShowPresetEditorModal(true)}
                  onShowToast={showToast}
                />
              )}
              {activeTab === 'equipment' && (
                <EquipmentEditor protocol={protocol} onChange={setProtocol} />
              )}
              {activeTab === 'results' && (
                <ResultsEditor protocol={protocol} onChange={setProtocol} />
              )}
              {activeTab === 'interpretations' && (
                <InterpretationsEditor protocol={protocol} onChange={setProtocol} />
              )}
              {activeTab === 'notes' && (
                <NotesEditor protocol={protocol} onChange={setProtocol} />
              )}
            </div>

            {/* Quick Next/Prev navigation buttons */}
            <div className="flex items-center justify-between pt-2">
              <button
                disabled={activeTab === 'general'}
                onClick={() => {
                  const idx = tabs.findIndex((t) => t.id === activeTab);
                  if (idx > 0) setActiveTab(tabs[idx - 1].id as any);
                }}
                className="px-4 py-2 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium cursor-pointer"
              >
                ← Предыдущий раздел
              </button>

              <button
                disabled={activeTab === 'notes'}
                onClick={() => {
                  const idx = tabs.findIndex((t) => t.id === activeTab);
                  if (idx < tabs.length - 1) setActiveTab(tabs[idx + 1].id as any);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-lg text-xs font-medium cursor-pointer"
              >
                Следующий раздел →
              </button>
            </div>
          </div>

          {/* Right Preview Column (in split view) */}
          {viewMode === 'split' && (
            <div className="lg:col-span-6 flex flex-col">
              <div className="sticky top-20 bg-slate-200/80 p-3 rounded-2xl border border-slate-300 flex flex-col max-h-[calc(100vh-6rem)]">
                {/* Preview Toolbar */}
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-300 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-slate-700">
                    <FileCheck2 className="w-4 h-4 text-indigo-600" />
                    <span>Предпросмотр бланка (ГОСТ / А4)</span>
                  </div>
                  <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-slate-300">
                    <button
                      onClick={() => setPreviewZoom((z) => Math.max(0.4, +(z - 0.1).toFixed(2)))}
                      className="p-0.5 hover:text-indigo-600 text-slate-600"
                      title="Уменьшить"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono text-[11px] px-1 text-slate-700">
                      {Math.round(previewZoom * 100)}%
                    </span>
                    <button
                      onClick={() => setPreviewZoom((z) => Math.min(1.2, +(z + 0.1).toFixed(2)))}
                      className="p-0.5 hover:text-indigo-600 text-slate-600"
                      title="Увеличить"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setPreviewZoom(0.85)}
                      className="p-0.5 hover:text-indigo-600 text-slate-600 ml-1"
                      title="Сбросить масштаб"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Scrollable Preview Paper */}
                <div className="overflow-auto flex-1 p-2 flex justify-center bg-slate-300/60 rounded-xl shadow-inner">
                  <DocumentPreview protocol={protocol} scale={previewZoom} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Full Preview View (when viewMode === 'preview') */}
        {viewMode === 'preview' && (
          <div className="w-full flex flex-col items-center">
            <div className="mb-4 flex items-center gap-3 bg-white p-2 px-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs font-semibold text-slate-600">Масштаб просмотра:</span>
              <button
                onClick={() => setPreviewZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)))}
                className="p-1 hover:bg-slate-100 rounded text-slate-700"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="font-mono text-xs font-bold text-slate-800">
                {Math.round(previewZoom * 100)}%
              </span>
              <button
                onClick={() => setPreviewZoom((z) => Math.min(1.3, +(z + 0.1).toFixed(2)))}
                className="p-1 hover:bg-slate-100 rounded text-slate-700"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPreviewZoom(1.0)}
                className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-medium"
              >
                100%
              </button>
              <button
                onClick={handleExportDocx}
                className="ml-4 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Скачать в Word (.docx)
              </button>
            </div>
            <div className="overflow-auto w-full flex justify-center p-4">
              <DocumentPreview protocol={protocol} scale={previewZoom} />
            </div>
          </div>
        )}
      </main>

      {/* Templates & Backup Modal */}
      <TemplatesModal
        isOpen={showTemplatesModal}
        onClose={() => setShowTemplatesModal(false)}
        onSelectTemplate={handleApplyTemplate}
        currentProtocol={protocol}
        onImportProtocol={handleImportProtocol}
        onOpenPresetEditor={() => setShowPresetEditorModal(true)}
      />

      {/* Preset / Template Editor Modal (GOST points, indicators, metadata) */}
      <PresetTemplateEditorModal
        isOpen={showPresetEditorModal}
        onClose={() => setShowPresetEditorModal(false)}
        currentProtocol={protocol}
        onApplyToCurrentProtocol={(updated) => {
          setProtocol(updated);
          showToast('Шаблон ГОСТ успешно применен к текущему протоколу!');
        }}
      />

      {/* Referral / Direction Upload & AI Extraction Modal */}
      <ReferralUploadModal
        isOpen={showReferralModal}
        onClose={() => setShowReferralModal(false)}
        currentProtocol={protocol}
        onApplyReferralData={(updated) => {
          setProtocol(updated);
          showToast('Данные направления успешно подтянуты в протокол!');
        }}
      />

      {/* Excel Registry & Sample ID Matcher Modal */}
      <ExcelRegistryModal
        isOpen={showExcelRegistryModal}
        onClose={() => setShowExcelRegistryModal(false)}
        currentProtocol={protocol}
        onApplyProtocol={(updated, msg) => {
          setProtocol(updated);
          showToast(msg || 'Данные и ID образцов из Excel успешно применены!');
        }}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs z-50 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
