import React, { useState } from 'react';
import { EquipmentItem, TestProtocol } from '../../types';
import { DEFAULT_EQUIPMENT_PRESETS } from '../../data/equipmentPresets';
import { EquipmentCatalogModal } from './EquipmentCatalogModal';
import { 
  Plus, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Wrench, 
  Sparkles, 
  BookOpen, 
  Layers, 
  Copy, 
  Search,
  CheckCircle2
} from 'lucide-react';

interface EquipmentEditorProps {
  protocol: TestProtocol;
  onChange: (updated: TestProtocol) => void;
}

export const EquipmentEditor: React.FC<EquipmentEditorProps> = ({ protocol, onChange }) => {
  const [showCatalog, setShowCatalog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const { equipment } = protocol;

  const updateItem = (index: number, field: keyof EquipmentItem, val: any) => {
    const updated = [...equipment];
    updated[index] = { ...updated[index], [field]: val };
    onChange({ ...protocol, equipment: updated });
  };

  const addRow = () => {
    const newItem: EquipmentItem = {
      id: `eq-${Date.now()}`,
      num: equipment.length + 1,
      name: '',
      parameter: '',
      range: '',
      accuracy: '',
      verificationInfo: '',
    };
    onChange({ ...protocol, equipment: [...equipment, newItem] });
  };

  const duplicateRow = (index: number) => {
    const target = equipment[index];
    const newItem: EquipmentItem = {
      ...target,
      id: `eq-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: `${target.name} (копия)`,
    };
    const updated = [...equipment.slice(0, index + 1), newItem, ...equipment.slice(index + 1)];
    const renumbered = updated.map((item, i) => ({ ...item, num: i + 1 }));
    onChange({ ...protocol, equipment: renumbered });
  };

  const addFromPreset = (preset: {
    name: string;
    parameter: string;
    range: string;
    accuracy: string;
    verificationInfo: string;
  }) => {
    const newItem: EquipmentItem = {
      id: `eq-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      num: equipment.length + 1,
      name: preset.name,
      parameter: preset.parameter,
      range: preset.range,
      accuracy: preset.accuracy,
      verificationInfo: preset.verificationInfo,
    };
    onChange({ ...protocol, equipment: [...equipment, newItem] });
  };

  const removeRow = (index: number) => {
    const updated = equipment.filter((_, i) => i !== index).map((item, i) => ({
      ...item,
      num: i + 1,
    }));
    onChange({ ...protocol, equipment: updated });
  };

  const moveRow = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === equipment.length - 1)) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...equipment];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    // re-number
    const renumbered = updated.map((item, i) => ({ ...item, num: i + 1 }));
    onChange({ ...protocol, equipment: renumbered });
  };

  // Filter for display in case protocol has many instruments
  const displayIndices = equipment
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => {
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase();
      return (
        item.name.toLowerCase().includes(term) ||
        item.parameter.toLowerCase().includes(term) ||
        item.range.toLowerCase().includes(term) ||
        item.accuracy.toLowerCase().includes(term) ||
        item.verificationInfo.toLowerCase().includes(term)
      );
    });

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-slate-800 font-bold text-base">
              <Wrench className="w-5 h-5 text-indigo-600" />
              <span>9. Средства измерений и испытательное оборудование</span>
              <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs rounded-full font-semibold">
                {equipment.length} приборов в протоколе
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Укажите измерительные приборы, стенды, калибры, поверку, номера свидетельств и сроки действия.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCatalog(true)}
              className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all shadow-2xs hover:shadow-xs"
              title="Открыть каталог типовых приборов с возможностью редактирования и создания"
            >
              <BookOpen className="w-4 h-4 text-amber-700" />
              <span>Каталог и редактирование типовых СИ</span>
            </button>
            <button
              onClick={addRow}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Добавить строку</span>
            </button>
          </div>
        </div>

        {/* Quick presets pills */}
        <div className="mt-3 flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-slate-500 font-medium mr-1 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Быстрый выбор:
          </span>
          {DEFAULT_EQUIPMENT_PRESETS.slice(0, 5).map((p) => (
            <button
              key={p.id}
              onClick={() => addFromPreset(p)}
              className="text-[11px] px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-300 text-slate-700 rounded-md border border-slate-200 transition-all truncate max-w-[220px]"
              title={`Добавить: ${p.name}`}
            >
              + {p.name.split('\n')[0]}
            </button>
          ))}
          <button
            onClick={() => setShowCatalog(true)}
            className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold px-2 py-1 underline ml-1"
          >
            Все приборы каталога &rarr;
          </button>
        </div>

        {/* Search bar inside section 9 */}
        {equipment.length > 5 && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Фильтр по списку приборов в протоколе..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 text-xs border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-xs text-slate-500 hover:text-slate-700 underline px-1"
              >
                Сбросить фильтр
              </button>
            )}
          </div>
        )}
      </div>

      {/* Equipment Items List */}
      <div className="space-y-4">
        {displayIndices.map(({ item, index: idx }) => (
          <div
            key={item.id || idx}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm transition-all hover:border-slate-300"
          >
            <div className="flex items-center justify-between mb-3 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                  {idx + 1}
                </span>
                <span className="text-xs font-bold text-slate-800">
                  {item.name.split('\n')[0] || `Прибор #${idx + 1}`}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => duplicateRow(idx)}
                  className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-200"
                  title="Дублировать строку"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  onClick={() => moveRow(idx, 'up')}
                  disabled={idx === 0}
                  className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded hover:bg-slate-200"
                  title="Поднять выше"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  onClick={() => moveRow(idx, 'down')}
                  disabled={idx === equipment.length - 1}
                  className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded hover:bg-slate-200"
                  title="Опустить ниже"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  onClick={() => removeRow(idx)}
                  className="p-1 text-rose-500 hover:text-rose-700 rounded hover:bg-rose-50 ml-1.5"
                  title="Удалить прибор из протокола"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="lg:col-span-1">
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Оборудование (Название, Зав. №, Инв. №)
                </label>
                <textarea
                  rows={2}
                  value={item.name}
                  onChange={(e) => updateItem(idx, 'name', e.target.value)}
                  placeholder="Манометрический стенд Инв.№03002"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Измеряемая величина
                </label>
                <input
                  type="text"
                  value={item.parameter}
                  onChange={(e) => updateItem(idx, 'parameter', e.target.value)}
                  placeholder="Давление, Температура, Толщина стенки..."
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Диапазон измеряемых величин
                </label>
                <input
                  type="text"
                  value={item.range}
                  onChange={(e) => updateItem(idx, 'range', e.target.value)}
                  placeholder="От 0 до 250 кгс/см2"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Класс точности / погрешность
                </label>
                <input
                  type="text"
                  value={item.accuracy}
                  onChange={(e) => updateItem(idx, 'accuracy', e.target.value)}
                  placeholder="Класс точности 0,25 / 1 класс, ±2 мкм"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Данные о поверке/калибровке (№ свидетельства/аттестата, кем выдан, дата след. поверки)
                </label>
                <textarea
                  rows={2}
                  value={item.verificationInfo}
                  onChange={(e) => updateItem(idx, 'verificationInfo', e.target.value)}
                  placeholder="СП №С-ДЛЮ/23-12-2025/491598580 от 23.12.25 ЗАО «РОСМА». Дата след. Поверки 26.11.2028"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
          </div>
        ))}

        {equipment.length === 0 && (
          <div className="text-center py-10 bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl text-slate-500">
            <Layers className="w-8 h-8 mx-auto mb-2 text-slate-400" />
            <p className="text-sm font-semibold text-slate-700">Список средств измерений пуст</p>
            <p className="text-xs text-slate-400 mt-1">Добавьте приборы вручную или выберите из каталога</p>
            <div className="flex items-center justify-center gap-2 mt-4">
              <button
                onClick={() => setShowCatalog(true)}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold shadow-xs"
              >
                Открыть каталог СИ
              </button>
              <button
                onClick={addRow}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 shadow-xs"
              >
                Добавить строку вручную
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Catalog & Equipment Management Modal */}
      <EquipmentCatalogModal
        isOpen={showCatalog}
        onClose={() => setShowCatalog(false)}
        onAddToProtocol={(preset) => {
          addFromPreset(preset);
        }}
      />
    </div>
  );
};

