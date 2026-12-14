import React from 'react';
import { ChecklistItem, TestProtocol, ThermalCalculationData, CoatingQualityRow } from '../../types';
import { Plus, Trash2, MessageSquare, BookOpen, Calculator, Sparkles, CheckSquare } from 'lucide-react';

interface InterpretationsEditorProps {
  protocol: TestProtocol;
  onChange: (updated: TestProtocol) => void;
}

export const InterpretationsEditor: React.FC<InterpretationsEditorProps> = ({
  protocol,
  onChange,
}) => {
  const { interpretations, testResults, radiatorType } = protocol;

  const updateField = (field: keyof typeof interpretations, val: any) => {
    onChange({
      ...protocol,
      interpretations: { ...interpretations, [field]: val },
    });
  };

  // Special Statements
  const updateStatement = (index: number, val: string) => {
    const updated = [...(interpretations.specialStatements || [])];
    updated[index] = val;
    onChange({
      ...protocol,
      interpretations: { ...interpretations, specialStatements: updated },
    });
  };

  const addStatement = () => {
    const updated = [...(interpretations.specialStatements || []), ''];
    onChange({
      ...protocol,
      interpretations: { ...interpretations, specialStatements: updated },
    });
  };

  const removeStatement = (index: number) => {
    const updated = (interpretations.specialStatements || []).filter((_, i) => i !== index);
    onChange({
      ...protocol,
      interpretations: { ...interpretations, specialStatements: updated },
    });
  };

  // Generic Checklist Update
  const updateTableItem = (
    tableKey: 'passportTable' | 'manualTable',
    index: number,
    field: keyof ChecklistItem,
    val: any
  ) => {
    const table = interpretations[tableKey];
    if (!table) return;
    const updatedItems = [...table.items];
    updatedItems[index] = { ...updatedItems[index], [field]: val };
    onChange({
      ...protocol,
      interpretations: {
        ...interpretations,
        [tableKey]: { ...table, items: updatedItems },
      },
    });
  };

  const updateTableCheck = (
    tableKey: 'passportTable' | 'manualTable',
    index: number,
    sampleId: string,
    val: string
  ) => {
    const table = interpretations[tableKey];
    if (!table) return;
    const updatedItems = [...table.items];
    updatedItems[index] = {
      ...updatedItems[index],
      checks: {
        ...updatedItems[index].checks,
        [sampleId]: val,
      },
    };
    onChange({
      ...protocol,
      interpretations: {
        ...interpretations,
        [tableKey]: { ...table, items: updatedItems },
      },
    });
  };

  // Thermal Data Update
  const updateThermal = (field: keyof ThermalCalculationData, val: any) => {
    if (!interpretations.thermalTable) return;
    const updatedData = { ...interpretations.thermalTable.data, [field]: val };
    // recalculate formula if needed
    if (field === 'nominalFlowQ0' || field === 'exponentN') {
      const q = field === 'nominalFlowQ0' ? val : updatedData.nominalFlowQ0;
      const n = field === 'exponentN' ? val : updatedData.exponentN;
      updatedData.equationFormula = `Qi = ${q}x(ΔTi / 70)^${n}`;
    }
    onChange({
      ...protocol,
      interpretations: {
        ...interpretations,
        thermalTable: {
          ...interpretations.thermalTable,
          data: updatedData,
        },
      },
    });
  };

  // Coating Data Update
  const updateCoatingRow = (index: number, sampleId: string, val: string) => {
    if (!interpretations.coatingTable) return;
    const updatedRows = [...interpretations.coatingTable.rows];
    updatedRows[index] = {
      ...updatedRows[index],
      results: {
        ...updatedRows[index].results,
        [sampleId]: val,
      },
    };
    onChange({
      ...protocol,
      interpretations: {
        ...interpretations,
        coatingTable: {
          ...interpretations.coatingTable,
          rows: updatedRows,
        },
      },
    });
  };

  const updateCoatingSubRow = (rowIndex: number, subIndex: number, sampleId: string, val: string) => {
    if (!interpretations.coatingTable) return;
    const updatedRows = [...interpretations.coatingTable.rows];
    const row = { ...updatedRows[rowIndex] };
    if (!row.subRows) return;
    const updatedSubRows = [...row.subRows];
    updatedSubRows[subIndex] = {
      ...updatedSubRows[subIndex],
      results: {
        ...updatedSubRows[subIndex].results,
        [sampleId]: val,
      },
    };
    row.subRows = updatedSubRows;
    updatedRows[rowIndex] = row;
    onChange({
      ...protocol,
      interpretations: {
        ...interpretations,
        coatingTable: {
          ...interpretations.coatingTable,
          rows: updatedRows,
        },
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* 11.1 Text Conclusions / Special Requirements */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4 border-b pb-3 border-slate-100">
          <div className="flex items-center gap-2 text-slate-800 font-semibold text-base">
            <MessageSquare className="w-5 h-5 text-indigo-600" />
            <span>11.1 Мнения и интерпретации (Текстовые заключения)</span>
          </div>
          <button
            type="button"
            onClick={addStatement}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Добавить пункт
          </button>
        </div>

        <p className="text-xs text-slate-500 mb-3">
          Заключения об отсутствии дефектов, покрытий на резьбах и конструктивных особенностях (для конвекторов — доступ к очистке п.11.1.2 и оребрение п.11.1.3; для чугунных — отсутствие заусенцев и наплывов):
        </p>

        <div className="space-y-2.5">
          {(interpretations.specialStatements || []).map((stmt, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0 mt-1">
                {idx + 1}
              </span>
              <textarea
                rows={2}
                value={stmt}
                onChange={(e) => updateStatement(idx, e.target.value)}
                placeholder="Текст экспертного заключения..."
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              <button
                type="button"
                onClick={() => removeStatement(idx)}
                className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors mt-1"
                title="Удалить пункт"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 11.2.1 Passport Table 1 */}
      {interpretations.passportTable && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b pb-3 border-slate-100">
            <div className="flex items-center gap-2 text-slate-800 font-semibold text-base">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              <span>{interpretations.passportTable.title}</span>
            </div>
            <span className="text-xs px-2.5 py-0.5 bg-blue-50 text-blue-700 rounded-full font-medium">
              Таблица 1 (12 обязательных пунктов)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="border border-slate-200 px-2 py-2 w-10 text-center">№</th>
                  <th className="border border-slate-200 px-3 py-2">Раздел паспорта</th>
                  {testResults.samples.map((s) => (
                    <th key={s} className="border border-slate-200 px-2 py-2 text-center w-24">
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {interpretations.passportTable.items.map((item, idx) => (
                  <tr key={item.id || idx} className="hover:bg-slate-50">
                    <td className="border border-slate-200 px-2 py-1.5 text-center font-bold text-slate-600">
                      {item.num || idx + 1}
                    </td>
                    <td className="border border-slate-200 px-3 py-1.5">
                      <input
                        type="text"
                        value={item.section}
                        onChange={(e) => updateTableItem('passportTable', idx, 'section', e.target.value)}
                        className="w-full bg-transparent border-none text-xs text-slate-800 focus:bg-white focus:ring-1 focus:ring-indigo-500 rounded px-1 outline-none"
                      />
                    </td>
                    {testResults.samples.map((s) => (
                      <td key={s} className="border border-slate-200 px-2 py-1.5 text-center">
                        <select
                          value={item.checks[s] || 'V'}
                          onChange={(e) => updateTableCheck('passportTable', idx, s, e.target.value)}
                          className="font-bold text-indigo-700 bg-transparent outline-none cursor-pointer text-xs"
                        >
                          <option value="V">V (Есть)</option>
                          <option value="---">--- (Нет)</option>
                        </select>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 11.2.2 Manual Table 2 */}
      {interpretations.manualTable && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b pb-3 border-slate-100">
            <div className="flex items-center gap-2 text-slate-800 font-semibold text-base">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              <span>{interpretations.manualTable.title}</span>
            </div>
            <span className="text-xs px-2.5 py-0.5 bg-blue-50 text-blue-700 rounded-full font-medium">
              Таблица 2 (7 пунктов)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="border border-slate-200 px-2 py-2 w-10 text-center">№</th>
                  <th className="border border-slate-200 px-3 py-2">Требования к инструкции по монтажу</th>
                  {testResults.samples.map((s) => (
                    <th key={s} className="border border-slate-200 px-2 py-2 text-center w-24">
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {interpretations.manualTable.items.map((item, idx) => (
                  <tr key={item.id || idx} className="hover:bg-slate-50">
                    <td className="border border-slate-200 px-2 py-1.5 text-center font-bold text-slate-600">
                      {item.num || idx + 1}
                    </td>
                    <td className="border border-slate-200 px-3 py-1.5">
                      <input
                        type="text"
                        value={item.section}
                        onChange={(e) => updateTableItem('manualTable', idx, 'section', e.target.value)}
                        className="w-full bg-transparent border-none text-xs text-slate-800 focus:bg-white focus:ring-1 focus:ring-indigo-500 rounded px-1 outline-none"
                      />
                    </td>
                    {testResults.samples.map((s) => (
                      <td key={s} className="border border-slate-200 px-2 py-1.5 text-center">
                        <select
                          value={item.checks[s] || 'V'}
                          onChange={(e) => updateTableCheck('manualTable', idx, s, e.target.value)}
                          className="font-bold text-indigo-700 bg-transparent outline-none cursor-pointer text-xs"
                        >
                          <option value="V">V (Есть)</option>
                          <option value="---">--- (Нет)</option>
                        </select>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 11.3 Thermal Calculation Table 3 */}
      {interpretations.thermalTable && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b pb-3 border-slate-100">
            <div className="flex items-center gap-2 text-slate-800 font-semibold text-base">
              <Calculator className="w-5 h-5 text-indigo-600" />
              <span>{interpretations.thermalTable.title}</span>
            </div>
            <span className="text-xs px-2.5 py-0.5 bg-amber-50 text-amber-700 rounded-full font-medium">
              Таблица 3 (Электрический метод)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Коэффициент степени n
              </label>
              <input
                type="number"
                step="0.01"
                value={interpretations.thermalTable.data.exponentN}
                onChange={(e) => updateThermal('exponentN', parseFloat(e.target.value) || 1.28)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Номинальный тепловой поток Q0, Вт
              </label>
              <input
                type="number"
                value={interpretations.thermalTable.data.nominalFlowQ0}
                onChange={(e) => updateThermal('nominalFlowQ0', parseFloat(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                По паспорту Q (ΔT 70°C), Вт
              </label>
              <input
                type="number"
                value={interpretations.thermalTable.data.passportFlowDt70}
                onChange={(e) => updateThermal('passportFlowDt70', parseFloat(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs font-bold text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Поток при ΔT 70°C (Вт)</label>
              <input
                type="number"
                step="0.01"
                value={interpretations.thermalTable.data.flowDt70}
                onChange={(e) => updateThermal('flowDt70', parseFloat(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Поток при ΔT 50°C (Вт)</label>
              <input
                type="number"
                step="0.01"
                value={interpretations.thermalTable.data.flowDt50}
                onChange={(e) => updateThermal('flowDt50', parseFloat(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Поток при ΔT 35°C (Вт)</label>
              <input
                type="number"
                step="0.01"
                value={interpretations.thermalTable.data.flowDt35}
                onChange={(e) => updateThermal('flowDt35', parseFloat(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs"
              />
            </div>
          </div>

          <div className="bg-indigo-50/60 p-3 rounded-lg border border-indigo-100 flex items-center justify-between">
            <span className="text-xs font-medium text-indigo-900">
              Характеристическое уравнение:
            </span>
            <input
              type="text"
              value={interpretations.thermalTable.data.equationFormula}
              onChange={(e) => updateThermal('equationFormula', e.target.value)}
              className="px-3 py-1 bg-white border border-indigo-200 rounded text-xs font-mono text-indigo-950 w-72 focus:ring-1 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>
      )}

      {/* 11.4 Coating Class Table 4 */}
      {interpretations.coatingTable && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b pb-3 border-slate-100">
            <div className="flex items-center gap-2 text-slate-800 font-semibold text-base">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <span>{interpretations.coatingTable.title}</span>
            </div>
            <span className="text-xs px-2.5 py-0.5 bg-emerald-50 text-emerald-700 rounded-full font-medium">
              ГОСТ 35094-2024
            </span>
          </div>

          <div className="overflow-x-auto mb-4">
            <table className="w-full text-xs text-left border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="border border-slate-200 px-2 py-2 w-10 text-center">№</th>
                  <th className="border border-slate-200 px-3 py-2">Показатель</th>
                  <th className="border border-slate-200 px-3 py-2">Метод измерения</th>
                  {testResults.samples.map((s) => (
                    <th key={s} className="border border-slate-200 px-2 py-2 text-center w-28">
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {interpretations.coatingTable.rows.map((row, idx) => {
                  if (row.subRows && row.subRows.length > 0) {
                    const totalSpan = 1 + row.subRows.length;
                    return (
                      <React.Fragment key={row.id || idx}>
                        <tr className="hover:bg-slate-50 border-t border-slate-300">
                          <td
                            rowSpan={totalSpan}
                            className="border border-slate-200 px-2 py-1.5 text-center font-bold text-slate-700 align-top"
                          >
                            {row.num || idx + 1}
                          </td>
                          <td className="border-x border-slate-200 px-3 py-1.5 font-bold text-slate-900">
                            {row.parameter}
                          </td>
                          <td className="border-x border-slate-200 px-3 py-1.5 text-slate-400 italic">
                            {row.method || '—'}
                          </td>
                          {testResults.samples.map((s) => (
                            <td key={s} className="border-x border-slate-200 px-2 py-1.5 text-center">
                              <input
                                type="text"
                                value={row.results[s] || 'отсутствуют'}
                                onChange={(e) => updateCoatingRow(idx, s, e.target.value)}
                                className="w-full text-center bg-transparent border border-transparent hover:border-slate-200 text-xs text-slate-800 focus:bg-white focus:ring-1 focus:ring-indigo-500 rounded px-1 outline-none"
                              />
                            </td>
                          ))}
                        </tr>
                        {row.subRows.map((sub, subIdx) => {
                          const isLast = subIdx === row.subRows!.length - 1;
                          return (
                            <tr
                              key={subIdx}
                              className={`hover:bg-slate-50 ${isLast ? 'border-b border-slate-300' : ''}`}
                            >
                              <td className="border-x border-slate-200 px-3 py-1.5 text-slate-700 pl-4">
                                {sub.parameter}
                              </td>
                              <td className="border-x border-slate-200 px-3 py-1.5 text-slate-600">
                                {sub.method}
                              </td>
                              {testResults.samples.map((s) => (
                                <td key={s} className="border-x border-slate-200 px-2 py-1.5 text-center">
                                  <input
                                    type="text"
                                    value={sub.results[s] || '-'}
                                    onChange={(e) => updateCoatingSubRow(idx, subIdx, s, e.target.value)}
                                    className="w-full text-center bg-transparent border border-transparent hover:border-slate-200 text-xs text-slate-800 focus:bg-white focus:ring-1 focus:ring-indigo-500 rounded px-1 outline-none"
                                  />
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </React.Fragment>
                    );
                  }

                  return (
                    <tr key={row.id || idx} className="hover:bg-slate-50">
                      <td className="border border-slate-200 px-2 py-1.5 text-center font-bold text-slate-600">
                        {row.num || idx + 1}
                      </td>
                      <td className="border border-slate-200 px-3 py-1.5 font-bold text-slate-800">
                        {row.parameter}
                      </td>
                      <td className="border border-slate-200 px-3 py-1.5 text-slate-600">
                        {row.method}
                      </td>
                      {testResults.samples.map((s) => (
                        <td key={s} className="border border-slate-200 px-2 py-1.5 text-center">
                          <input
                            type="text"
                            value={row.results[s] || 'отсутствует'}
                            onChange={(e) => updateCoatingRow(idx, s, e.target.value)}
                            className="w-full text-center bg-transparent border border-transparent hover:border-slate-200 text-xs text-slate-800 focus:bg-white focus:ring-1 focus:ring-indigo-500 rounded px-1 outline-none"
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Заключение по покрытию
            </label>
            <input
              type="text"
              value={interpretations.coatingTable.conclusion}
              onChange={(e) =>
                onChange({
                  ...protocol,
                  interpretations: {
                    ...interpretations,
                    coatingTable: {
                      ...interpretations.coatingTable!,
                      conclusion: e.target.value,
                    },
                  },
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
};
