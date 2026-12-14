import React from 'react';

export interface FootnoteToken {
  text: string;
  isFootnote: boolean;
  leadingSpace?: string;
}

export function normalizeSuperscriptText(s: string): string {
  const map: Record<string, string> = {
    '⁰': '0',
    '¹': '1',
    '²': '2',
    '³': '3',
    '⁴': '4',
    '⁵': '5',
    '⁶': '6',
    '⁷': '7',
    '⁸': '8',
    '⁹': '9',
  };
  return s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (ch) => map[ch] || ch);
}

/**
 * Parses text and detects footnote references:
 * - Inside table cells: e.g. "соответствует 2)", "08\22-1 1)", "соответствует 2), 3)"
 * - Unicode superscripts: e.g. "соответствует ²)", "ID 12/30-9¹)", "Комплектность ³)", "Номинальный тепловой поток ⁴)"
 * - Table headers: "Результаты испытаний для образцов: 1)"
 * - Asterisk notes: "акт отбора образцов*", "образцы**"
 * - Footnote list markers: "1) Идентификационный номер...", "2) См. Мнения..."
 *
 * Avoids false positives like "(Таблица 1)", "п. 5.11", "22°С", "1,75", "1,0МПа".
 */
export function parseFootnoteTokens(text: string): FootnoteToken[] {
  if (!text) return [{ text: '', isFootnote: false }];

  // Regex matching footnote references:
  // 1. Optional leading whitespace
  // 2. Either unicode superscript digits with optional ')' e.g. "¹)", "²)", "³",
  //    or 1-2 digits followed by ')' e.g. "1)", "2)", or 1-3 asterisks e.g. "*", "**"
  // Followed by lookahead for separator, punctuation, parenthesis or end of line
  const regex = /(\s*)([⁰¹²³⁴⁵⁶⁷⁸⁹]+[)]?|[0-9]{1,2}\)|\*{1,3})(?=[,\s;:.)]|$)/g;
  const tokens: FootnoteToken[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const prefix = text.slice(0, match.index);
    const openParens = (prefix.match(/\(/g) || []).length;
    const closeParens = (prefix.match(/\)/g) || []).length;

    // Guard: ignore if inside unclosed parenthesis like "(Таблица 1)" or "(рис. 2)"
    if (openParens > closeParens) continue;

    // Guard: ignore if preceded by words like "таблица", "рис.", "п."
    if (/(?:таблиц[а-я]|табл\.|рис\.|рисун[а-я]*|п\.|пункт[а-я]*)\s*$/i.test(prefix.trim())) {
      continue;
    }

    // Guard: ignore area/volume units without parens like "дм²", "м²", "см²", "мм²", "м³"
    if (!match[2].includes(')') && /(?:дм|см|мм|м|m|dm|cm|mm)$/i.test(prefix.trim())) {
      continue;
    }

    if (match.index > lastIndex) {
      tokens.push({ text: text.slice(lastIndex, match.index), isFootnote: false });
    }

    tokens.push({
      text: match[2],
      isFootnote: true,
      leadingSpace: match[1],
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ text: text.slice(lastIndex), isFootnote: false });
  }

  return tokens.length > 0 ? tokens : [{ text, isFootnote: false }];
}

/**
 * React helper that renders text with superscript footnotes (<sup className="...">)
 * Handles multiline strings cleanly.
 */
export function renderWithSuperscriptFootnotes(text: string | null | undefined): React.ReactNode {
  if (!text) return text ?? '';

  const lines = String(text).split('\n');
  return (
    <>
      {lines.map((line, lineIdx) => {
        const tokens = parseFootnoteTokens(line);
        return (
          <React.Fragment key={lineIdx}>
            {lineIdx > 0 && <br />}
            {tokens.map((token, tIdx) => {
              if (token.isFootnote) {
                const displayText = normalizeSuperscriptText(token.text);
                return (
                  <sup
                    key={tIdx}
                    className="text-[75%] font-bold leading-none align-super text-gray-900 inline-block px-0.5 select-text"
                    style={{ verticalAlign: 'super', fontSize: '0.72em' }}
                  >
                    {displayText}
                  </sup>
                );
              }
              return <React.Fragment key={tIdx}>{token.text}</React.Fragment>;
            })}
          </React.Fragment>
        );
      })}
    </>
  );
}
