import React from 'react';
import { NotesSection, TestProtocol } from '../../types';
import { Plus, Trash2, ShieldCheck, PenLine, AlertTriangle } from 'lucide-react';

interface NotesEditorProps {
  protocol: TestProtocol;
  onChange: (updated: TestProtocol) => void;
}

export const NotesEditor: React.FC<NotesEditorProps> = ({ protocol, onChange }) => {
  const { notesSection } = protocol;

  const updateSection = (field: keyof NotesSection, val: any) => {
    onChange({
      ...protocol,
      notesSection: { ...notesSection, [field]: val },
    });
  };

  const updateNote = (idx: number, val: string) => {
    const updatedNotes = [...notesSection.notes];
    updatedNotes[idx] = val;
    onChange({
      ...protocol,
      notesSection: { ...notesSection, notes: updatedNotes },
    });
  };

  const addNote = () => {
    onChange({
      ...protocol,
      notesSection: {
        ...notesSection,
        notes: [...notesSection.notes, ''],
      },
    });
  };

  const removeNote = (idx: number) => {
    const updatedNotes = notesSection.notes.filter((_, i) => i !== idx);
    onChange({
      ...protocol,
      notesSection: { ...notesSection, notes: updatedNotes },
    });
  };

  const resetToStandardDisclaimers = () => {
    onChange({
      ...protocol,
      notesSection: {
        ...notesSection,
        notes: [
          '*-образцы и информация по ним предоставлены Заказчиком;',
          '**-сведения о неопределенности измерений указывается по запросу Заказчика, согласно заявке, указание данной информации в протоколе не требуется.',
          'Испытательная лаборатория не несёт ответственность за информацию, предоставленную Заказчиком.',
          'Результаты относятся только к объектам, предоставленным Заказчиком и прошедшим исследования (испытания) и измерения.',
          'Настоящий протокол не может быть воспроизведён не в полном объёме без разрешения руководителя испытательной лаборатории.',
        ],
        endText: 'КОНЕЦ ПРОТОКОЛА',
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* 12. Notes Card */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-slate-800 font-semibold text-base">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              <span>12. Примечания и обязательные оговорки лаборатории (ГОСТ ИСО/МЭК 17025)</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Официальные дисклеймеры об ответственности, неполном воспроизведении и неопределенности.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={resetToStandardDisclaimers}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition-colors"
              title="Восстановить стандартные формулировки"
            >
              Стандартные оговорки ГОСТ
            </button>
            <button
              onClick={addNote}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium flex items-center gap-1 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> Добавить пункт
            </button>
          </div>
        </div>

        <div className="space-y-3 mt-4">
          {notesSection.notes.map((note, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span className="w-6 text-xs text-slate-400 font-mono text-right pt-2 shrink-0">
                {idx + 1}.
              </span>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => updateNote(idx, e.target.value)}
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
              />
              <button
                onClick={() => removeNote(idx)}
                className="text-rose-500 hover:text-rose-700 p-2 rounded hover:bg-rose-50"
                title="Удалить примечание"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* End of Protocol Text */}
        <div className="mt-6 pt-4 border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Завершающая фраза протокола
          </label>
          <input
            type="text"
            value={notesSection.endText}
            onChange={(e) => updateSection('endText', e.target.value)}
            placeholder="КОНЕЦ ПРОТОКОЛА"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold uppercase tracking-wider text-center focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>
      </div>

      {/* Engineer Signatory Card */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 mb-4 text-slate-800 font-semibold text-base border-b pb-3 border-slate-100">
          <PenLine className="w-5 h-5 text-indigo-600" />
          <span>Подпись ответственного исполнителя / инженера</span>
        </div>

        <div className="mb-3 flex items-center gap-2">
          <input
            type="checkbox"
            id="includeEngineerSignature"
            checked={notesSection.includeEngineerSignature}
            onChange={(e) => updateSection('includeEngineerSignature', e.target.checked)}
            className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
          />
          <label htmlFor="includeEngineerSignature" className="text-xs font-medium text-slate-700 select-none">
            Включать строку подписи инженера в конце протокола
          </label>
        </div>

        {notesSection.includeEngineerSignature && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Должность исполнителя
              </label>
              <input
                type="text"
                value={notesSection.engineerPosition || ''}
                onChange={(e) => updateSection('engineerPosition', e.target.value)}
                placeholder="Инженер-испытатель"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                ФИО исполнителя
              </label>
              <input
                type="text"
                value={notesSection.engineerName || ''}
                onChange={(e) => updateSection('engineerName', e.target.value)}
                placeholder="Иванов И.И."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
