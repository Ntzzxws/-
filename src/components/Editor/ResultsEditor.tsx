import React, { useState } from 'react';
import { TestProtocol, TestResultRow } from '../../types';
import { Plus, Trash2, ArrowUp, ArrowDown, ClipboardList, Tag, FilePlus2, Sparkles, AlertCircle, Gauge, Check, RefreshCw } from 'lucide-react';
import { renderWithSuperscriptFootnotes } from '../../utils/footnoteFormatter';

interface ResultsEditorProps {
  protocol: TestProtocol;
  onChange: (updated: TestProtocol) => void;
}

export const ResultsEditor: React.FC<ResultsEditorProps> = ({ protocol, onChange }) => {
  const { testResults } = protocol;
  const [newSampleName, setNewSampleName] = useState('');

  // Find existing Pmax from either Герметичность or Статическая прочность row if present
  const detectInitialPmax = (): string => {
    for (const r of testResults.rows) {
      if (r.parameter.toLowerCase().includes('герметич') || r.parameter.toLowerCase().includes('статическ')) {
        const firstVal = String(Object.values(r.results)[0] || '');
        const m = firstVal.match(/Рмакс\s*=\s*([0-9]+[.,]?[0-9]*)/i);
        if (m && m[1]) return m[1].replace('.', ',');
      }
    }
    return protocol.radiatorType === 'convector' ? '1,6' : '1,0';
  };

  const [pMaxInput, setPMaxInput] = useState<string>(detectInitialPmax);
  const [waterTempInput, setWaterTempInput] = useState<string>('22');
  const [appliedNotification, setAppliedNotification] = useState<string | null>(null);

  // Helper to format float with comma, avoiding floating point inaccuracy
  const formatCommaNum = (num: number): string => {
    // Round to max 3 decimal places
    const rounded = Math.round(num * 1000) / 1000;
    return String(rounded).replace('.', ',');
  };

  const parseInputNumber = (str: string): number => {
    return parseFloat(str.replace(',', '.').trim()) || 0;
  };

  const applyPressureToBothRows = (customPMax?: string) => {
    const rawPMax = (customPMax !== undefined ? customPMax : pMaxInput).trim();
    const numPMax = parseInputNumber(rawPMax);
    if (numPMax <= 0) return;

    const formattedPMax = rawPMax.replace('.', ',');
    const pTestTightness = formatCommaNum(numPMax * 1.5);
    const pTestStrength = formatCommaNum(numPMax * 2.5);
    const tWater = waterTempInput.trim() || '22';

    const tightnessText = `Выдерживает\n(Рмакс=${formattedPMax}МПа испытания проводились при Твод=${tWater}°С, Рисп = ${pTestTightness}МПа)`;
    const strengthText = `Выдерживает\n(Рмакс=${formattedPMax}МПа испытания проводились при Твод=${tWater}°С, Рисп = ${pTestStrength}МПа)`;

    let foundTightness = false;
    let foundStrength = false;

    const updatedRows = testResults.rows.map((row) => {
      const pName = row.parameter.toLowerCase();
      if (pName.includes('герметич')) {
        foundTightness = true;
        const newResults: Record<string, string> = {};
        testResults.samples.forEach((s) => {
          newResults[s] = tightnessText;
        });
        return { ...row, results: newResults };
      }
      if (pName.includes('статическ') && pName.includes('прочност')) {
        foundStrength = true;
        const newResults: Record<string, string> = {};
        testResults.samples.forEach((s) => {
          newResults[s] = strengthText;
        });
        return { ...row, results: newResults };
      }
      return row;
    });

    onChange({
      ...protocol,
      testResults: {
        ...testResults,
        rows: updatedRows,
      },
    });

    setAppliedNotification(
      `Заполнено для всех образцов: Герметичность (Рисп = ${pTestTightness} МПа) и Статическая прочность (Рисп = ${pTestStrength} МПа)`
    );
    setTimeout(() => {
      setAppliedNotification(null);
    }, 4000);
  };

  // Helper for single row filling (if user edits on row level)
  const fillRowPressure = (rowIndex: number, multiplier: number) => {
    const rawPMax = pMaxInput.trim();
    const numPMax = parseInputNumber(rawPMax);
    if (numPMax <= 0) return;

    const formattedPMax = rawPMax.replace('.', ',');
    const pTest = formatCommaNum(numPMax * multiplier);
    const tWater = waterTempInput.trim() || '22';
    const text = `Выдерживает\n(Рмакс=${formattedPMax}МПа испытания проводились при Твод=${tWater}°С, Рисп = ${pTest}МПа)`;

    const updatedRows = [...testResults.rows];
    const newResults: Record<string, string> = {};
    testResults.samples.forEach((s) => {
      newResults[s] = text;
    });
    updatedRows[rowIndex] = {
      ...updatedRows[rowIndex],
      results: newResults,
    };

    onChange({
      ...protocol,
      testResults: {
        ...testResults,
        rows: updatedRows,
      },
    });
  };

  const updateLegend = (val: string) => {
    onChange({
      ...protocol,
      testResults: { ...testResults, legend: val },
    });
  };

  const addSample = () => {
    if (!newSampleName.trim()) return;
    const name = newSampleName.trim();
    if (testResults.samples.includes(name)) return;

    const updatedSamples = [...testResults.samples, name];
    // Also update checklist items in interpretations
    const updatedInterpretations = {
      ...protocol.interpretations,
      items: protocol.interpretations.items.map((item) => ({
        ...item,
        checks: { ...item.checks, [name]: 'V' },
      })),
    };

    onChange({
      ...protocol,
      testResults: {
        ...testResults,
        samples: updatedSamples,
      },
      interpretations: updatedInterpretations,
    });
    setNewSampleName('');
  };

  const removeSample = (sampleName: string) => {
    if (testResults.samples.length <= 1) return;
    const updatedSamples = testResults.samples.filter((s) => s !== sampleName);
    
    // clean rows results
    const updatedRows = testResults.rows.map((row) => {
      const copy = { ...row.results };
      delete copy[sampleName];
      return { ...row, results: copy };
    });

    onChange({
      ...protocol,
      testResults: {
        ...testResults,
        samples: updatedSamples,
        rows: updatedRows,
      },
    });
  };

  const updateRow = (index: number, field: keyof TestResultRow, val: any) => {
    const updatedRows = [...testResults.rows];
    updatedRows[index] = { ...updatedRows[index], [field]: val };
    onChange({
      ...protocol,
      testResults: { ...testResults, rows: updatedRows },
    });
  };

  const updateSampleResult = (rowIndex: number, sampleId: string, val: string) => {
    const updatedRows = [...testResults.rows];
    const currentRow = updatedRows[rowIndex];
    const pName = currentRow.parameter.toLowerCase();
    const isTightness = pName.includes('герметич');
    const isStrength = pName.includes('статическ') && pName.includes('прочност');

    // If user edited a tightness or static strength cell, check if they modified or entered Pmax
    if (isTightness || isStrength) {
      const matchPMax = val.match(/Рмакс\s*=\s*([0-9]+[.,]?[0-9]*)/i);
      if (matchPMax && matchPMax[1]) {
        const rawP = matchPMax[1];
        const numP = parseInputNumber(rawP);
        if (numP > 0) {
          const formattedP = rawP.replace('.', ',');
          setPMaxInput(formattedP);

          // Extract or keep water temp
          const matchTemp = val.match(/Твод\s*=\s*([0-9]+[.,]?[0-9]*)/i);
          const tWater = matchTemp ? matchTemp[1] : (waterTempInput || '22');
          if (matchTemp) setWaterTempInput(tWater);

          // Calculate reciprocal pressures
          const mult = isTightness ? 1.5 : 2.5;
          const calculatedPTest = formatCommaNum(numP * mult);
          const formattedText = `Выдерживает\n(Рмакс=${formattedP}МПа испытания проводились при Твод=${tWater}°С, Рисп = ${calculatedPTest}МПа)`;

          // Synchronize ALL samples for this row
          const newResults: Record<string, string> = {};
          testResults.samples.forEach((s) => {
            newResults[s] = formattedText;
          });

          updatedRows[rowIndex] = {
            ...currentRow,
            results: newResults,
          };

          // Also auto-sync the reciprocal row (if tightness was updated, update strength and vice versa)
          const otherMultiplier = isTightness ? 2.5 : 1.5;
          const otherCalculatedPTest = formatCommaNum(numP * otherMultiplier);
          const otherText = `Выдерживает\n(Рмакс=${formattedP}МПа испытания проводились при Твод=${tWater}°С, Рисп = ${otherCalculatedPTest}МПа)`;

          for (let i = 0; i < updatedRows.length; i++) {
            if (i === rowIndex) continue;
            const targetPName = updatedRows[i].parameter.toLowerCase();
            if (
              (isTightness && targetPName.includes('статическ') && targetPName.includes('прочност')) ||
              (isStrength && targetPName.includes('герметич'))
            ) {
              const otherResults: Record<string, string> = {};
              testResults.samples.forEach((s) => {
                otherResults[s] = otherText;
              });
              updatedRows[i] = {
                ...updatedRows[i],
                results: otherResults,
              };
            }
          }

          onChange({
            ...protocol,
            testResults: { ...testResults, rows: updatedRows },
          });
          return;
        }
      }
    }

    updatedRows[rowIndex] = {
      ...updatedRows[rowIndex],
      results: {
        ...updatedRows[rowIndex].results,
        [sampleId]: val,
      },
    };
    onChange({
      ...protocol,
      testResults: { ...testResults, rows: updatedRows },
    });
  };

  const addRow = () => {
    const newRow: TestResultRow = {
      id: `row-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      num: testResults.rows.length + 1,
      parameter: '',
      unit: '-',
      results: {},
      standard: 'ГОСТ 31311-2022',
    };
    testResults.samples.forEach((s) => {
      newRow.results[s] = 'соответствует';
    });
    onChange({
      ...protocol,
      testResults: {
        ...testResults,
        rows: [...testResults.rows, newRow],
      },
    });
  };

  const removeRow = (index: number) => {
    const updatedRows = testResults.rows
      .filter((_, i) => i !== index)
      .map((r, i) => ({ ...r, num: i + 1 }));
    onChange({
      ...protocol,
      testResults: { ...testResults, rows: updatedRows },
    });
  };

  const moveRow = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === testResults.rows.length - 1)) return;
    const target = direction === 'up' ? index - 1 : index + 1;
    const updatedRows = [...testResults.rows];
    const temp = updatedRows[index];
    updatedRows[index] = updatedRows[target];
    updatedRows[target] = temp;
    const renumbered = updatedRows.map((r, i) => ({ ...r, num: i + 1 }));
    onChange({
      ...protocol,
      testResults: { ...testResults, rows: renumbered },
    });
  };

  // Footnotes
  const updateFootnote = (idx: number, val: string) => {
    const updated = [...testResults.footnotes];
    updated[idx] = val;
    onChange({
      ...protocol,
      testResults: { ...testResults, footnotes: updated },
    });
  };

  const addFootnote = () => {
    const nextNum = testResults.footnotes.length + 1;
    onChange({
      ...protocol,
      testResults: {
        ...testResults,
        footnotes: [...testResults.footnotes, `${nextNum}) `],
      },
    });
  };

  const removeFootnote = (idx: number) => {
    const updated = testResults.footnotes.filter((_, i) => i !== idx);
    onChange({
      ...protocol,
      testResults: { ...testResults, footnotes: updated },
    });
  };

  return (
    <div className="space-y-6">
      {/* Sample IDs Card */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-slate-800 font-semibold text-base">
              <Tag className="w-5 h-5 text-indigo-600" />
              <span>Идентификаторы испытуемых образцов (колонки результатов)</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Колонки для каждого исследованного образца в таблице результатов и маркировки.
            </p>
          </div>

          {/* Add Sample input */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newSampleName}
              onChange={(e) => setNewSampleName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addSample()}
              placeholder="например: ID 08/03-10"
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 outline-none w-40"
            />
            <button
              onClick={addSample}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium shrink-0 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Добавить образец
            </button>
          </div>
        </div>

        {/* Samples Chips */}
        <div className="mt-3 flex items-center gap-2 flex-wrap">
          {testResults.samples.map((sampleId) => (
            <div
              key={sampleId}
              className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border border-indigo-200 rounded-lg text-indigo-900 text-xs font-medium shadow-xs"
            >
              <span>{sampleId}</span>
              {testResults.samples.length > 1 && (
                <button
                  onClick={() => removeSample(sampleId)}
                  className="text-indigo-400 hover:text-rose-600 ml-1"
                  title="Удалить колонку образца"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Legend / Pre-table notes */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Пояснения к таблице / Условные обозначения (перед результатами)
        </label>
        <textarea
          rows={2}
          value={testResults.legend}
          onChange={(e) => updateLegend(e.target.value)}
          placeholder="Рмакс - максимальное избыточное рабочее давление... Рисп - давление при испытании..."
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 outline-none font-mono"
        />
      </div>

      {/* Быстрый ввод Рмакс для герметичности и прочности */}
      <div className="bg-gradient-to-r from-indigo-50/90 via-sky-50/80 to-white p-5 rounded-xl border border-indigo-200/90 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-2.5 border-b border-indigo-100">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-600 text-white rounded-lg shadow-xs">
              <Gauge className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">
                Быстрый расчет давления (Герметичность и Статическая прочность)
              </h4>
              <p className="text-[11px] text-slate-600">
                Введите <strong className="font-semibold text-indigo-900">Рмакс</strong> 1 раз — автоматически рассчитаются и заполнятся все 3 колонки образцов:
                герметичность (<strong className="font-semibold text-indigo-900">Рисп = 1,5 × Рмакс</strong>) и статическая прочность (<strong className="font-semibold text-indigo-900">Рисп = 2,5 × Рмакс</strong>).
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-3">
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Рмакс, МПа:
            </label>
            <div className="relative">
              <input
                type="text"
                value={pMaxInput}
                onChange={(e) => setPMaxInput(e.target.value)}
                placeholder="1,0 или 1,6"
                className="w-full px-3 py-2 bg-white border border-indigo-300 rounded-lg text-xs font-bold text-indigo-900 focus:ring-2 focus:ring-indigo-500 outline-none pr-12 shadow-xs"
              />
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-slate-400 pointer-events-none">
                МПа
              </span>
            </div>
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Температура воды (Твод):
            </label>
            <div className="relative">
              <input
                type="text"
                value={waterTempInput}
                onChange={(e) => setWaterTempInput(e.target.value)}
                placeholder="22"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none pr-8"
              />
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-slate-400 pointer-events-none">
                °С
              </span>
            </div>
          </div>

          {/* Quick preset chips */}
          <div className="sm:col-span-3 flex items-center gap-1.5 pb-0.5">
            <span className="text-[10px] text-slate-500 font-medium shrink-0">Частые:</span>
            <button
              type="button"
              onClick={() => {
                setPMaxInput('1,0');
                applyPressureToBothRows('1,0');
              }}
              className="px-2 py-1 bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 rounded text-[11px] font-semibold transition-colors shadow-xs"
            >
              1,0 МПа
            </button>
            <button
              type="button"
              onClick={() => {
                setPMaxInput('1,6');
                applyPressureToBothRows('1,6');
              }}
              className="px-2 py-1 bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 rounded text-[11px] font-semibold transition-colors shadow-xs"
            >
              1,6 МПа
            </button>
            <button
              type="button"
              onClick={() => {
                setPMaxInput('1,2');
                applyPressureToBothRows('1,2');
              }}
              className="px-2 py-1 bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 rounded text-[11px] font-semibold transition-colors shadow-xs"
            >
              1,2 МПа
            </button>
          </div>

          <div className="sm:col-span-3">
            <button
              type="button"
              onClick={() => applyPressureToBothRows()}
              className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm hover:shadow transition-all"
            >
              <Check className="w-4 h-4" />
              <span>Заполнить 3 столбца</span>
            </button>
          </div>
        </div>

        {/* Calculated Preview Indicators */}
        <div className="mt-3 pt-2.5 border-t border-indigo-100 flex flex-wrap items-center gap-4 text-[11px]">
          <span className="text-slate-500 font-medium">Будет рассчитано:</span>
          <div className="flex items-center gap-1.5 bg-white/80 px-2 py-0.5 rounded border border-indigo-100">
            <span className="text-slate-600">Герметичность (×1,5):</span>
            <span className="font-bold text-indigo-700">
              Рисп = {formatCommaNum(parseInputNumber(pMaxInput) * 1.5)} МПа
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-white/80 px-2 py-0.5 rounded border border-indigo-100">
            <span className="text-slate-600">Статическая прочность (×2,5):</span>
            <span className="font-bold text-indigo-700">
              Рисп = {formatCommaNum(parseInputNumber(pMaxInput) * 2.5)} МПа
            </span>
          </div>
          {appliedNotification && (
            <span className="text-emerald-700 font-bold flex items-center gap-1 animate-fade-in ml-auto">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              {appliedNotification}
            </span>
          )}
        </div>
      </div>

      {/* Test Results Rows */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4 border-b pb-3 border-slate-100">
          <div className="flex items-center gap-2 text-slate-800 font-semibold text-base">
            <ClipboardList className="w-5 h-5 text-indigo-600" />
            <span>10. Таблица результатов испытаний</span>
          </div>
          <button
            onClick={addRow}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Добавить показатель</span>
          </button>
        </div>

        <div className="space-y-4">
          {testResults.rows.map((row, idx) => (
            <div
              key={row.id || `row-idx-${idx}-${row.num}`}
              className="p-4 bg-slate-50/70 border border-slate-200 rounded-xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-slate-800 text-white text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {renderWithSuperscriptFootnotes(row.parameter || `Показатель #${idx + 1}`)}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => moveRow(idx, 'up')}
                    disabled={idx === 0}
                    className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded hover:bg-slate-200"
                    title="Поднять"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => moveRow(idx, 'down')}
                    disabled={idx === testResults.rows.length - 1}
                    className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded hover:bg-slate-200"
                    title="Опустить"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => removeRow(idx)}
                    className="p-1 text-rose-500 hover:text-rose-700 rounded hover:bg-rose-50 ml-2"
                    title="Удалить строку"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="md:col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Наименование показателя
                    </label>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-400">Сноска:</span>
                      {['¹)', '²)', '³)', '⁴)', '⁵)'].map((fn) => (
                        <button
                          key={fn}
                          type="button"
                          onClick={() => {
                            const cur = row.parameter || '';
                            updateRow(idx, 'parameter', `${cur.trim()} ${fn}`);
                          }}
                          className="px-1 py-0.5 text-[10px] font-bold bg-slate-200 hover:bg-indigo-100 hover:text-indigo-700 text-slate-700 rounded"
                          title={`Добавить сноску ${fn}`}
                        >
                          {fn}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    type="text"
                    value={row.parameter}
                    onChange={(e) => updateRow(idx, 'parameter', e.target.value)}
                    placeholder="Маркировка, Толщина стенки, Статическая прочность..."
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Ед. изм.
                  </label>
                  <input
                    type="text"
                    value={row.unit}
                    onChange={(e) => updateRow(idx, 'unit', e.target.value)}
                    placeholder="-, мм, МПа, кг..."
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    НД на испытания
                  </label>
                  <input
                    type="text"
                    value={row.standard}
                    onChange={(e) => updateRow(idx, 'standard', e.target.value)}
                    placeholder="ГОСТ 31311-2022 п. 8.1..."
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              {/* Sample values inputs */}
              <div className="pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Результаты испытаний по образцам:
                  </label>
                  {row.parameter.toLowerCase().includes('герметич') && (
                    <div className="flex items-center gap-1.5 bg-indigo-50/80 px-2 py-1 rounded border border-indigo-200 text-[11px]">
                      <span className="text-indigo-800 font-medium">Герметичность:</span>
                      <button
                        type="button"
                        onClick={() => fillRowPressure(idx, 1.5)}
                        className="px-2 py-0.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-semibold text-[10px] shadow-xs flex items-center gap-1"
                        title="Заполнить все 3 столбца по формуле Рисп = 1,5 × Рмакс"
                      >
                        <RefreshCw className="w-3 h-3" />
                        Заполнить все 3 столбца (Рисп = {formatCommaNum(parseInputNumber(pMaxInput) * 1.5)} МПа)
                      </button>
                    </div>
                  )}
                  {row.parameter.toLowerCase().includes('статическ') && row.parameter.toLowerCase().includes('прочност') && (
                    <div className="flex items-center gap-1.5 bg-indigo-50/80 px-2 py-1 rounded border border-indigo-200 text-[11px]">
                      <span className="text-indigo-800 font-medium">Прочность:</span>
                      <button
                        type="button"
                        onClick={() => fillRowPressure(idx, 2.5)}
                        className="px-2 py-0.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-semibold text-[10px] shadow-xs flex items-center gap-1"
                        title="Заполнить все 3 столбца по формуле Рисп = 2,5 × Рмакс"
                      >
                        <RefreshCw className="w-3 h-3" />
                        Заполнить все 3 столбца (Рисп = {formatCommaNum(parseInputNumber(pMaxInput) * 2.5)} МПа)
                      </button>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {testResults.samples.map((s) => {
                    const val = row.results[s] || '';
                    const hasFootnote = /([⁰¹²³⁴⁵⁶⁷⁸⁹]+[)]?|[0-9]{1,2}\)|\*{1,3})/.test(val);
                    return (
                      <div key={s} className="bg-white p-2 border border-slate-200 rounded-md">
                        <div className="flex items-center justify-between mb-1">
                          <div className="text-[10px] font-bold text-indigo-700">{s}</div>
                          <div className="flex items-center gap-1">
                            {hasFootnote && (
                              <div className="text-[10px] text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded font-medium flex items-center gap-1 border border-indigo-100">
                                <span className="text-slate-500 font-normal">Вид:</span>
                                <span className="font-semibold">{renderWithSuperscriptFootnotes(val)}</span>
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                updateSampleResult(idx, s, `${val.trim()} ²)`);
                              }}
                              className="px-1 py-0.5 text-[9px] font-bold bg-slate-100 hover:bg-indigo-100 hover:text-indigo-700 text-slate-600 rounded"
                              title="Добавить сноску ²)"
                            >
                              +²)
                            </button>
                          </div>
                        </div>
                        <textarea
                          rows={2}
                          value={val}
                          onChange={(e) => updateSampleResult(idx, s, e.target.value)}
                          placeholder="соответствует 2) / 1,32 / Выдерживает..."
                          className="w-full text-xs p-1 border border-slate-200 rounded focus:ring-1 focus:ring-indigo-500 outline-none"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footnotes Section */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 border-b pb-2 border-slate-100">
          <div>
            <div className="text-xs font-semibold text-slate-700">
              Сноски и примечания к таблице результатов (1), 2), 3)...)
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Сноски (1), 2), 3)... или *) автоматически отображаются в верхнем регистре (надстрочным знаком) в ячейках таблицы и в документе/DOCX.
            </div>
          </div>
          <button
            onClick={addFootnote}
            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-medium flex items-center gap-1 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" /> Добавить сноску
          </button>
        </div>

        <div className="space-y-2">
          {testResults.footnotes.map((fn, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <input
                type="text"
                value={fn}
                onChange={(e) => updateFootnote(idx, e.target.value)}
                className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
              />
              <button
                onClick={() => removeFootnote(idx)}
                className="text-rose-500 hover:text-rose-700 p-1.5 rounded hover:bg-rose-50"
                title="Удалить сноску"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
