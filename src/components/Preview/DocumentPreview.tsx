import React from 'react';
import { TestProtocol } from '../../types';
import { NIIXL_LOGO_PNG_BASE64, ACCREDITATION_MARK_PNG_BASE64 } from '../../data/imagesBase64';
import { renderWithSuperscriptFootnotes } from '../../utils/footnoteFormatter';

interface DocumentPreviewProps {
  protocol: TestProtocol;
  scale?: number;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({ protocol, scale = 1 }) => {
  const { labHeader, generalInfo, equipment, testResults, interpretations, notesSection } = protocol;

  const logoSrc = labHeader.logoBase64
    ? (labHeader.logoBase64.startsWith('data:') ? labHeader.logoBase64 : `data:image/png;base64,${labHeader.logoBase64}`)
    : `data:image/png;base64,${NIIXL_LOGO_PNG_BASE64}`;

  const accreditationMarkSrc = labHeader.accreditationMarkBase64
    ? (labHeader.accreditationMarkBase64.startsWith('data:') ? labHeader.accreditationMarkBase64 : `data:image/png;base64,${labHeader.accreditationMarkBase64}`)
    : `data:image/png;base64,${ACCREDITATION_MARK_PNG_BASE64}`;

  const samples = testResults.samples || ['0607261-19', '0607261-21', '0607261-24'];
  const totalPages = 8;

  // Equipment split: Page 2 (1-10), Page 3 (11-20)
  const equipmentPage1 = equipment.slice(0, 10);
  const equipmentPage2 = equipment.slice(10);

  const renderPageHeader = () => (
    <div className="flex justify-between items-center text-[11px] text-gray-700 pb-2 mb-3 border-b border-gray-200">
      <img src={logoSrc} alt="НИИ ИКСЭл" className="h-6 object-contain" />
      <span className="text-[10px] text-gray-400 font-mono tracking-wider">ИЛ «НИИ «ИКСЭл»</span>
    </div>
  );

  const renderPageFooter = (pageNum: number) => (
    <div className="text-right text-[11px] text-gray-700 mt-auto pt-3 border-t border-gray-200">
      Протокол №{protocol.protocolNumber} Страница {pageNum} из {totalPages}
    </div>
  );

  const pageContainerStyle: React.CSSProperties = {
    width: '210mm',
    minHeight: '297mm',
    padding: '15mm 12mm 15mm 20mm', // standard GOST left 20mm, right 12mm
    fontFamily: '"Times New Roman", "PT Serif", serif',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    color: '#000000',
    marginBottom: '2rem',
    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
  };

  return (
    <div
      id="print-document-container"
      className="mx-auto select-text font-serif text-[12px] leading-snug"
      style={{
        transform: scale !== 1 ? `scale(${scale})` : undefined,
        transformOrigin: 'top center',
      }}
    >
      {/* ==========================================
          PAGE 1: Organization, Header, Approval, Title, Table 1-8
          ========================================== */}
      <div style={pageContainerStyle} className="print:shadow-none print:m-0 print:mb-0">
        <div>
          {/* Top Page 1 Header: Left-aligned Logo & Accreditation Mark */}
          <div className="flex flex-col items-start gap-2 mb-3">
            <img src={logoSrc} alt="НИИ ИКСЭл" className="h-6 object-contain" />
            <img src={accreditationMarkSrc} alt="Знак национальной системы аккредитации" className="h-16 object-contain" />
          </div>

          {/* Organization Header (Centered across full width) */}
          <div className="text-center space-y-0.5 mb-3">
            <div className="font-bold text-[13.5px] leading-snug">
              Общество с ограниченной ответственностью<br />
              «Научно-исследовательский институт «ИКСЭл»<br />
              (ООО «НИИ «ИКСЭл»)
            </div>
            <div className="text-[11.5px] text-gray-800 leading-tight">
              Адрес: {labHeader.legalAddress}
            </div>
            <div className="font-bold text-[12.5px] pt-1">
              Испытательная лаборатория
            </div>
            <div className="text-[11.5px] text-gray-800 leading-tight">
              Адрес: {labHeader.labActivityAddress}
            </div>
            <div className="text-[11.5px] text-gray-800 leading-tight">
              {labHeader.contacts}
            </div>
            <div className="font-bold text-[12px] text-gray-900 pt-1">
              Уникальный номер записи в реестре аккредитованных лиц: {labHeader.accreditationNumber}
            </div>
          </div>

          {/* Approver Block: 2 Columns (Left: М.П., Right: УТВЕРЖДАЮ) */}
          <div className="grid grid-cols-2 items-center my-3.5 pt-1">
            <div className="text-center font-bold text-[15px] text-gray-900">
              М.П.
            </div>
            <div className="text-left font-bold text-[12px] leading-snug pl-12">
              <div className="uppercase">УТВЕРЖДАЮ</div>
              <div>{labHeader.approverPosition}</div>
              <div>{labHeader.approverOrg}</div>

              {labHeader.includeStamp && (
                <div className="relative h-10 my-0.5 flex items-center justify-start">
                  <div className="absolute left-10 -top-4 w-24 h-24 border-2 border-blue-600/70 rounded-full flex flex-col items-center justify-center text-[6.5px] text-blue-700/80 font-sans uppercase font-bold text-center p-1 pointer-events-none transform -rotate-12 border-dashed">
                    <div className="text-[5.5px] tracking-tighter">РОССИЙСКАЯ ФЕДЕРАЦИЯ</div>
                    <div className="my-0.5 font-extrabold text-[7.5px] text-blue-900">ИЛ «НИИ «ИКСЭл»</div>
                    <div className="text-[4.5px]">АККРЕДИТОВАННОЕ ЛИЦО</div>
                    <div className="text-[5.5px] font-mono">{labHeader.accreditationNumber}</div>
                  </div>
                  <div className="text-blue-900 italic text-lg tracking-widest font-semibold pl-4 transform -rotate-3 z-10 opacity-90">
                    Маслов
                  </div>
                </div>
              )}

              <div className="mt-1">
                ____________ /{labHeader.approverName}/
              </div>
            </div>
          </div>

          {/* Title */}
          <div className="text-center font-bold text-[15px] my-3">
            Протокол испытаний № {protocol.protocolNumber} от {protocol.protocolDate}
          </div>

          {/* General Info Table (1-8) */}
          <table className="w-full border-collapse border border-black text-[11.5px] leading-tight">
            <tbody>
              <tr className="border border-black">
                <td className="w-8 border border-black text-center font-bold p-1.5 align-top">1</td>
                <td className="w-[45%] border border-black font-bold p-1.5 align-top">
                  Место осуществление лабораторной деятельности
                </td>
                <td className="border border-black p-1.5 align-top">
                  {generalInfo.labActivityPlace}
                </td>
              </tr>
              <tr className="border border-black">
                <td className="border border-black text-center font-bold p-1.5 align-top">2</td>
                <td className="border border-black font-bold p-1.5 align-top">
                  Наименование образца испытаний ( количество в шт)
                </td>
                <td className="border border-black p-1.5 align-top">
                  {generalInfo.sampleName}
                </td>
              </tr>
              <tr className="border border-black">
                <td className="border border-black text-center font-bold p-1.5 align-top">3</td>
                <td className="border border-black font-bold p-1.5 align-top">
                  Основание для проведения испытаний
                </td>
                <td className="border border-black p-1.5 align-top">
                  {generalInfo.reason}
                </td>
              </tr>
              <tr className="border border-black">
                <td className="border border-black text-center font-bold p-1.5 align-top">4</td>
                <td className="border border-black font-bold p-1.5 align-top">
                  Предприятие-изготовитель, страна
                </td>
                <td className="border border-black p-1.5 align-top">
                  {generalInfo.manufacturer}
                </td>
              </tr>
              <tr className="border border-black">
                <td className="border border-black text-center font-bold p-1.5 align-top">5</td>
                <td className="border border-black font-bold p-1.5 align-top">
                  <div>Наименование и контактные данные Заказчика</div>
                  <div className="font-normal mt-0.5">Юридический адрес, так и Фактический адрес места осуществления деятельности Заказчика</div>
                </td>
                <td className="border border-black p-1.5 align-top whitespace-pre-line">
                  {generalInfo.customerInfo}
                </td>
              </tr>
              <tr className="border border-black">
                <td className="border border-black text-center font-bold p-1.5 align-top">6</td>
                <td className="border border-black font-bold p-1.5 align-top">
                  {renderWithSuperscriptFootnotes('№, дата акта отбора образцов*')}
                </td>
                <td className="border border-black p-1.5 align-top">
                  {generalInfo.samplingAct}
                </td>
              </tr>
              <tr className="border border-black">
                <td className="border border-black text-center font-bold p-1.5 align-top">7</td>
                <td className="border border-black font-bold p-1.5 align-top">
                  Дата получения образца
                </td>
                <td className="border border-black p-1.5 align-top">
                  {generalInfo.sampleReceiptDate}
                </td>
              </tr>
              <tr className="border border-black">
                <td className="border border-black text-center font-bold p-1.5 align-top">8</td>
                <td className="border border-black font-bold p-1.5 align-top">
                  Сроки проведения испытаний
                </td>
                <td className="border border-black p-1.5 align-top">
                  {generalInfo.testingPeriod}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {renderPageFooter(1)}
      </div>

      {/* ==========================================
          PAGE 2: Section 9 - Equipment Table (Items 1 to 11)
          ========================================== */}
      <div style={pageContainerStyle} className="print:shadow-none print:m-0 print:mb-0">
        <div>
          {renderPageHeader()}

          <h3 className="font-bold text-[13.5px] mb-2.5">9. Средства измерений</h3>

          <table className="w-full border-collapse border border-black text-[10.5px] leading-tight">
            <thead>
              <tr className="border border-black bg-gray-50/70">
                <th className="w-7 border border-black p-1 text-center font-bold">№</th>
                <th className="w-[26%] border border-black p-1 text-center font-bold">Оборудование</th>
                <th className="w-[16%] border border-black p-1 text-center font-bold">Измеряемая величина</th>
                <th className="w-[16%] border border-black p-1 text-center font-bold">Диапазон измеряемых величин</th>
                <th className="w-[17%] border border-black p-1 text-center font-bold leading-tight">
                  Класс точности (разряд), погрешность и (или) неопределенность (класс, разряд)
                </th>
                <th className="w-[20%] border border-black p-1 text-center font-bold">Данные о поверке/калибровке</th>
              </tr>
            </thead>
            <tbody>
              {equipmentPage1.map((eq, idx) => (
                <tr key={eq.id || idx} className="border border-black">
                  <td className="border border-black text-center p-1 align-top">{eq.num || idx + 1}</td>
                  <td className="border border-black p-1 align-top whitespace-pre-line font-medium">{eq.name}</td>
                  <td className="border border-black p-1 align-top">{eq.parameter}</td>
                  <td className="border border-black p-1 align-top whitespace-pre-line">{eq.range}</td>
                  <td className="border border-black p-1 align-top">{eq.accuracy}</td>
                  <td className="border border-black p-1 align-top whitespace-pre-line">{eq.verificationInfo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {renderPageFooter(2)}
      </div>

      {/* ==========================================
          PAGE 3: Section 9 Continued - Equipment Table (Items 12 to 20)
          ========================================== */}
      <div style={pageContainerStyle} className="print:shadow-none print:m-0 print:mb-0">
        <div>
          {renderPageHeader()}

          <table className="w-full border-collapse border border-black text-[10.5px] leading-tight">
            <thead>
              <tr className="border border-black bg-gray-50/70">
                <th className="w-7 border border-black p-1 text-center font-bold">№</th>
                <th className="w-[26%] border border-black p-1 text-center font-bold">Оборудование</th>
                <th className="w-[16%] border border-black p-1 text-center font-bold">Измеряемая величина</th>
                <th className="w-[16%] border border-black p-1 text-center font-bold">Диапазон измеряемых величин</th>
                <th className="w-[17%] border border-black p-1 text-center font-bold leading-tight">
                  Класс точности (разряд), погрешность и (или) неопределенность (класс, разряд)
                </th>
                <th className="w-[20%] border border-black p-1 text-center font-bold">Данные о поверке/калибровке</th>
              </tr>
            </thead>
            <tbody>
              {equipmentPage2.map((eq, idx) => (
                <tr key={eq.id || idx} className="border border-black">
                  <td className="border border-black text-center p-1 align-top">{eq.num || idx + 11}</td>
                  <td className="border border-black p-1 align-top whitespace-pre-line font-medium">{eq.name}</td>
                  <td className="border border-black p-1 align-top">{eq.parameter}</td>
                  <td className="border border-black p-1 align-top whitespace-pre-line">{eq.range}</td>
                  <td className="border border-black p-1 align-top">{eq.accuracy}</td>
                  <td className="border border-black p-1 align-top whitespace-pre-line">{eq.verificationInfo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {renderPageFooter(3)}
      </div>

      {/* ==========================================
          PAGE 4: Section 10 - Test Results (12 rows) + Footnotes
          ========================================== */}
      <div style={pageContainerStyle} className="print:shadow-none print:m-0 print:mb-0">
        <div>
          {renderPageHeader()}

          <h3 className="font-bold text-[13.5px] mb-1">10. Результаты испытаний</h3>
          {testResults.legend && (
            <div className="text-[10px] leading-tight text-gray-800 mb-2 whitespace-pre-line">
              {testResults.legend}
            </div>
          )}

          <table className="w-full border-collapse border border-black text-[10px] leading-tight">
            <thead>
              <tr className="border border-black bg-gray-50/70">
                <th rowSpan={2} className="w-6 border border-black p-1 text-center font-bold">№</th>
                <th rowSpan={2} className="w-[25%] border border-black p-1 text-center font-bold">Наименование показателей</th>
                <th rowSpan={2} className="w-12 border border-black p-1 text-center font-bold">Единицы измерений</th>
                <th colSpan={samples.length} className="border border-black p-1 text-center font-bold">
                  {renderWithSuperscriptFootnotes('Результаты испытаний для образцов: 1)')}
                </th>
                <th rowSpan={2} className="w-[18%] border border-black p-1 text-center font-bold">
                  Нормативные документы на методы испытаний и требования
                </th>
              </tr>
              <tr className="border border-black bg-gray-50/70">
                {samples.map((s, idx) => (
                  <th key={idx} className="border border-black p-1 text-center font-bold">
                    {renderWithSuperscriptFootnotes(s)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {testResults.rows.map((row, idx) => (
                <tr key={row.id ? `${row.id}-${idx}` : `doc-row-${idx}`} className="border border-black">
                  <td className="border border-black text-center p-1 align-top font-bold">{row.num || idx + 1}</td>
                  <td className="border border-black p-1 align-top font-medium whitespace-pre-line">{renderWithSuperscriptFootnotes(row.parameter)}</td>
                  <td className="border border-black text-center p-1 align-top">{renderWithSuperscriptFootnotes(row.unit)}</td>
                  {samples.map((s, sIdx) => (
                    <td key={sIdx} className="border border-black text-center p-1 align-top whitespace-pre-line font-medium">
                      {renderWithSuperscriptFootnotes(row.results[s] || '-')}
                    </td>
                  ))}
                  <td className="border border-black p-1 align-top whitespace-pre-line">{renderWithSuperscriptFootnotes(row.standard)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {testResults.footnotes && testResults.footnotes.length > 0 && (
            <div className="mt-2 space-y-0.5 text-[10px] text-gray-800">
              {testResults.footnotes.map((fn, idx) => (
                <div key={idx}>{renderWithSuperscriptFootnotes(fn)}</div>
              ))}
            </div>
          )}
        </div>

        {renderPageFooter(4)}
      </div>

      {/* ==========================================
          PAGE 5: Section 11 - Opinions & Interpretations + Table 1 (Passport)
          ========================================== */}
      <div style={pageContainerStyle} className="print:shadow-none print:m-0 print:mb-0">
        <div>
          {renderPageHeader()}

          <h3 className="font-bold text-[13.5px] mb-2">11. Мнения и интерпретации:</h3>

          <div className="font-bold text-[12px] mb-1.5">11.1. Экспертные заключения:</div>
          {interpretations.specialStatements && interpretations.specialStatements.length > 0 ? (
            <div className="mb-3 space-y-1 text-[11px] text-gray-900 leading-normal">
              {interpretations.specialStatements.map((stmt, sIdx) => (
                <div key={sIdx} className="text-justify indent-3">
                  {stmt}
                </div>
              ))}
            </div>
          ) : null}

          <div className="font-bold text-[12px] mt-2 mb-1">
            11.2. Соответствие эксплуатационной документации требованиям ГОСТ 31311-2022:
          </div>
          <div className="font-bold text-[11.5px] mb-1.5">
            11.2.1. Требования к содержанию паспорта (ГОСТ 31311-2022, п. 11.2.1)
          </div>

          {interpretations.passportTable && (
            <table className="w-full border-collapse border border-black text-[10px] leading-tight">
              <thead>
                <tr className="border border-black bg-gray-50/70">
                  <th className="w-6 border border-black p-1 text-center font-bold">№</th>
                  <th className="border border-black p-1 text-center font-bold">Раздел паспорта</th>
                  {samples.map((s, sIdx) => (
                    <th key={sIdx} className="border border-black p-1 text-center font-bold w-16">
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {interpretations.passportTable.items.map((item, idx) => (
                  <tr key={item.id || idx} className="border border-black">
                    <td className="border border-black text-center p-1 align-top">{item.num || idx + 1}</td>
                    <td className="border border-black p-1 align-top">{renderWithSuperscriptFootnotes(item.section)}</td>
                    {samples.map((s, sIdx) => (
                      <td key={sIdx} className="border border-black text-center p-1 align-top font-bold">
                        {renderWithSuperscriptFootnotes(item.checks[s] || 'V')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {renderPageFooter(5)}
      </div>

      {/* ==========================================
          PAGE 6: Section 11.2.2 - Manual Checklist Table 2
          ========================================== */}
      <div style={pageContainerStyle} className="print:shadow-none print:m-0 print:mb-0">
        <div>
          {renderPageHeader()}

          <div className="font-bold text-[12px] mb-2">
            11.2.2. Требования к инструкции по монтажу и эксплуатации (ГОСТ 31311-2022, п. 11.2.2)
          </div>

          {interpretations.manualTable && (
            <table className="w-full border-collapse border border-black text-[10.5px] leading-normal">
              <thead>
                <tr className="border border-black bg-gray-50/70">
                  <th className="w-6 border border-black p-1 text-center font-bold">№</th>
                  <th className="border border-black p-1 text-center font-bold">Требования к инструкции по монтажу и эксплуатации</th>
                  {samples.map((s, sIdx) => (
                    <th key={sIdx} className="border border-black p-1 text-center font-bold w-20">
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {interpretations.manualTable.items.map((item, idx) => (
                  <tr key={item.id || idx} className="border border-black">
                    <td className="border border-black text-center p-1.5 align-top font-bold">{item.num || idx + 1}</td>
                    <td className="border border-black p-1.5 align-top">{renderWithSuperscriptFootnotes(item.section)}</td>
                    {samples.map((s, sIdx) => (
                      <td key={sIdx} className="border border-black text-center p-1.5 align-top font-bold">
                        {renderWithSuperscriptFootnotes(item.checks[s] || 'V')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {renderPageFooter(6)}
      </div>

      {/* ==========================================
          PAGE 7: Section 11.3 - Thermal Flow Calculations Table 3
          ========================================== */}
      <div style={pageContainerStyle} className="print:shadow-none print:m-0 print:mb-0">
        <div>
          {renderPageHeader()}

          <div className="font-bold text-[12px] mb-2">
            11.3. Первичные данные для расчета номинального теплового потока электрическим методом:
          </div>

          {interpretations.thermalTable && (
            <table className="w-full border-collapse border border-black text-[11px] leading-normal">
              <thead>
                <tr className="border border-black bg-gray-50/70">
                  <th className="border border-black p-1.5 text-center font-bold w-[45%]">Параметр</th>
                  <th className="border border-black p-1.5 text-center font-bold w-[25%]">Обозначение / Ед.</th>
                  <th className="border border-black p-1.5 text-center font-bold w-[30%]">Значение</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border border-black">
                  <td className="border border-black p-1.5 font-bold">Тепловой поток при нормальных условиях</td>
                  <td className="border border-black p-1.5 text-center font-bold">Q₀ (Вт)</td>
                  <td className="border border-black p-1.5 text-center font-bold">{interpretations.thermalTable.data.nominalFlowQ0 || '1342'}</td>
                </tr>
                <tr className="border border-black">
                  <td className="border border-black p-1.5 font-bold">Тепловой поток по паспорту производителя</td>
                  <td className="border border-black p-1.5 text-center font-bold">Qпасп (Вт)</td>
                  <td className="border border-black p-1.5 text-center font-bold">{interpretations.thermalTable.data.passportFlowDt70 || '1318'}</td>
                </tr>
                <tr className="border border-black">
                  <td className="border border-black p-1.5">Показатель степени характеристики теплоотдачи</td>
                  <td className="border border-black p-1.5 text-center font-bold">n</td>
                  <td className="border border-black p-1.5 text-center">{interpretations.thermalTable.data.exponentN || '1.30'}</td>
                </tr>
                <tr className="border border-black">
                  <td className="border border-black p-1.5">Тепловой поток при ΔT = 70 °C</td>
                  <td className="border border-black p-1.5 text-center">Q₇₀ (Вт)</td>
                  <td className="border border-black p-1.5 text-center">{interpretations.thermalTable.data.flowDt70 || '1342'}</td>
                </tr>
                <tr className="border border-black">
                  <td className="border border-black p-1.5">Тепловой поток при ΔT = 50 °C</td>
                  <td className="border border-black p-1.5 text-center">Q₅₀ (Вт)</td>
                  <td className="border border-black p-1.5 text-center">{interpretations.thermalTable.data.flowDt50 || '868'}</td>
                </tr>
                <tr className="border border-black">
                  <td className="border border-black p-1.5">Тепловой поток при ΔT = 35 °C</td>
                  <td className="border border-black p-1.5 text-center">Q₃₅ (Вт)</td>
                  <td className="border border-black p-1.5 text-center">{interpretations.thermalTable.data.flowDt35 || '546'}</td>
                </tr>
                <tr className="border border-black bg-gray-50/70">
                  <td className="border border-black p-1.5 font-bold">Характеристическое уравнение теплоотдачи</td>
                  <td colSpan={2} className="border border-black p-1.5 text-center font-bold text-[12px]">
                    {interpretations.thermalTable.data.equationFormula || 'Q = 5.378 · ΔT^1.30'}
                  </td>
                </tr>
              </tbody>
            </table>
          )}
        </div>

        {renderPageFooter(7)}
      </div>

      {/* ==========================================
          PAGE 8: Section 11.4 - Coating Quality + Section 12 Notes + Signatures
          ========================================== */}
      <div style={pageContainerStyle} className="print:shadow-none print:m-0 print:mb-0">
        <div>
          {renderPageHeader()}

          <div className="font-bold text-[12px] mb-2">
            11.4. Показатели для определения класса покрытия по ГОСТ 35094-2024:
          </div>

          {interpretations.coatingTable && (
            <div className="mb-3">
              <table className="w-full border-collapse border border-black text-[10px] leading-tight">
                <thead>
                  <tr className="border border-black bg-gray-50/70">
                    <th className="w-6 border border-black p-1 text-center font-bold">№</th>
                    <th className="w-[32%] border border-black p-1 text-center font-bold">Показатель</th>
                    <th className="w-[24%] border border-black p-1 text-center font-bold">Метод измерения</th>
                    {samples.map((s, sIdx) => (
                      <th key={sIdx} className="border border-black p-1 text-center font-bold w-20">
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
                          <tr className="border-t border-black">
                            <td
                              rowSpan={totalSpan}
                              className="border border-black text-center p-1 align-top font-bold"
                            >
                              {row.num || idx + 1}
                            </td>
                            <td className="border-x border-black p-1 align-top font-bold">
                              {renderWithSuperscriptFootnotes(row.parameter)}
                            </td>
                            <td className="border-x border-black p-1 align-top">
                              {renderWithSuperscriptFootnotes(row.method)}
                            </td>
                            {samples.map((s, sIdx) => (
                              <td key={sIdx} className="border-x border-black text-center p-1 align-top">
                                {renderWithSuperscriptFootnotes(row.results[s] || 'отсутствуют')}
                              </td>
                            ))}
                          </tr>
                          {row.subRows.map((sub, subIdx) => {
                            const isLast = subIdx === row.subRows!.length - 1;
                            return (
                              <tr key={subIdx} className={isLast ? 'border-b border-black' : ''}>
                                <td
                                  className={`border-x border-black p-1 align-top ${
                                    isLast ? 'border-b border-black' : ''
                                  }`}
                                >
                                  {renderWithSuperscriptFootnotes(sub.parameter)}
                                </td>
                                <td
                                  className={`border-x border-black p-1 align-top text-gray-800 ${
                                    isLast ? 'border-b border-black' : ''
                                  }`}
                                >
                                  {renderWithSuperscriptFootnotes(sub.method)}
                                </td>
                                {samples.map((s, sIdx) => (
                                  <td
                                    key={sIdx}
                                    className={`border-x border-black text-center p-1 align-top ${
                                      isLast ? 'border-b border-black' : ''
                                    }`}
                                  >
                                    {renderWithSuperscriptFootnotes(sub.results[s] || '-')}
                                  </td>
                                ))}
                              </tr>
                            );
                          })}
                        </React.Fragment>
                      );
                    }

                    return (
                      <tr key={row.id || idx} className="border border-black">
                        <td className="border border-black text-center p-1 align-top font-bold">{row.num || idx + 1}</td>
                        <td className="border border-black p-1 align-top font-bold">{renderWithSuperscriptFootnotes(row.parameter)}</td>
                        <td className="border border-black p-1 align-top text-gray-800">{renderWithSuperscriptFootnotes(row.method)}</td>
                        {samples.map((s, sIdx) => (
                          <td key={sIdx} className="border border-black text-center p-1 align-top">
                            {renderWithSuperscriptFootnotes(row.results[s] || 'отсутствует')}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="mt-1.5 text-[10.5px] text-gray-800 italic">
                {renderWithSuperscriptFootnotes(interpretations.coatingTable.conclusion)}
              </div>
            </div>
          )}

          {/* 12. Notes */}
          <h3 className="font-bold text-[13px] mt-3 mb-1.5">12. Примечания:</h3>
          <div className="space-y-1 text-[11px] text-gray-900 leading-tight">
            {notesSection.notes.map((note, idx) => (
              <div key={idx}>{renderWithSuperscriptFootnotes(note)}</div>
            ))}
          </div>

          <div className="text-center font-bold text-[13.5px] tracking-wider my-4 uppercase">
            {notesSection.endText || 'КОНЕЦ ПРОТОКОЛА'}
          </div>

          {/* Signatures */}
          {notesSection.includeEngineerSignature && (
            <div className="pt-2 text-[12px]">
              <div className="font-bold mb-1">Испытания провел:</div>
              <div className="flex justify-between items-end">
                <div className="font-medium">{notesSection.engineerPosition || 'Инженер-испытатель'}</div>
                <div className="flex items-center gap-2">
                  <span>________________</span>
                  <span className="font-medium">/{notesSection.engineerName || 'Иванов И.И.'}/</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {renderPageFooter(8)}
      </div>
    </div>
  );
};
