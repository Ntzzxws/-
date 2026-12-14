import React, { useRef, useState } from 'react';
import { TestProtocol } from '../types';
import { TEMPLATES, DEFAULT_PROTOCOL } from '../data/sampleProtocol';
import { downloadProjectPassportDocx } from '../utils/passportDocxGenerator';
import { downloadUserGuideDocx } from '../utils/userGuideDocxGenerator';
import { FileSpreadsheet, Download, Upload, Check, RotateCcw, Sparkles, FileText, BookOpen } from 'lucide-react';

interface TemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (templateData: Partial<TestProtocol>) => void;
  currentProtocol: TestProtocol;
  onImportProtocol: (protocol: TestProtocol) => void;
  onOpenPresetEditor?: () => void;
}

export const TemplatesModal: React.FC<TemplatesModalProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
  currentProtocol,
  onImportProtocol,
  onOpenPresetEditor,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDownloadingPassport, setIsDownloadingPassport] = useState(false);
  const [isDownloadingGuide, setIsDownloadingGuide] = useState(false);

  if (!isOpen) return null;

  const handleDownloadPassport = async () => {
    try {
      setIsDownloadingPassport(true);
      await downloadProjectPassportDocx();
    } catch (err) {
      console.error('Failed to export passport docx:', err);
      alert('Не удалось сформировать паспорт проекта в Word.');
    } finally {
      setIsDownloadingPassport(false);
    }
  };

  const handleDownloadGuide = async () => {
    try {
      setIsDownloadingGuide(true);
      await downloadUserGuideDocx();
    } catch (err) {
      console.error('Failed to export user guide docx:', err);
      alert('Не удалось сформировать инструкцию пользователя в Word.');
    } finally {
      setIsDownloadingGuide(false);
    }
  };

  const exportJsonBackup = () => {
    const jsonStr = JSON.stringify(currentProtocol, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Протокол_${currentProtocol.protocolNumber.replace(/[^\wа-яА-Я0-9]/g, '_')}_backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleJsonImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && parsed.generalInfo && parsed.labHeader) {
          onImportProtocol(parsed);
          onClose();
        } else {
          alert('Файл имеет неверный формат протокола.');
        }
      } catch (err) {
        alert('Ошибка при чтении JSON-файла.');
      }
    };
    reader.readAsText(file);
    if (e.target) e.target.value = '';
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between border-b pb-4 border-slate-100">
          <div className="flex items-center gap-2 text-slate-800 font-semibold text-lg">
            <FileSpreadsheet className="w-6 h-6 text-indigo-600" />
            <span>Готовые шаблоны и резервные копии</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1"
          >
            ✕
          </button>
        </div>

        <div className="overflow-y-auto flex-1 my-4 space-y-4 pr-1">
          {onOpenPresetEditor && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3.5 flex items-center justify-between gap-3">
              <div>
                <h4 className="text-xs font-bold text-indigo-900">
                  ⚙️ Конструктор шаблонов приборов и показателей ГОСТ
                </h4>
                <p className="text-[11px] text-indigo-700 mt-0.5">
                  Редактируйте наименования, пункты ГОСТ, толщину стенок и показатели для каждого типа радиатора
                </p>
              </div>
              <button
                onClick={() => {
                  onClose();
                  onOpenPresetEditor();
                }}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shrink-0 cursor-pointer shadow-xs"
              >
                Открыть редактор ГОСТ
              </button>
            </div>
          )}

          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
              Отраслевые шаблоны протоколов испытаний
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {TEMPLATES.map((tpl) => (
                <div
                  key={tpl.id}
                  className="p-4 border border-slate-200 hover:border-indigo-400 rounded-xl hover:bg-indigo-50/30 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-800">{tpl.name}</span>
                      {tpl.id === 'radiator-gost' && (
                        <span className="text-[10px] px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded-full">
                          По образцу PDF
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      {tpl.description}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      onSelectTemplate(tpl.data);
                      onClose();
                    }}
                    className="mt-4 w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                  >
                    <Check className="w-4 h-4" />
                    Загрузить шаблон
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Backup & JSON Section */}
          <div className="border-t pt-4 border-slate-100">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
              Экспорт и импорт в формате JSON
            </h3>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={exportJsonBackup}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4 text-slate-600" />
                Сохранить проект в JSON-файл
              </button>

              <input
                type="file"
                ref={fileInputRef}
                accept=".json"
                className="hidden"
                onChange={handleJsonImport}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors"
              >
                <Upload className="w-4 h-4 text-slate-600" />
                Загрузить из JSON-файла
              </button>

              <button
                onClick={handleDownloadPassport}
                disabled={isDownloadingPassport}
                className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors disabled:opacity-50"
                title="Скачать официальный паспорт проекта в формате Microsoft Word (.docx)"
              >
                <FileText className="w-4 h-4 text-blue-600" />
                {isDownloadingPassport ? 'Формирование...' : 'Паспорт проекта (.docx)'}
              </button>

              <button
                onClick={handleDownloadGuide}
                disabled={isDownloadingGuide}
                className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors disabled:opacity-50"
                title="Скачать пошаговую инструкцию пользователя в формате Microsoft Word (.docx)"
              >
                <BookOpen className="w-4 h-4 text-indigo-600" />
                {isDownloadingGuide ? 'Формирование...' : 'Инструкция пользователя (.docx)'}
              </button>

              <button
                onClick={() => {
                  if (confirm('Сбросить данные к исходному протоколу из прикрепленного образца?')) {
                    onImportProtocol(DEFAULT_PROTOCOL);
                    onClose();
                  }
                }}
                className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ml-auto"
              >
                <RotateCcw className="w-4 h-4" />
                Сбросить к образцу НИИ ИКСЭл
              </button>
            </div>
          </div>
        </div>

        <div className="border-t pt-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-xs font-medium"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
};
