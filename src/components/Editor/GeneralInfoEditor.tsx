import React, { useRef } from 'react';
import { TestProtocol, RadiatorType } from '../../types';
import { RADIATOR_TYPES, getPresetProtocol } from '../../data/radiatorPresets';
import { NIIXL_LOGO_PNG_BASE64, ACCREDITATION_MARK_PNG_BASE64 } from '../../data/imagesBase64';
import { ExcelMatchWidget } from './ExcelMatchWidget';
import { Building2, FileText, CheckCircle2, Sparkles, Upload, Layers, Flame, FileSpreadsheet, Settings2, Sliders, Image, RotateCcw } from 'lucide-react';

interface GeneralInfoEditorProps {
  protocol: TestProtocol;
  onChange: (updated: TestProtocol) => void;
  onOpenReferralModal?: () => void;
  onOpenExcelRegistry?: () => void;
  onOpenPresetEditor?: () => void;
  onShowToast?: (msg: string) => void;
}

export const GeneralInfoEditor: React.FC<GeneralInfoEditorProps> = ({
  protocol,
  onChange,
  onOpenReferralModal,
  onOpenExcelRegistry,
  onOpenPresetEditor,
  onShowToast,
}) => {
  const { labHeader, generalInfo, radiatorType = 'steel_tubular' } = protocol;
  const logoInputRef = useRef<HTMLInputElement>(null);
  const markInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (field: 'logoBase64' | 'accreditationMarkBase64', file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Пожалуйста, выберите изображение (PNG, JPEG, WebP и т.д.)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        updateLab(field, result);
        if (onShowToast) {
          onShowToast(field === 'logoBase64' ? 'Знак НИИ успешно обновлен' : 'Знак аккредитации успешно обновлен');
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const updateLab = (field: keyof typeof labHeader, val: any) => {
    onChange({
      ...protocol,
      labHeader: { ...labHeader, [field]: val },
    });
  };

  const updateGeneral = (field: keyof typeof generalInfo, val: string) => {
    onChange({
      ...protocol,
      generalInfo: { ...generalInfo, [field]: val },
    });
  };

  const handleSelectRadiatorType = (newType: RadiatorType) => {
    if (newType === radiatorType) return;
    
    const preset = getPresetProtocol(newType, {
      protocolNumber: protocol.protocolNumber,
      protocolDate: protocol.protocolDate,
      labHeader: protocol.labHeader,
      generalInfo: {
        ...protocol.generalInfo,
        sampleName: getPresetProtocol(newType).generalInfo.sampleName,
        reason: protocol.generalInfo.reason,
        manufacturer: getPresetProtocol(newType).generalInfo.manufacturer,
        customerInfo: protocol.generalInfo.customerInfo,
      },
    });

    // Retain sample names if user customized them
    if (protocol.testResults.samples && protocol.testResults.samples.length > 0) {
      preset.testResults.samples = protocol.testResults.samples;
      preset.testResults.rows = preset.testResults.rows.map((r) => {
        const firstVal = Object.values(r.results)[0] || 'соответствует';
        const isHeat = r.parameter.toLowerCase().includes('тепловой поток') || r.parameter.toLowerCase().includes('отклонение');
        const res: Record<string, string> = {};
        protocol.testResults.samples.forEach((s, idx) => {
          res[s] = (isHeat && idx > 0) ? '-' : (r.results[s] || firstVal);
        });
        return { ...r, results: res };
      });
    }

    onChange(preset);
    if (onShowToast) {
      const typeInfo = RADIATOR_TYPES.find((t) => t.id === newType);
      onShowToast(`Применен шаблон «${typeInfo?.name || newType}»`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Radiator Type Selector Banner */}
      <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-lg border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <span>Тип отопительного прибора</span>
                <span className="text-[11px] font-normal px-2 py-0.5 bg-orange-500/20 text-orange-300 rounded-full border border-orange-500/30">
                  ГОСТ 31311-2022
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Выберите тип для автоматической подстройки испытаний, толщины стенок, резьб и заключений
              </p>
            </div>
          </div>

          {onOpenPresetEditor && (
            <button
              type="button"
              onClick={onOpenPresetEditor}
              className="px-3 py-1.5 bg-indigo-600/40 hover:bg-indigo-600 text-indigo-200 hover:text-white border border-indigo-500/40 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all self-start sm:self-auto cursor-pointer"
              title="Настроить пункты ГОСТ, показатели и формулировки шаблонов"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Редактировать шаблоны ГОСТ</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {RADIATOR_TYPES.map((typeMeta) => {
            const isSelected = radiatorType === typeMeta.id;
            return (
              <div
                key={typeMeta.id}
                onClick={() => handleSelectRadiatorType(typeMeta.id)}
                className={`text-left p-3 rounded-xl border transition-all cursor-pointer relative flex flex-col justify-between ${
                  isSelected
                    ? 'bg-gradient-to-br from-indigo-950/80 to-blue-900/70 border-indigo-400 ring-2 ring-indigo-400/40 text-white shadow-md'
                    : 'bg-slate-800/60 border-slate-700/70 text-slate-300 hover:bg-slate-800 hover:border-slate-600'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                      <Layers className={`w-3.5 h-3.5 ${isSelected ? 'text-indigo-400' : 'text-slate-400'}`} />
                      {typeMeta.shortName}
                    </span>
                    <div className="flex items-center gap-1">
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-emerald-400 ring-4 ring-emerald-400/20 animate-pulse" />
                      )}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
                    {typeMeta.description}
                  </p>
                </div>
                <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Резьба: <strong className="text-slate-200">{typeMeta.defaultThreadGauge}</strong></span>
                  <span className="px-1.5 py-0.5 bg-slate-700/60 rounded text-[9px] text-slate-300 font-medium">
                    {typeMeta.badge}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick AI Import Banner */}
      {onOpenReferralModal && (
        <div className="bg-gradient-to-r from-indigo-900 to-blue-900 rounded-2xl p-4 sm:p-5 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-indigo-700/50">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-amber-300 shrink-0 border border-white/10 shadow-inner">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white leading-tight">
                Автозаполнение по Направлению на испытания
              </h3>
              <p className="text-xs text-indigo-200 mt-0.5">
                Загрузите скан или PDF направления — ИИ сам определит тип радиатора (чугун, трубчатый, панельный, конвектор), номера и реквизиты
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenReferralModal}
            className="px-4 py-2 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 shadow-md hover:shadow-lg transition-all shrink-0 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Загрузить направление</span>
          </button>
        </div>
      )}

      {/* Protocol Number & Date Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 mb-4 text-slate-800 font-semibold text-base border-b pb-3 border-slate-100">
          <FileText className="w-5 h-5 text-indigo-600" />
          <span>Номер и дата протокола испытаний</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Номер протокола
            </label>
            <input
              type="text"
              value={protocol.protocolNumber}
              onChange={(e) => onChange({ ...protocol, protocolNumber: e.target.value })}
              placeholder="например: 215/26"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Дата утверждения / составления
            </label>
            <input
              type="text"
              value={protocol.protocolDate}
              onChange={(e) => onChange({ ...protocol, protocolDate: e.target.value })}
              placeholder="например: 20 августа 2026 г."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Внутреннее название протокола (для списка)
            </label>
            <input
              type="text"
              value={protocol.title}
              onChange={(e) => onChange({ ...protocol, title: e.target.value })}
              placeholder="Краткое описание для быстрого поиска"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Lab Accreditation & Approver */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4 border-b pb-3 border-slate-100">
          <div className="flex items-center gap-2 text-slate-800 font-semibold text-base">
            <Building2 className="w-5 h-5 text-indigo-600" />
            <span>Реквизиты испытательной лаборатории и аккредитация</span>
          </div>
          <span className="text-xs px-2.5 py-1 bg-indigo-50 text-indigo-700 font-mono rounded-full font-medium">
            {labHeader.accreditationNumber}
          </span>
        </div>

        {/* Visual Preview & Upload of Official Symbols */}
        <div className="mb-4 p-4 bg-gradient-to-r from-slate-50 via-indigo-50/30 to-slate-50 border border-slate-200 rounded-xl">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-3 pb-2 border-b border-slate-200/80">
            <div>
              <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                <Image className="w-4 h-4 text-indigo-600" />
                Официальная символика протокола (Знак НИИ и Знак аккредитации)
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Вы можете загрузить свои знаки (PNG, JPG, WebP) или вернуть стандартные символики ИЛ
              </p>
            </div>
            <span className="text-[10px] text-indigo-700 bg-indigo-50 border border-indigo-100 font-medium px-2 py-0.5 rounded">
              Включаются в DOCX и печатную форму
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Знак НИИ / Логотип */}
            <div className="bg-white p-3 border border-slate-200 rounded-lg shadow-xs flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-700">Знак НИИ (логотип)</span>
                  {labHeader.logoBase64 && (
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.2 rounded font-medium">
                      Загружен свой
                    </span>
                  )}
                </div>
                {labHeader.logoBase64 && (
                  <button
                    type="button"
                    onClick={() => updateLab('logoBase64', undefined)}
                    className="text-[11px] text-slate-500 hover:text-rose-600 flex items-center gap-1 transition-colors"
                    title="Сбросить на стандартный знак НИИ «ИКСЭл»"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Сбросить</span>
                  </button>
                )}
              </div>

              <div className="h-16 bg-slate-50 border border-dashed border-slate-200 rounded flex items-center justify-center p-2">
                <img
                  src={
                    labHeader.logoBase64
                      ? (labHeader.logoBase64.startsWith('data:') ? labHeader.logoBase64 : `data:image/png;base64,${labHeader.logoBase64}`)
                      : `data:image/png;base64,${NIIXL_LOGO_PNG_BASE64}`
                  }
                  alt="Знак НИИ"
                  className="max-h-full max-w-full object-contain"
                />
              </div>

              <div>
                <input
                  type="file"
                  ref={logoInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload('logoBase64', file);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="w-full px-3 py-1.5 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 border border-slate-200 hover:border-indigo-200 rounded text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{labHeader.logoBase64 ? 'Заменить знак НИИ' : 'Загрузить свой знак НИИ'}</span>
                </button>
              </div>
            </div>

            {/* 2. Знак национальной системы аккредитации */}
            <div className="bg-white p-3 border border-slate-200 rounded-lg shadow-xs flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-700">Знак аккредитации</span>
                  {labHeader.accreditationMarkBase64 && (
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.2 rounded font-medium">
                      Загружен свой
                    </span>
                  )}
                </div>
                {labHeader.accreditationMarkBase64 && (
                  <button
                    type="button"
                    onClick={() => updateLab('accreditationMarkBase64', undefined)}
                    className="text-[11px] text-slate-500 hover:text-rose-600 flex items-center gap-1 transition-colors"
                    title="Сбросить на стандартный знак аккредитации"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Сбросить</span>
                  </button>
                )}
              </div>

              <div className="h-16 bg-slate-50 border border-dashed border-slate-200 rounded flex items-center justify-center p-2">
                <img
                  src={
                    labHeader.accreditationMarkBase64
                      ? (labHeader.accreditationMarkBase64.startsWith('data:') ? labHeader.accreditationMarkBase64 : `data:image/png;base64,${labHeader.accreditationMarkBase64}`)
                      : `data:image/png;base64,${ACCREDITATION_MARK_PNG_BASE64}`
                  }
                  alt="Знак национальной системы аккредитации"
                  className="max-h-full max-w-full object-contain"
                />
              </div>

              <div>
                <input
                  type="file"
                  ref={markInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload('accreditationMarkBase64', file);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => markInputRef.current?.click()}
                  className="w-full px-3 py-1.5 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 border border-slate-200 hover:border-indigo-200 rounded text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{labHeader.accreditationMarkBase64 ? 'Заменить знак аккредитации' : 'Загрузить знак аккредитации'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Полное наименование организации
            </label>
            <input
              type="text"
              value={labHeader.labOrgName}
              onChange={(e) => updateLab('labOrgName', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Юридический адрес
            </label>
            <textarea
              rows={2}
              value={labHeader.legalAddress}
              onChange={(e) => updateLab('legalAddress', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Адрес места осуществления лабораторной деятельности
            </label>
            <textarea
              rows={2}
              value={labHeader.labActivityAddress}
              onChange={(e) => updateLab('labActivityAddress', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Контакты лаборатории (e-mail, телефон)
            </label>
            <input
              type="text"
              value={labHeader.contacts}
              onChange={(e) => updateLab('contacts', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Уникальный номер записи в реестре аккредитованных лиц (ФСА)
            </label>
            <input
              type="text"
              value={labHeader.accreditationNumber}
              onChange={(e) => updateLab('accreditationNumber', e.target.value)}
              placeholder="например: RA.RU.21PP37"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>

          {/* Approver block */}
          <div className="md:col-span-2 pt-3 border-t border-slate-100">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Блок «УТВЕРЖДАЮ» (Руководитель ИЛ)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Должность</label>
                <input
                  type="text"
                  value={labHeader.approverPosition}
                  onChange={(e) => updateLab('approverPosition', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Организация</label>
                <input
                  type="text"
                  value={labHeader.approverOrg}
                  onChange={(e) => updateLab('approverOrg', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">ФИО руководителя</label>
                <input
                  type="text"
                  value={labHeader.approverName}
                  onChange={(e) => updateLab('approverName', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <input
                type="checkbox"
                id="includeStamp"
                checked={labHeader.includeStamp}
                onChange={(e) => updateLab('includeStamp', e.target.checked)}
                className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
              />
              <label htmlFor="includeStamp" className="text-xs text-slate-700 select-none">
                Отображать синюю печать аккредитованной лаборатории и факсимиле в предпросмотре
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Table 1: General Info (Items 1-8) */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 mb-4 text-slate-800 font-semibold text-base border-b pb-3 border-slate-100">
          <CheckCircle2 className="w-5 h-5 text-indigo-600" />
          <span>Таблица общих сведений (пп. 1 - 8)</span>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              1. Место осуществление лабораторной деятельности
            </label>
            <textarea
              rows={2}
              value={generalInfo.labActivityPlace}
              onChange={(e) => updateGeneral('labActivityPlace', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-700">
                2. Наименование образца испытаний (количество в шт)
              </label>
              {onOpenExcelRegistry && (
                <button
                  type="button"
                  onClick={onOpenExcelRegistry}
                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-200 transition-colors"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Журнал Excel &rarr;</span>
                </button>
              )}
            </div>
            <textarea
              rows={2}
              value={generalInfo.sampleName}
              onChange={(e) => updateGeneral('sampleName', e.target.value)}
              placeholder="например: Стальной панельный радиатор 22х300х1500 марки RUTERM, 3 шт. Образцы получены в потребительской упаковке."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />

            {/* Smart Excel Radiator ID Matcher & Auto-Pull */}
            {onOpenExcelRegistry && (
              <ExcelMatchWidget
                protocol={protocol}
                onChange={onChange}
                onOpenRegistryModal={onOpenExcelRegistry}
                onShowToast={onShowToast}
              />
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                3. Основание для проведения испытаний
              </label>
              <input
                type="text"
                value={generalInfo.reason}
                onChange={(e) => updateGeneral('reason', e.target.value)}
                placeholder="например: заявка от ООО «Рутерм» № 07/20 от 20.07.2026"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                4. Предприятие-изготовитель, страна
              </label>
              <input
                type="text"
                value={generalInfo.manufacturer}
                onChange={(e) => updateGeneral('manufacturer', e.target.value)}
                placeholder="например: ООО «Рутерм», Россия"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              5. Наименование и контактные данные Заказчика, Юридический и Фактический адреса
            </label>
            <textarea
              rows={4}
              value={generalInfo.customerInfo}
              onChange={(e) => updateGeneral('customerInfo', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                6. №, дата акта отбора образцов*
              </label>
              <input
                type="text"
                value={generalInfo.samplingAct}
                onChange={(e) => updateGeneral('samplingAct', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                7. Дата получения образца
              </label>
              <input
                type="text"
                value={generalInfo.sampleReceiptDate}
                onChange={(e) => updateGeneral('sampleReceiptDate', e.target.value)}
                placeholder="03.08.2026"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                8. Сроки проведения испытаний
              </label>
              <input
                type="text"
                value={generalInfo.testingPeriod}
                onChange={(e) => updateGeneral('testingPeriod', e.target.value)}
                placeholder="03.08.2026-19.08.2026"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
