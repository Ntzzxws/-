import React, { useState, useEffect } from 'react';
import { RadiatorType, TestProtocol, CustomPresetDefinition, CustomPresetIndicator } from '../types';
import {
  RADIATOR_TYPES,
  getDefaultPresetDefinitions,
  getCustomPresetDefinitions,
  saveCustomPresetDefinitions,
  resetCustomPresetDefinitions,
  getPresetProtocol,
} from '../data/radiatorPresets';
import {
  Sliders,
  Save,
  RotateCcw,
  Check,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  FileCode,
  Download,
  Upload,
  Sparkles,
  Layers,
  BookOpen,
  HelpCircle,
} from 'lucide-react';

interface PresetTemplateEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProtocol: TestProtocol;
  onApplyToCurrentProtocol: (updatedProtocol: TestProtocol) => void;
  onShowToast?: (msg: string) => void;
}

export const PresetTemplateEditorModal: React.FC<PresetTemplateEditorModalProps> = ({
  isOpen,
  onClose,
  currentProtocol,
  onApplyToCurrentProtocol,
  onShowToast,
}) => {
  const [presets, setPresets] = useState<CustomPresetDefinition[]>([]);
  const [selectedTypeId, setSelectedTypeId] = useState<RadiatorType>('aluminum_bimetal');
  const [activeTab, setActiveTab] = useState<'indicators' | 'meta' | 'passport'>('indicators');

  useEffect(() => {
    if (isOpen) {
      setPresets(getCustomPresetDefinitions());
      if (currentProtocol.radiatorType) {
        setSelectedTypeId(currentProtocol.radiatorType);
      }
    }
  }, [isOpen, currentProtocol.radiatorType]);

  if (!isOpen) return null;

  const currentPreset = presets.find((p) => p.typeId === selectedTypeId) || presets[0];

  const updateCurrentPreset = (updated: Partial<CustomPresetDefinition>) => {
    setPresets((prev) =>
      prev.map((p) => (p.typeId === selectedTypeId ? { ...p, ...updated } : p))
    );
  };

  const updateIndicator = (index: number, field: keyof CustomPresetIndicator, val: any) => {
    if (!currentPreset) return;
    const updated = [...currentPreset.indicators];
    updated[index] = { ...updated[index], [field]: val };
    updateCurrentPreset({ indicators: updated });
  };

  const addIndicator = () => {
    if (!currentPreset) return;
    const newInd: CustomPresetIndicator = {
      num: currentPreset.indicators.length + 1,
      parameter: 'Новый показатель испытаний',
      unit: '-',
      standard: 'ГОСТ 31311-2022',
      defaultResult: 'соответствует',
    };
    updateCurrentPreset({ indicators: [...currentPreset.indicators, newInd] });
  };

  const removeIndicator = (index: number) => {
    if (!currentPreset) return;
    const updated = currentPreset.indicators
      .filter((_, i) => i !== index)
      .map((ind, i) => ({ ...ind, num: i + 1 }));
    updateCurrentPreset({ indicators: updated });
  };

  const moveIndicator = (index: number, direction: 'up' | 'down') => {
    if (!currentPreset) return;
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= currentPreset.indicators.length) return;
    const updated = [...currentPreset.indicators];
    const temp = updated[index];
    updated[index] = updated[target];
    updated[target] = temp;
    const renumbered = updated.map((ind, i) => ({ ...ind, num: i + 1 }));
    updateCurrentPreset({ indicators: renumbered });
  };

  const handleSaveAll = () => {
    saveCustomPresetDefinitions(presets);
    if (onShowToast) {
      onShowToast('Шаблоны ГОСТ и показателей успешно сохранены!');
    } else {
      alert('Шаблоны ГОСТ и показателей успешно сохранены!');
    }
  };

  const handleApplyToActiveProtocol = () => {
    saveCustomPresetDefinitions(presets);
    const updated = getPresetProtocol(selectedTypeId, {
      protocolNumber: currentProtocol.protocolNumber,
      protocolDate: currentProtocol.protocolDate,
      labHeader: currentProtocol.labHeader,
      generalInfo: {
        ...currentProtocol.generalInfo,
        sampleName: currentProtocol.generalInfo.sampleName || getPresetProtocol(selectedTypeId).generalInfo.sampleName,
        reason: currentProtocol.generalInfo.reason,
        manufacturer: currentProtocol.generalInfo.manufacturer,
        customerInfo: currentProtocol.generalInfo.customerInfo,
      },
    });

    onApplyToCurrentProtocol(updated);
    if (onShowToast) {
      onShowToast(`Шаблон «${currentPreset?.shortName}» применен к текущему протоколу!`);
    }
    onClose();
  };

  const handleResetToDefault = () => {
    if (confirm(`Сбросить настройки для «${currentPreset?.name}» к исходным заводским ГОСТам?`)) {
      const defaults = getDefaultPresetDefinitions();
      const defaultCurrent = defaults.find((d) => d.typeId === selectedTypeId);
      if (defaultCurrent) {
        setPresets((prev) =>
          prev.map((p) => (p.typeId === selectedTypeId ? defaultCurrent : p))
        );
      }
    }
  };

  const exportTemplatesJson = () => {
    const jsonStr = JSON.stringify(presets, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `custom_gost_templates_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importTemplatesJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].typeId) {
          setPresets(parsed);
          saveCustomPresetDefinitions(parsed);
          alert('Шаблоны успешно импортированы из файла!');
        } else {
          alert('Неверный формат файла шаблонов.');
        }
      } catch (err) {
        alert('Ошибка при чтении JSON-файла.');
      }
    };
    reader.readAsText(file);
    if (e.target) e.target.value = '';
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-5xl w-full p-6 shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-4 border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold shadow-xs">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>Редактор отраслевых шаблонов и пунктов ГОСТ</span>
                <span className="text-[11px] px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded-full font-mono font-semibold">
                  ГОСТ 31311-2022
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                Настройте наименования показателей, пункты ГОСТа, единицы измерения и значения по умолчанию
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-lg font-bold p-1 rounded-lg hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        {/* Radiator Types Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-3 border-b border-slate-100 scrollbar-thin">
          {presets.map((preset) => {
            const isSelected = selectedTypeId === preset.typeId;
            return (
              <button
                key={preset.typeId}
                onClick={() => setSelectedTypeId(preset.typeId)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all flex items-center gap-2 ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-600/30'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Layers className={`w-3.5 h-3.5 ${isSelected ? 'text-indigo-200' : 'text-slate-500'}`} />
                <span>{preset.shortName}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                    isSelected ? 'bg-indigo-700/80 text-indigo-100' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {preset.indicators?.length || 0} пок.
                </span>
              </button>
            );
          })}
        </div>

        {/* Sub Navigation */}
        <div className="flex items-center justify-between mt-3 mb-2">
          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={() => setActiveTab('indicators')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'indicators'
                  ? 'bg-indigo-100 text-indigo-900 font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              1. Таблица показателей (10. Результаты)
            </button>
            <button
              onClick={() => setActiveTab('meta')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'meta'
                  ? 'bg-indigo-100 text-indigo-900 font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              2. Параметры типа и калибры
            </button>
            <button
              onClick={() => setActiveTab('passport')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'passport'
                  ? 'bg-indigo-100 text-indigo-900 font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              3. Пункты проверки паспорта (п. 11)
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetToDefault}
              className="text-xs text-rose-600 hover:text-rose-800 font-medium flex items-center gap-1 px-2.5 py-1 rounded hover:bg-rose-50"
              title="Сбросить шаблон к заводскому"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Сбросить к заводскому ГОСТ</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4 my-2">
          {currentPreset && activeTab === 'indicators' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="text-xs text-slate-700">
                  <span className="font-bold">Показатели испытаний для:</span> {currentPreset.name}
                </div>
                <button
                  onClick={addIndicator}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Добавить показатель</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {currentPreset.indicators.map((ind, idx) => (
                  <div
                    key={`ind-${idx}-${ind.num}`}
                    className="p-3 bg-white border border-slate-200 hover:border-slate-300 rounded-xl shadow-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1">
                        <span className="w-5 h-5 rounded-full bg-slate-800 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          value={ind.parameter}
                          onChange={(e) => updateIndicator(idx, 'parameter', e.target.value)}
                          placeholder="Наименование показателя..."
                          className="w-full font-semibold text-xs text-slate-900 border border-slate-200 rounded-md px-2.5 py-1 focus:ring-1 focus:ring-indigo-500 outline-none"
                        />
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => moveIndicator(idx, 'up')}
                          disabled={idx === 0}
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded hover:bg-slate-100"
                          title="Поднять"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => moveIndicator(idx, 'down')}
                          disabled={idx === currentPreset.indicators.length - 1}
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded hover:bg-slate-100"
                          title="Опустить"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => removeIndicator(idx)}
                          className="p-1 text-rose-500 hover:text-rose-700 rounded hover:bg-rose-50 ml-1"
                          title="Удалить показатель"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 border-t border-slate-100 text-xs">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                          Нормативный документ / Пункт ГОСТа
                        </label>
                        <input
                          type="text"
                          value={ind.standard}
                          onChange={(e) => updateIndicator(idx, 'standard', e.target.value)}
                          placeholder="ГОСТ 31311-2022 п. ..."
                          className="w-full text-xs border border-slate-200 rounded px-2 py-1 font-mono text-slate-700 focus:ring-1 focus:ring-indigo-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                          Единица измерения
                        </label>
                        <input
                          type="text"
                          value={ind.unit}
                          onChange={(e) => updateIndicator(idx, 'unit', e.target.value)}
                          placeholder="-, мм, Вт, МПа..."
                          className="w-full text-xs border border-slate-200 rounded px-2 py-1 text-slate-700 focus:ring-1 focus:ring-indigo-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                          Значение по умолчанию
                        </label>
                        <input
                          type="text"
                          value={ind.defaultResult || ''}
                          onChange={(e) => updateIndicator(idx, 'defaultResult', e.target.value)}
                          placeholder="соответствует / 1,75..."
                          className="w-full text-xs border border-slate-200 rounded px-2 py-1 text-slate-700 focus:ring-1 focus:ring-indigo-500 outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentPreset && activeTab === 'meta' && (
            <div className="space-y-4 bg-slate-50/70 p-5 rounded-2xl border border-slate-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Полное название типа прибора
                  </label>
                  <input
                    type="text"
                    value={currentPreset.name}
                    onChange={(e) => updateCurrentPreset({ name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Короткое название для карточки
                  </label>
                  <input
                    type="text"
                    value={currentPreset.shortName}
                    onChange={(e) => updateCurrentPreset({ shortName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Основной нормативный пункт ГОСТа (для шапки)
                  </label>
                  <input
                    type="text"
                    value={currentPreset.standardGost}
                    onChange={(e) => updateCurrentPreset({ standardGost: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white font-mono focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Калибр резьбы по умолчанию
                  </label>
                  <input
                    type="text"
                    value={currentPreset.defaultThreadGauge}
                    onChange={(e) => updateCurrentPreset({ defaultThreadGauge: e.target.value })}
                    placeholder="G 1, G 1/2, G 3/4..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white font-mono focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Описание толщины стенки / геометрии
                  </label>
                  <input
                    type="text"
                    value={currentPreset.wallThicknessDesc}
                    onChange={(e) => updateCurrentPreset({ wallThicknessDesc: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Краткое описание на карточке
                  </label>
                  <textarea
                    rows={2}
                    value={currentPreset.description}
                    onChange={(e) => updateCurrentPreset({ description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {currentPreset && activeTab === 'passport' && (
            <div className="space-y-3">
              <div className="text-xs text-slate-600 bg-blue-50 p-3 rounded-xl border border-blue-200">
                Пункты требований к маркировке и содержанию паспорта отопительного прибора согласно ГОСТ 31311-2022 (п. 5.19 / раздел 11).
              </div>

              <div className="space-y-2">
                {(currentPreset.passportItems || []).map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2 bg-white border border-slate-200 rounded-lg">
                    <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => {
                        const updated = [...(currentPreset.passportItems || [])];
                        updated[idx] = e.target.value;
                        updateCurrentPreset({ passportItems: updated });
                      }}
                      className="w-full text-xs px-2 py-1 border border-slate-200 rounded focus:ring-1 focus:ring-indigo-500 outline-none"
                    />
                    <button
                      onClick={() => {
                        const updated = (currentPreset.passportItems || []).filter((_, i) => i !== idx);
                        updateCurrentPreset({ passportItems: updated });
                      }}
                      className="text-rose-500 hover:text-rose-700 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                <button
                  onClick={() => {
                    const updated = [...(currentPreset.passportItems || []), '- новый пункт требований паспорта;'];
                    updateCurrentPreset({ passportItems: updated });
                  }}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Добавить пункт паспорта</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="border-t pt-4 border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={exportTemplatesJson}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-1.5"
              title="Экспорт настроенных шаблонов в файл"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span>Экспорт JSON</span>
            </button>

            <label className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-slate-600" />
              <span>Импорт JSON</span>
              <input type="file" accept=".json" onChange={importTemplatesJson} className="hidden" />
            </label>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
            >
              Закрыть
            </button>

            <button
              onClick={handleSaveAll}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Сохранить шаблон</span>
            </button>

            <button
              onClick={handleApplyToActiveProtocol}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Check className="w-4 h-4" />
              <span>Применить к открытому протоколу</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
