import React, { useState, useEffect, useRef } from 'react';
import { TestProtocol, ExcelRegistryEntry } from '../../types';
import {
  DEMO_EXCEL_REGISTRY,
  EXCEL_REGISTRY_STORAGE_KEY,
  findMatchingExcelEntries,
  applyExcelEntryToProtocol,
  parseExcelFile,
} from '../../utils/excelRegistryParser';
import {
  FileSpreadsheet,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Upload,
  Search,
  Check,
  ChevronDown,
  Layers,
  Tag,
} from 'lucide-react';

interface ExcelMatchWidgetProps {
  protocol: TestProtocol;
  onChange: (updated: TestProtocol) => void;
  onOpenRegistryModal: () => void;
  onShowToast?: (msg: string) => void;
}

export const ExcelMatchWidget: React.FC<ExcelMatchWidgetProps> = ({
  protocol,
  onChange,
  onOpenRegistryModal,
  onShowToast,
}) => {
  const [registry, setRegistry] = useState<ExcelRegistryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(EXCEL_REGISTRY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return DEMO_EXCEL_REGISTRY;
  });

  const [showDropdown, setShowDropdown] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync registry from localStorage if updated elsewhere
  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const saved = localStorage.getItem(EXCEL_REGISTRY_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) setRegistry(parsed);
        }
      } catch (e) {}
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const sampleName = protocol.generalInfo.sampleName || '';
  const currentSamples = protocol.testResults.samples || [];

  // Extract potential referral number from protocol reason/samplingAct/number
  const referralMatch = (protocol.generalInfo.reason || '').match(/№\s*([0-9A-Za-z\/\-_]+)/i) ||
                        (protocol.generalInfo.samplingAct || '').match(/№?\s*([0-9A-Za-z\/\-_]+)/i);
  const refNumHint = referralMatch ? referralMatch[1] : undefined;

  // Find candidate matches based on current sample name and referral number
  const matches = findMatchingExcelEntries(sampleName, registry, refNumHint);
  const topMatch = matches.length > 0 ? matches[0] : null;

  // Check if current protocol already has the top match's IDs
  const isAlreadyApplied =
    topMatch &&
    topMatch.entry.sampleIds.length > 0 &&
    topMatch.entry.sampleIds.every((id) => currentSamples.includes(id));

  const handleApplyEntry = (entry: ExcelRegistryEntry) => {
    const updated = applyExcelEntryToProtocol(protocol, entry, {
      updateSampleName: false, // Keep user's exact title or adjust
      updateProtocolNumber: !!entry.protocolNumber,
      updateDates: true,
      updateApplicant: false,
      updateReason: false,
    });

    onChange(updated);
    setShowDropdown(false);
    if (onShowToast) {
      onShowToast(`ID радиатора успешно привязаны: ${entry.sampleIds.join(', ')}`);
    }
  };

  const handleQuickUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const { entries, totalRows } = await parseExcelFile(file);
      if (entries.length > 0) {
        setRegistry(entries);
        localStorage.setItem(EXCEL_REGISTRY_STORAGE_KEY, JSON.stringify(entries));
        if (onShowToast) {
          onShowToast(`Загружен Excel журнал (${totalRows} записей)!`);
        }
      }
    } catch (err: any) {
      alert(err.message || 'Ошибка чтения Excel');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="mt-2.5 bg-gradient-to-br from-emerald-950/40 via-slate-900/40 to-slate-900/60 p-3.5 rounded-xl border border-emerald-500/30 text-xs text-slate-200">
      {/* Header bar of the widget */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
            <FileSpreadsheet className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="font-bold text-slate-100 flex items-center gap-1.5">
              <span>Автоподтяжка ID из Excel</span>
              <span className="text-[10px] font-normal px-1.5 py-0.2 bg-emerald-500/20 text-emerald-300 rounded border border-emerald-500/30">
                {registry.length} в базе
              </span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleQuickUpload}
            accept=".xlsx,.xls,.csv"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
            title="Загрузить свой файл журнала .xlsx"
          >
            <Upload className="w-3 h-3 text-emerald-400" />
            <span>{isUploading ? 'Загрузка...' : 'Загрузить Excel'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenRegistryModal}
            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-3 h-3" />
            <span>Открыть журнал Excel &rarr;</span>
          </button>
        </div>
      </div>

      {/* Active sample IDs in protocol */}
      <div className="mt-2.5 flex items-center justify-between gap-2 flex-wrap text-[11px]">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-slate-400 font-medium flex items-center gap-1">
            <Tag className="w-3 h-3 text-emerald-400" />
            Текущие ID в протоколе:
          </span>
          {currentSamples.map((id, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 bg-emerald-950/80 text-emerald-200 border border-emerald-500/40 rounded font-mono font-bold text-[11px]"
            >
              {id}
            </span>
          ))}
        </div>
        {topMatch && !isAlreadyApplied && (
          <span className="text-amber-300 font-semibold text-[10px] flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            Найдено совпадение в Excel ({topMatch.score}%)
          </span>
        )}
      </div>

      {/* Suggested match card */}
      {topMatch && topMatch.score >= 35 && (
        <div
          className={`mt-2.5 p-3 rounded-lg border transition-all ${
            isAlreadyApplied
              ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
              : 'bg-emerald-900/30 border-emerald-400/50 text-slate-100 shadow-sm'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5">
                {isAlreadyApplied ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
                )}
                <span className="font-bold text-xs text-white">
                  {isAlreadyApplied ? 'ID синхронизированы с Excel:' : 'Найдено соответствие в журнале Excel:'}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 font-medium mt-0.5 line-clamp-1">
                {topMatch.entry.sampleName}
              </p>
              <div className="mt-1 flex items-center gap-2 flex-wrap text-[10px] text-emerald-300">
                <span>
                  ID в Excel:{' '}
                  <strong className="font-mono text-emerald-200">
                    {topMatch.entry.sampleIds.join(' , ')}
                  </strong>
                </span>
                {topMatch.entry.protocolNumber && (
                  <span>
                    | Протокол №: <strong className="text-white font-mono">{topMatch.entry.protocolNumber}</strong>
                  </span>
                )}
                {topMatch.entry.regNumber && (
                  <span>
                    | Заявка: <strong className="text-white">{topMatch.entry.regNumber}</strong>
                  </span>
                )}
              </div>
            </div>

            {!isAlreadyApplied && (
              <button
                type="button"
                onClick={() => handleApplyEntry(topMatch.entry)}
                className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-md transition-all shrink-0 cursor-pointer"
              >
                <span>Подтянуть эти ID</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Quick selection pills for other matches */}
      {matches.length > 1 && (
        <div className="mt-2.5 pt-2 border-t border-white/5 flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] text-slate-400">Другие варианты из Excel:</span>
          {matches.slice(1, 4).map((m, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleApplyEntry(m.entry)}
              className="text-[10px] px-2 py-0.5 bg-slate-800/80 hover:bg-emerald-950 hover:text-emerald-300 text-slate-300 rounded border border-slate-700 hover:border-emerald-500/40 transition-colors truncate max-w-[200px]"
              title={`${m.entry.sampleName} -> ID: ${m.entry.sampleIds.join(', ')}`}
            >
              + {m.entry.sampleName.split(' ')[0]} {m.entry.sampleIds.join(', ')}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
