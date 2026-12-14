import React from 'react';
import { FileText, Download, Printer, Layout, Split, Eye, Edit3, Bookmark, Sparkles, Check, FileSpreadsheet, Sliders } from 'lucide-react';
import { TestProtocol } from '../types';

interface AppHeaderProps {
  protocol: TestProtocol;
  viewMode: 'split' | 'editor' | 'preview';
  setViewMode: (mode: 'split' | 'editor' | 'preview') => void;
  onExportDocx: () => void;
  isExporting: boolean;
  onOpenTemplates: () => void;
  onOpenPresetEditor?: () => void;
  onOpenReferralModal: () => void;
  onOpenExcelRegistry: () => void;
  onSaveToStorage: () => void;
  lastSavedTime: string | null;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  protocol,
  viewMode,
  setViewMode,
  onExportDocx,
  isExporting,
  onOpenTemplates,
  onOpenPresetEditor,
  onOpenReferralModal,
  onOpenExcelRegistry,
  onSaveToStorage,
  lastSavedTime,
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="h-10 px-2.5 py-1 bg-white border border-slate-200 rounded-xl flex items-center justify-center shadow-xs">
              <img src="/images/logo_niixl.png" alt="НИИ ИКСЭл" className="h-5 object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm sm:text-base leading-tight">
                  Генератор протоколов испытаний
                </span>
                <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded font-mono font-semibold">
                  ИЛ НИИ ИКСЭл
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate max-w-xs sm:max-w-md">
                Протокол №{protocol.protocolNumber || '—'} от {protocol.protocolDate || '—'}
              </p>
            </div>
          </div>

          {/* View mode buttons */}
          <div className="hidden md:flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => setViewMode('editor')}
              className={`px-3 py-1.5 rounded-md font-medium flex items-center gap-1.5 transition-all ${
                viewMode === 'editor'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Только редактор полей"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Редактор</span>
            </button>
            <button
              onClick={() => setViewMode('split')}
              className={`px-3 py-1.5 rounded-md font-medium flex items-center gap-1.5 transition-all ${
                viewMode === 'split'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Разделенный экран (Редактор + Предпросмотр)"
            >
              <Split className="w-3.5 h-3.5" />
              <span>Сплит-вид</span>
            </button>
            <button
              onClick={() => setViewMode('preview')}
              className={`px-3 py-1.5 rounded-md font-medium flex items-center gap-1.5 transition-all ${
                viewMode === 'preview'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Только итоговый бланк"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Бланк А4</span>
            </button>
          </div>

          {/* Actions: Export DOCX & Print */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenExcelRegistry}
              className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
              title="Открыть базу заявок и журнал радиаторов Excel для привязки ID"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span className="font-medium">Журнал Excel (ID)</span>
            </button>

            <button
              onClick={onOpenReferralModal}
              className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
              title="Загрузить направление или скан документа для автозаполнения"
            >
              <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
              <span className="font-medium">Импорт направления</span>
            </button>

            {onOpenPresetEditor && (
              <button
                onClick={onOpenPresetEditor}
                className="px-3 py-2 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-200"
                title="Редактировать пункты ГОСТ, параметры и шаблоны приборов"
              >
                <Sliders className="w-4 h-4 text-indigo-600" />
                <span className="hidden xl:inline">Шаблоны ГОСТ</span>
              </button>
            )}

            <button
              onClick={onOpenTemplates}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Выбрать отраслевой шаблон или резервную копию"
            >
              <Bookmark className="w-4 h-4 text-slate-600" />
              <span className="hidden lg:inline">Шаблоны</span>
            </button>

            <button
              onClick={handlePrint}
              className="p-2 sm:px-3 sm:py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Печать или сохранение в PDF"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              <span className="hidden sm:inline">Печать / PDF</span>
            </button>

            {/* Primary Action: Export to Word */}
            <button
              onClick={onExportDocx}
              disabled={isExporting}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 text-white rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              {isExporting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Формирование Word...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Скачать в Word (.docx)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
