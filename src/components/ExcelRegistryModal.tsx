import React, { useState, useRef, useEffect } from 'react';
import { ExcelRegistryEntry, TestProtocol } from '../types';
import {
  DEMO_EXCEL_REGISTRY,
  EXCEL_REGISTRY_STORAGE_KEY,
  parseExcelFile,
  parsePastedExcelText,
  applyExcelEntryToProtocol,
} from '../utils/excelRegistryParser';
import {
  FileSpreadsheet,
  Upload,
  Search,
  CheckCircle2,
  Sparkles,
  Plus,
  Trash2,
  Edit3,
  Copy,
  ArrowRight,
  RefreshCw,
  Layers,
  AlertCircle,
  FileCheck2,
  X,
  Database,
  SlidersHorizontal,
} from 'lucide-react';

interface ExcelRegistryModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProtocol: TestProtocol;
  onApplyProtocol: (updated: TestProtocol, message?: string) => void;
}

export const ExcelRegistryModal: React.FC<ExcelRegistryModalProps> = ({
  isOpen,
  onClose,
  currentProtocol,
  onApplyProtocol,
}) => {
  const [registry, setRegistry] = useState<ExcelRegistryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(EXCEL_REGISTRY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to load excel registry from localStorage:', e);
    }
    return DEMO_EXCEL_REGISTRY;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'table' | 'paste' | 'add'>('table');
  const [pasteText, setPasteText] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<ExcelRegistryEntry | null>(null);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<ExcelRegistryEntry>>({});

  // Options when applying
  const [applyOptions, setApplyOptions] = useState({
    updateSampleName: true,
    updateIds: true,
    updateProtocolNumber: true,
    updateDates: true,
    updateApplicant: true,
    updateReason: true,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-save registry
  useEffect(() => {
    try {
      localStorage.setItem(EXCEL_REGISTRY_STORAGE_KEY, JSON.stringify(registry));
    } catch (e) {
      console.error('Failed to save excel registry:', e);
    }
  }, [registry]);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsLoading(true);
      setErrorMessage(null);
      const { entries, sheetNames, totalRows } = await parseExcelFile(file);

      if (entries.length === 0) {
        setErrorMessage('Не удалось извлечь строки с образцами из файла. Проверьте структуру колонок.');
        return;
      }

      setRegistry(entries);
      setSuccessMessage(`Успешно загружено ${totalRows} строк образцов из листа «${sheetNames[0]}»!`);
      setActiveTab('table');
    } catch (err: any) {
      console.error('Excel parse error:', err);
      setErrorMessage(err.message || 'Ошибка при чтении Excel файла');
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePasteSubmit = () => {
    if (!pasteText.trim()) return;
    try {
      const parsed = parsePastedExcelText(pasteText);
      if (parsed.length === 0) {
        setErrorMessage('Не удалось распознать скопированные строки. Скопируйте таблицу из Excel и вставьте заново.');
        return;
      }
      setRegistry((prev) => [...parsed, ...prev]);
      setSuccessMessage(`Добавлено ${parsed.length} записей из буфера обмена!`);
      setPasteText('');
      setActiveTab('table');
    } catch (err: any) {
      setErrorMessage('Ошибка обработки текста из буфера');
    }
  };

  const handleResetToDemo = () => {
    if (window.confirm('Сбросить базу журнала к демонстрационному реестру (образцы МИКТЕРМ и AFULISE)?')) {
      setRegistry(DEMO_EXCEL_REGISTRY);
      setSuccessMessage('База реестра восстановлена к эталонным данным журнала!');
    }
  };

  const handleApply = (entry: ExcelRegistryEntry) => {
    const updated = applyExcelEntryToProtocol(currentProtocol, entry, {
      updateSampleName: applyOptions.updateSampleName,
      updateProtocolNumber: applyOptions.updateProtocolNumber,
      updateDates: applyOptions.updateDates,
      updateApplicant: applyOptions.updateApplicant,
      updateReason: applyOptions.updateReason,
    });

    onApplyProtocol(
      updated,
      `Привязаны ID образцов: ${entry.sampleIds.join(', ')} для модели «${entry.sampleName.substring(0, 45)}...»`
    );
    onClose();
  };

  const startEdit = (entry: ExcelRegistryEntry) => {
    setEditingEntryId(entry.id);
    setEditFormData({
      ...entry,
      sampleIdsStr: entry.sampleIds.join('\n'),
    } as any);
  };

  const saveEdit = () => {
    if (!editingEntryId) return;
    const rawIds = (editFormData as any).sampleIdsStr || '';
    const ids = rawIds
      .split(/[\r\n,;]+/)
      .map((s: string) => s.trim())
      .filter((s: string) => s.length > 0);

    setRegistry((prev) =>
      prev.map((item) =>
        item.id === editingEntryId
          ? {
              ...item,
              ...editFormData,
              sampleIds: ids.length > 0 ? ids : item.sampleIds,
            }
          : item
      )
    );
    setEditingEntryId(null);
    setEditFormData({});
    setSuccessMessage('Запись успешно обновлена!');
  };

  const deleteEntry = (id: string) => {
    if (window.confirm('Удалить запись из реестра?')) {
      setRegistry((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const filtered = registry.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.sampleName.toLowerCase().includes(q) ||
      item.sampleIds.some((id) => id.toLowerCase().includes(q)) ||
      (item.protocolNumber && item.protocolNumber.toLowerCase().includes(q)) ||
      (item.regNumber && item.regNumber.toLowerCase().includes(q)) ||
      (item.referralNumber && item.referralNumber.toLowerCase().includes(q)) ||
      (item.applicant && item.applicant.toLowerCase().includes(q))
    );
  });

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-6xl w-full shadow-2xl border border-slate-200 flex flex-col max-h-[92vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white p-5 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-emerald-300 shadow-inner">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
                  База данных и журнал заявок Excel
                </h2>
                <span className="px-2.5 py-0.5 bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-semibold rounded-full">
                  {registry.length} радиаторов в реестре
                </span>
              </div>
              <p className="text-xs text-emerald-100/80 mt-0.5">
                Автоматическая подтяжка идентификационных кодов (ID), номеров заявок, дат и протоколов по названию модели
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            title="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar & Subheader */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
          {/* Tabs */}
          <div className="flex items-center bg-slate-200/80 p-1 rounded-xl text-xs font-semibold gap-1">
            <button
              onClick={() => setActiveTab('table')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'table' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Реестр ({filtered.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('paste')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'paste' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Вставить из Excel</span>
            </button>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".xlsx,.xls,.csv"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              title="Загрузить свой файл журнала .xlsx или .xls"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{isLoading ? 'Чтение Excel...' : 'Загрузить файл Excel (.xlsx)'}</span>
            </button>
            <button
              onClick={handleResetToDemo}
              className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Восстановить пример таблицы из скриншота"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
              <span>Пример ГОСТ</span>
            </button>
          </div>
        </div>

        {/* Status Alerts */}
        {errorMessage && (
          <div className="mx-4 mt-3 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button onClick={() => setErrorMessage(null)} className="text-rose-600 font-bold">✕</button>
          </div>
        )}
        {successMessage && (
          <div className="mx-4 mt-3 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
            <button onClick={() => setSuccessMessage(null)} className="text-emerald-600 font-bold">✕</button>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeTab === 'paste' ? (
            /* Paste from Excel Tab */
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <Copy className="w-4 h-4 text-emerald-600" />
                  <span>Вставка строк напрямую из буфера обмена (Ctrl + V)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Выделите в вашей программе Excel / МойОфис нужные строки журнала (столбцы от A до J) и нажмите Ctrl+C, затем вставьте в поле ниже:
                </p>
              </div>

              <textarea
                rows={8}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder="Вставьте сюда ячейки из Excel (например: 08\10-3	10.08.2026	01169	«ИнтерТестСтрой+»	радиаторы отопления стальные панельные AFULISE тип 33...	10.08.2026	3	08\10-28 08\10-29 08\10-30	225\26)"
                className="w-full p-3 font-mono text-xs border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-slate-400">
                  Строки будут автоматически распознаны и добавлены в базу
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveTab('table')}
                    className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-semibold"
                  >
                    Отмена
                  </button>
                  <button
                    onClick={handlePasteSubmit}
                    disabled={!pasteText.trim()}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Распознать и сохранить в реестр</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Table & Search View */
            <div className="space-y-4">
              {/* Search Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Поиск по модели радиатора (AFULISE, МИКТЕРМ, тип 33), по ID (08\10-28), № протокола..."
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none shadow-xs font-medium"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Apply Settings popover toggles */}
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600 bg-slate-100 px-3 py-2 rounded-xl border border-slate-200">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
                  <span className="text-[11px]">Применять при выборе:</span>
                  <label className="flex items-center gap-1 cursor-pointer select-none text-[11px]">
                    <input
                      type="checkbox"
                      checked={applyOptions.updateProtocolNumber}
                      onChange={(e) => setApplyOptions({ ...applyOptions, updateProtocolNumber: e.target.checked })}
                      className="rounded text-emerald-600 h-3.5 w-3.5"
                    />
                    <span>№ Протокола</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer select-none text-[11px]">
                    <input
                      type="checkbox"
                      checked={applyOptions.updateDates}
                      onChange={(e) => setApplyOptions({ ...applyOptions, updateDates: e.target.checked })}
                      className="rounded text-emerald-600 h-3.5 w-3.5"
                    />
                    <span>Даты</span>
                  </label>
                </div>
              </div>

              {/* Table Container */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-100/90 text-slate-700 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-3 w-16 text-center">Рег. № (A)</th>
                        <th className="py-3 px-3 w-20">Дата (B)</th>
                        <th className="py-3 px-3 w-20">Направл. (C)</th>
                        <th className="py-3 px-3 w-32">Заявитель (D)</th>
                        <th className="py-3 px-4 min-w-[280px]">Наименование образца (пробы) (E)</th>
                        <th className="py-3 px-3 min-w-[130px] font-extrabold text-emerald-900 bg-emerald-50/70 border-x border-emerald-100">
                          Идент. код (ID) (H)
                        </th>
                        <th className="py-3 px-3 w-24 text-center">Протокол (I)</th>
                        <th className="py-3 px-3 w-36 text-right">Действие</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filtered.map((item, idx) => {
                        const isEditing = editingEntryId === item.id;
                        return (
                          <tr
                            key={item.id || idx}
                            className={`transition-colors hover:bg-slate-50/90 ${
                              isEditing ? 'bg-amber-50/60' : idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'
                            }`}
                          >
                            {/* Reg Number */}
                            <td className="py-2.5 px-3 text-center font-mono text-[11px] font-semibold text-slate-700 align-top">
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={editFormData.regNumber || ''}
                                  onChange={(e) => setEditFormData({ ...editFormData, regNumber: e.target.value })}
                                  className="w-full p-1 border rounded text-[11px]"
                                />
                              ) : (
                                item.regNumber || '—'
                              )}
                            </td>

                            {/* Receipt Date */}
                            <td className="py-2.5 px-3 text-slate-600 text-[11px] align-top whitespace-nowrap">
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={editFormData.receiptDate || ''}
                                  onChange={(e) => setEditFormData({ ...editFormData, receiptDate: e.target.value })}
                                  className="w-full p-1 border rounded text-[11px]"
                                />
                              ) : (
                                item.receiptDate || '—'
                              )}
                            </td>

                            {/* Referral Number */}
                            <td className="py-2.5 px-3 font-mono text-slate-700 text-[11px] align-top font-semibold">
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={editFormData.referralNumber || ''}
                                  onChange={(e) => setEditFormData({ ...editFormData, referralNumber: e.target.value })}
                                  className="w-full p-1 border rounded text-[11px]"
                                />
                              ) : (
                                item.referralNumber || '—'
                              )}
                            </td>

                            {/* Applicant */}
                            <td className="py-2.5 px-3 text-slate-700 text-[11px] align-top truncate max-w-[140px]" title={item.applicant}>
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={editFormData.applicant || ''}
                                  onChange={(e) => setEditFormData({ ...editFormData, applicant: e.target.value })}
                                  className="w-full p-1 border rounded text-[11px]"
                                />
                              ) : (
                                item.applicant || '—'
                              )}
                            </td>

                            {/* Sample Name */}
                            <td className="py-2.5 px-4 text-slate-900 font-medium text-xs align-top leading-relaxed">
                              {isEditing ? (
                                <textarea
                                  rows={2}
                                  value={editFormData.sampleName || ''}
                                  onChange={(e) => setEditFormData({ ...editFormData, sampleName: e.target.value })}
                                  className="w-full p-1.5 border rounded text-xs"
                                />
                              ) : (
                                <div>
                                  <div className="font-semibold text-slate-800">{item.sampleName}</div>
                                  <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-2">
                                    <span>Кол-во: {item.sampleCount || item.sampleIds.length || 3} шт.</span>
                                    {item.acceptanceDate && <span>Приемка: {item.acceptanceDate}</span>}
                                  </div>
                                </div>
                              )}
                            </td>

                            {/* Sample IDs Column */}
                            <td className="py-2.5 px-3 align-top bg-emerald-50/40 border-x border-emerald-100">
                              {isEditing ? (
                                <textarea
                                  rows={2}
                                  value={(editFormData as any).sampleIdsStr || ''}
                                  onChange={(e) => setEditFormData({ ...editFormData, sampleIdsStr: e.target.value } as any)}
                                  placeholder="ID через перенос строки или запятую"
                                  className="w-full p-1 border rounded text-[11px] font-mono"
                                />
                              ) : (
                                <div className="space-y-1">
                                  {item.sampleIds.map((id, sIdx) => (
                                    <div
                                      key={sIdx}
                                      className="inline-block mr-1 mb-0.5 px-2 py-0.5 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded font-mono font-bold text-[11px] shadow-2xs"
                                    >
                                      {id}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </td>

                            {/* Protocol Number */}
                            <td className="py-2.5 px-3 text-center align-top font-mono font-bold text-slate-800 text-[11px]">
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={editFormData.protocolNumber || ''}
                                  onChange={(e) => setEditFormData({ ...editFormData, protocolNumber: e.target.value })}
                                  className="w-full p-1 border rounded text-[11px]"
                                />
                              ) : (
                                <span className="px-2 py-0.5 bg-blue-50 text-blue-800 border border-blue-200 rounded">
                                  №{item.protocolNumber || '—'}
                                </span>
                              )}
                            </td>

                            {/* Actions */}
                            <td className="py-2.5 px-3 text-right align-top whitespace-nowrap">
                              {isEditing ? (
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    onClick={saveEdit}
                                    className="px-2.5 py-1 bg-emerald-600 text-white rounded text-[11px] font-semibold hover:bg-emerald-700"
                                  >
                                    Сохранить
                                  </button>
                                  <button
                                    onClick={() => setEditingEntryId(null)}
                                    className="px-2 py-1 bg-slate-200 text-slate-700 rounded text-[11px]"
                                  >
                                    ✕
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => startEdit(item)}
                                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded transition-colors"
                                    title="Редактировать запись"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => deleteEntry(item.id)}
                                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                                    title="Удалить строку"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleApply(item)}
                                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs flex items-center gap-1 shadow-xs transition-transform active:scale-95 cursor-pointer"
                                    title="Подставить эти ID и реквизиты в текущий протокол"
                                  >
                                    <span>Выбрать</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {filtered.length === 0 && (
                    <div className="text-center py-12 text-slate-500 space-y-2">
                      <FileSpreadsheet className="w-10 h-10 mx-auto text-slate-300" />
                      <p className="text-sm font-semibold text-slate-700">Ничего не найдено по запросу «{searchQuery}»</p>
                      <p className="text-xs text-slate-400">Проверьте поисковый запрос или загрузите другой файл Excel</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              При нажатии <strong>«Выбрать»</strong> все ID образцов автоматически заменяются во всех 8 страницах бланка Word (.docx) и таблицах.
            </span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-xl text-xs shadow-xs transition-colors cursor-pointer"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
};
