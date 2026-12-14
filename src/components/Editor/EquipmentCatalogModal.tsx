import React, { useState, useEffect } from 'react';
import { EquipmentPreset, loadCustomEquipmentPresets, saveCustomEquipmentPresets, resetEquipmentPresetsToDefault } from '../../data/equipmentPresets';
import { EquipmentItem } from '../../types';
import { 
  BookOpen, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Copy, 
  RotateCcw, 
  Check, 
  X, 
  Sliders, 
  Save, 
  CheckCircle2, 
  Sparkles,
  Layers,
  HelpCircle
} from 'lucide-react';

interface EquipmentCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddToProtocol: (preset: EquipmentPreset | Omit<EquipmentItem, 'id' | 'num'>) => void;
}

const CATEGORIES = [
  { id: 'all', label: 'Все приборы' },
  { id: 'pressure', label: 'Давление и стенды' },
  { id: 'geometry', label: 'Геометрия и калибры' },
  { id: 'temperature', label: 'Температура и тепло' },
  { id: 'electrical', label: 'Электрика и расход' },
  { id: 'general', label: 'Общие СИ' },
  { id: 'custom', label: 'Мои приборы' },
];

const PARAMETER_SUGGESTIONS = [
  'Давление',
  'Температура',
  'Геометрические размеры',
  'Толщина стенки',
  'Контроль трубной цилиндрической резьбы по ГОСТ 6357-81',
  'Линейные размеры',
  'Тепловой поток',
  'Расход',
  'Измерение интервалов времени',
  'Освещенность',
  'Масса',
  'Атмосферное давление',
  'Напряжение Сила тока Мощность',
];

export const EquipmentCatalogModal: React.FC<EquipmentCatalogModalProps> = ({
  isOpen,
  onClose,
  onAddToProtocol,
}) => {
  const [presets, setPresets] = useState<EquipmentPreset[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [editingPresetId, setEditingPresetId] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<EquipmentPreset | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Load presets on open
  useEffect(() => {
    if (isOpen) {
      const loaded = loadCustomEquipmentPresets();
      setPresets(loaded);
      setEditingPresetId(null);
      setEditFormData(null);
      setIsCreatingNew(false);
    }
  }, [isOpen]);

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => {
      setSuccessToast(null);
    }, 2800);
  };

  if (!isOpen) return null;

  const handleStartEdit = (preset: EquipmentPreset) => {
    setEditingPresetId(preset.id);
    setEditFormData({ ...preset });
    setIsCreatingNew(false);
  };

  const handleStartCreate = () => {
    const newPreset: EquipmentPreset = {
      id: `custom-eq-${Date.now()}`,
      name: '',
      parameter: '',
      range: '',
      accuracy: '',
      verificationInfo: '',
      category: 'custom',
    };
    setEditFormData(newPreset);
    setEditingPresetId(newPreset.id);
    setIsCreatingNew(true);
  };

  const handleCancelEdit = () => {
    setEditingPresetId(null);
    setEditFormData(null);
    setIsCreatingNew(false);
  };

  const handleSaveEdit = (andAddToProtocol: boolean = false) => {
    if (!editFormData) return;
    if (!editFormData.name.trim()) {
      alert('Укажите наименование средства измерений');
      return;
    }

    let updatedList: EquipmentPreset[];
    if (isCreatingNew) {
      updatedList = [editFormData, ...presets];
    } else {
      updatedList = presets.map((p) => (p.id === editFormData.id ? editFormData : p));
    }

    setPresets(updatedList);
    saveCustomEquipmentPresets(updatedList);
    showToast(isCreatingNew ? 'Прибор успешно добавлен в каталог' : 'Изменения в каталоге сохранены');

    if (andAddToProtocol) {
      onAddToProtocol(editFormData);
      showToast('Прибор сохранен и добавлен в протокол');
    }

    setEditingPresetId(null);
    setEditFormData(null);
    setIsCreatingNew(false);
  };

  const handleDuplicate = (preset: EquipmentPreset) => {
    const copy: EquipmentPreset = {
      ...preset,
      id: `copy-${Date.now()}`,
      name: `${preset.name} (копия)`,
      category: 'custom',
    };
    const updated = [copy, ...presets];
    setPresets(updated);
    saveCustomEquipmentPresets(updated);
    setEditingPresetId(copy.id);
    setEditFormData(copy);
    showToast('Создана копия для редактирования');
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Удалить «${name.split('\n')[0]}» из каталога?`)) {
      const updated = presets.filter((p) => p.id !== id);
      setPresets(updated);
      saveCustomEquipmentPresets(updated);
      if (editingPresetId === id) {
        handleCancelEdit();
      }
      showToast('Прибор удален из каталога');
    }
  };

  const handleResetToDefaults = () => {
    if (window.confirm('Сбросить весь каталог к исходному эталонному списку приборов ГОСТ? Все пользовательские изменения будут сброшены.')) {
      const defaults = resetEquipmentPresetsToDefault();
      setPresets(defaults);
      handleCancelEdit();
      showToast('Каталог сброшен к эталонным настройкам');
    }
  };

  // Filter list
  const filteredPresets = presets.filter((p) => {
    // Category match
    if (selectedCategory !== 'all') {
      if (selectedCategory === 'custom') {
        if (p.category !== 'custom' && !p.id.startsWith('custom-') && !p.id.startsWith('copy-')) return false;
      } else if (p.category !== selectedCategory) {
        return false;
      }
    }

    // Search term match
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      p.name.toLowerCase().includes(term) ||
      p.parameter.toLowerCase().includes(term) ||
      p.range.toLowerCase().includes(term) ||
      p.accuracy.toLowerCase().includes(term) ||
      p.verificationInfo.toLowerCase().includes(term)
    );
  });

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 text-indigo-700 rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-800">Каталог типовых средств измерений</h3>
                <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-full text-xs font-semibold">
                  {presets.length} приборов
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Редактируйте параметры, номера свидетельств, добавляйте новые приборы и вставляйте их в раздел 9 протокола.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 p-2 rounded-lg transition-colors"
            title="Закрыть каталог"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Toast */}
        {successToast && (
          <div className="bg-emerald-600 text-white text-xs px-4 py-2 font-medium flex items-center justify-center gap-2 shadow-inner animate-in slide-in-from-top duration-150">
            <CheckCircle2 className="w-4 h-4" />
            <span>{successToast}</span>
          </div>
        )}

        {/* Toolbar: Search, Category Tabs, Add Button */}
        <div className="p-4 border-b border-slate-100 bg-white space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Поиск по названию, зав./инв. номеру, параметру, свидетельству..."
                className="w-full pl-9 pr-8 py-2 bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleStartCreate}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>+ Новый прибор в каталог</span>
              </button>

              <button
                onClick={handleResetToDefaults}
                className="px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors"
                title="Сбросить все приборы к исходным эталонным ГОСТ"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Сброс ГОСТ</span>
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              const count = cat.id === 'all'
                ? presets.length
                : cat.id === 'custom'
                ? presets.filter((p) => p.category === 'custom' || p.id.startsWith('custom-') || p.id.startsWith('copy-')).length
                : presets.filter((p) => p.category === cat.id).length;

              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1 rounded-lg font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200/70 text-slate-600'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isActive ? 'bg-indigo-500 text-white' : 'bg-slate-200 text-slate-600'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Body: Presets List or Active Editor */}
        <div className="overflow-y-auto flex-1 p-4 space-y-3 bg-slate-50/50">
          {/* New Item Form at Top if creating */}
          {isCreatingNew && editFormData && (
            <div className="p-4 bg-indigo-50/50 border-2 border-indigo-500 rounded-xl shadow-md space-y-3 animate-in fade-in duration-150">
              <div className="flex items-center justify-between border-b border-indigo-200/60 pb-2">
                <div className="flex items-center gap-2 text-indigo-900 font-bold text-xs">
                  <Plus className="w-4 h-4 text-indigo-600" />
                  <span>Создание нового средства измерений</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleSaveEdit(false)}
                    className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-semibold flex items-center gap-1"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Сохранить в каталог</span>
                  </button>
                  <button
                    onClick={() => handleSaveEdit(true)}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-semibold flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Сохранить и вставить в протокол</span>
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="px-2 py-1 text-slate-500 hover:bg-slate-200 rounded-md text-xs"
                  >
                    Отмена
                  </button>
                </div>
              </div>

              {/* Form Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                <div className="lg:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Наименование оборудования, марка, зав. №, инв. № *
                  </label>
                  <textarea
                    rows={2}
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    placeholder="Например: Манометрический стенд Инв.№03002 или Термометр биметаллический БТ-52.211 зав. № 3515887, инв. № 02083"
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Категория в каталоге
                  </label>
                  <select
                    value={editFormData.category || 'general'}
                    onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value as any })}
                    className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-xs outline-none"
                  >
                    <option value="pressure">Давление и стенды</option>
                    <option value="geometry">Геометрия и калибры</option>
                    <option value="temperature">Температура и тепло</option>
                    <option value="electrical">Электрика и расход</option>
                    <option value="general">Общие СИ</option>
                    <option value="custom">Пользовательский прибор</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Измеряемая величина / Параметр
                  </label>
                  <input
                    type="text"
                    value={editFormData.parameter}
                    onChange={(e) => setEditFormData({ ...editFormData, parameter: e.target.value })}
                    placeholder="Давление / Температура / Геометрические размеры..."
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                  {/* Quick parameter tag selector */}
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {PARAMETER_SUGGESTIONS.slice(0, 5).map((param) => (
                      <button
                        key={param}
                        type="button"
                        onClick={() => setEditFormData({ ...editFormData, parameter: param })}
                        className="text-[10px] px-1.5 py-0.5 bg-white hover:bg-indigo-100 text-slate-600 rounded border border-slate-200"
                      >
                        {param}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Диапазон измеряемых величин
                  </label>
                  <input
                    type="text"
                    value={editFormData.range}
                    onChange={(e) => setEditFormData({ ...editFormData, range: e.target.value })}
                    placeholder="От 0 до 250 кгс/см2 / (-30 … +70)°C / 0-150 мм"
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Класс точности / погрешность
                  </label>
                  <input
                    type="text"
                    value={editFormData.accuracy}
                    onChange={(e) => setEditFormData({ ...editFormData, accuracy: e.target.value })}
                    placeholder="Класс точности 0,25 / ±0,02 мм / 1 класс, ±2 мкм"
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div className="md:col-span-2 lg:col-span-3">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Данные о поверке / калибровке / аттестации (№ свидетельства, кем выдан, срок)
                  </label>
                  <textarea
                    rows={2}
                    value={editFormData.verificationInfo}
                    onChange={(e) => setEditFormData({ ...editFormData, verificationInfo: e.target.value })}
                    placeholder="СП №С-ДЛЮ/23-12-2025/491598580 от 23.12.25 ЗАО «РОСМА». Дата след. Поверки 26.11.2028"
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Cards List */}
          {filteredPresets.map((preset) => {
            const isEditing = editingPresetId === preset.id;

            if (isEditing && editFormData) {
              // INLINE EDIT MODE FOR EXISTING CARD
              return (
                <div
                  key={preset.id}
                  className="p-4 bg-indigo-50/40 border-2 border-indigo-500 rounded-xl shadow-md space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-indigo-200 pb-2">
                    <div className="flex items-center gap-2 text-indigo-900 font-bold text-xs">
                      <Edit3 className="w-4 h-4 text-indigo-600" />
                      <span>Редактирование прибора в каталоге</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleSaveEdit(false)}
                        className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Сохранить в каталог</span>
                      </button>
                      <button
                        onClick={() => handleSaveEdit(true)}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Сохранить и вставить в протокол</span>
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="px-2 py-1 text-slate-500 hover:bg-slate-200 rounded-md text-xs transition-colors"
                      >
                        Отмена
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                    <div className="lg:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Наименование оборудования, марка, зав. №, инв. № *
                      </label>
                      <textarea
                        rows={2}
                        value={editFormData.name}
                        onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Категория в каталоге
                      </label>
                      <select
                        value={editFormData.category || 'general'}
                        onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value as any })}
                        className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-xs outline-none"
                      >
                        <option value="pressure">Давление и стенды</option>
                        <option value="geometry">Геометрия и калибры</option>
                        <option value="temperature">Температура и тепло</option>
                        <option value="electrical">Электрика и расход</option>
                        <option value="general">Общие СИ</option>
                        <option value="custom">Пользовательский прибор</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Измеряемая величина / Параметр
                      </label>
                      <input
                        type="text"
                        value={editFormData.parameter}
                        onChange={(e) => setEditFormData({ ...editFormData, parameter: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {PARAMETER_SUGGESTIONS.slice(0, 4).map((param) => (
                          <button
                            key={param}
                            type="button"
                            onClick={() => setEditFormData({ ...editFormData, parameter: param })}
                            className="text-[10px] px-1.5 py-0.5 bg-white hover:bg-indigo-100 text-slate-600 rounded border border-slate-200"
                          >
                            {param}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Диапазон измеряемых величин
                      </label>
                      <input
                        type="text"
                        value={editFormData.range}
                        onChange={(e) => setEditFormData({ ...editFormData, range: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Класс точности / погрешность
                      </label>
                      <input
                        type="text"
                        value={editFormData.accuracy}
                        onChange={(e) => setEditFormData({ ...editFormData, accuracy: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>

                    <div className="md:col-span-2 lg:col-span-3">
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Данные о поверке / калибровке / аттестации
                      </label>
                      <textarea
                        rows={2}
                        value={editFormData.verificationInfo}
                        onChange={(e) => setEditFormData({ ...editFormData, verificationInfo: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                  </div>
                </div>
              );
            }

            // VIEW MODE FOR CARD
            return (
              <div
                key={preset.id}
                className="bg-white p-3.5 border border-slate-200 hover:border-indigo-300 rounded-xl shadow-2xs hover:shadow-sm transition-all group"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-start gap-2 flex-wrap">
                      <h4 className="font-bold text-xs text-slate-800 whitespace-pre-line leading-snug">
                        {preset.name}
                      </h4>
                      {preset.category === 'custom' || preset.id.startsWith('custom-') || preset.id.startsWith('copy-') ? (
                        <span className="px-1.5 py-0.2 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded text-[10px] font-semibold">
                          Мой прибор
                        </span>
                      ) : null}
                    </div>

                    <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span>
                        <strong className="text-slate-700 font-medium">Параметр:</strong> {preset.parameter || '—'}
                      </span>
                      <span className="text-slate-300">|</span>
                      <span>
                        <strong className="text-slate-700 font-medium">Диапазон:</strong> {preset.range || '—'}
                      </span>
                      <span className="text-slate-300">|</span>
                      <span>
                        <strong className="text-slate-700 font-medium">Точность:</strong> {preset.accuracy || '—'}
                      </span>
                    </div>

                    {preset.verificationInfo && (
                      <div className="text-[10px] text-slate-600 whitespace-pre-line bg-slate-50 border border-slate-100 p-2 rounded-lg font-mono">
                        {preset.verificationInfo}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-start pt-1">
                    <button
                      onClick={() => handleStartEdit(preset)}
                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors"
                      title="Редактировать прибор в каталоге"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Редактировать</span>
                    </button>

                    <button
                      onClick={() => handleDuplicate(preset)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors"
                      title="Дублировать и создать копию"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleDelete(preset.id, preset.name)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-slate-200 transition-colors"
                      title="Удалить из каталога"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => {
                        onAddToProtocol(preset);
                        showToast(`«${preset.name.split('\n')[0]}» добавлен в протокол`);
                      }}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-2xs transition-colors ml-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Добавить</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredPresets.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500">
              <Search className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p className="text-sm font-semibold text-slate-700">Ничего не найдено</p>
              <p className="text-xs text-slate-400 mt-1">
                Попробуйте изменить поисковый запрос или создайте новый прибор
              </p>
              <button
                onClick={handleStartCreate}
                className="mt-3 px-3.5 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Добавить новый прибор</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Показано <strong className="text-slate-700">{filteredPresets.length}</strong> из {presets.length} приборов
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
            >
              Готово
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
