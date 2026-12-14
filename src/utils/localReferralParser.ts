import { ReferralParsedData, ReferralProduct } from '../types';
import { detectRadiatorTypeFromText } from '../data/radiatorPresets';

/**
 * Robust, 100% offline & local parser for Russian standard referral & sampling documents
 * (Направление на проведение испытаний / Акт отбора образцов / Заявка).
 * Does not require external AI, network calls, or Gemini API keys.
 */
export function parseReferralTextLocally(rawText: string): ReferralParsedData {
  const text = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

  // 1. Referral number and date
  let referralNumber = '';
  let referralDate = '';

  const referralMatch = text.match(
    /(?:направление(?:\s+на\s+проведение\s+испытаний)?|исх\.|заявка|направлени[ея])\s*(?:№|N|#)?\s*([A-Za-zА-Яа-я0-9\/\-\\]+)/i
  );
  if (referralMatch) {
    referralNumber = referralMatch[1].trim();
  }

  const dateMatch = text.match(
    /(?:от\s*)?(\d{2}[.\/]\d{2}[.\/]\d{4}|\d{2}[.\/]\d{2}[.\/]\d{2})/
  );
  if (dateMatch) {
    referralDate = dateMatch[1].replace(/\//g, '.');
  }

  // 2. Sampling Act (Акт отбора)
  let samplingActNumber = referralNumber || '';
  let samplingActDate = referralDate || '';
  let samplingActFull = '';

  const actMatch = text.match(
    /(?:акт(?:\s+отбора(?:\s+образцов(?:\s*\(проб\))?)?)?)\s*(?:№|N|#)?\s*([A-Za-zА-Яа-я0-9\/\-\\]+)(?:\s+от\s+(\d{2}[.\/]\d{2}[.\/]\d{4}))?/i
  );
  if (actMatch) {
    if (actMatch[1]) samplingActNumber = actMatch[1].trim();
    if (actMatch[2]) samplingActDate = actMatch[2].replace(/\//g, '.');
  }
  if (samplingActNumber) {
    samplingActFull = `Акт отбора образцов (проб) ${samplingActNumber}${samplingActDate ? ` от ${samplingActDate}` : ''}`;
  }

  // 3. Certification Body (Орган по сертификации / Заявитель)
  let certName = '';
  let certAddress = '';
  let certPhone = '';
  let certEmail = '';
  let certAccreditation = '';

  const certMatch = text.match(
    /(?:орган\s+по\s+сертификации|осп\s+ооо|заявитель|орган\s+по\s+сертификации\s+продукции)[:\s]+([^\n\r]+)/i
  );
  if (certMatch) {
    certName = certMatch[1].trim();
    if (!certName.toLowerCase().includes('орган')) {
      certName = `ОРГАН ПО СЕРТИФИКАЦИИ ПРОДУКЦИИ ${certName}`;
    }
  } else {
    // Look for lines starting with ОРГАН ПО СЕРТИФИКАЦИИ
    const orgLine = lines.find((l) => /орган\s+по\s+сертификации/i.test(l));
    if (orgLine) certName = orgLine;
  }

  // Accreditation number (RA.RU...)
  const accMatch = text.match(/(RA\.RU\.[0-9A-Za-zА-Яа-я]+)/i);
  if (accMatch) {
    certAccreditation = accMatch[1].toUpperCase();
  }

  // Phone and Email
  const phoneMatch = text.match(/(?:\+7|8)[\s\-\(]?\d{3}[\s\-\)]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}/);
  if (phoneMatch) certPhone = phoneMatch[0];

  const emailMatch = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  if (emailMatch) certEmail = emailMatch[0];

  // Address
  const certAddrMatch = text.match(/(?:место\s+нахождения|адрес(?:\s+органа)?|юридический\s+адрес)[:\s]+([^\n\r]+)/i);
  if (certAddrMatch) {
    certAddress = certAddrMatch[1].trim();
  }

  // 4. Laboratory
  let labName = 'испытательная лаборатория «НИИ ИКСЭл»';
  let labAccreditation = 'RA.RU.21PP37';
  let labAddress = '601021, Владимирская область, м. р-н Киржачский, г. п. город Киржач, мкр. Красный Октябрь, ул. Первомайская, д. 1/87, этаж 3, помещ. 174';

  const labMatch = text.match(/(?:испытательная\s+лаборатория|ил|лаборатори[яи])[:\s]+([^\n\r]+)/i);
  if (labMatch) {
    labName = labMatch[1].trim();
  }
  const labAccMatch = text.match(/(?:аттестат|аккредитац[ие][яй])\s*(?:№|N|#)?\s*(RA\.RU\.[0-9A-Za-zА-Яа-я]+)/i);
  if (labAccMatch) {
    labAccreditation = labAccMatch[1].toUpperCase();
  }

  // 5. Manufacturer (Изготовитель / Производитель)
  let manufacturer = '';
  let manufacturerAddress = '';

  const mfgMatch = text.match(
    /(?:изготовитель|производитель|завод-изготовитель|фирма-изготовитель)[:\s]+([^\n\r]+)/i
  );
  if (mfgMatch) {
    manufacturer = mfgMatch[1].trim();
  }

  const mfgAddrMatch = text.match(
    /(?:адрес\s+(?:места\s+осуществления\s+деятельности\s+по\s+изготовлению|производства|изготовителя))[:\s]+([^\n\r]+)/i
  );
  if (mfgAddrMatch) {
    manufacturerAddress = mfgAddrMatch[1].trim();
  }

  // 6. Expert / Responsible Person
  let expertName = '';
  const expertMatch = text.match(/(?:эксперт|ответственный|руководитель|инженер|испытатель)[:\s]+([^\n\r]+)/i);
  if (expertMatch) {
    expertName = expertMatch[1].trim();
  }

  // 7. Products Extraction (Радиаторы)
  const products: ReferralProduct[] = [];

  // Patterns for splitting products:
  // e.g. "1. Радиаторы отопления...", "Позиция 1: ...", table rows, or lines mentioning радиатор / секцион / панельн / конвектор
  const productBlocks: string[] = [];

  // Try finding numbered items first: 1. ... 2. ... or Позиция 1 ...
  const regexNumbered = /(?:^|\n)(?:\d+[\.\)]|\bпозиция\s*№?\s*\d+[:\s]|\bобразец\s*№?\s*\d+[:\s])\s*([^\n\r]+(?:\n(?!(?:\d+[\.\)]|\bпозиция|\bобразец|[А-ЯA-Z\s]{4,}:))[^\n\r]+)*)/gi;
  let match;
  while ((match = regexNumbered.exec(text)) !== null) {
    const itemText = match[0].trim();
    if (
      itemText.toLowerCase().includes('радиатор') ||
      itemText.toLowerCase().includes('конвектор') ||
      itemText.toLowerCase().includes('отопител') ||
      itemText.toLowerCase().includes('модел') ||
      itemText.toLowerCase().includes('тип')
    ) {
      productBlocks.push(itemText);
    }
  }

  // Fallback: look for lines containing "радиатор"
  if (productBlocks.length === 0) {
    lines.forEach((line) => {
      if (
        (line.toLowerCase().includes('радиатор') || line.toLowerCase().includes('конвектор')) &&
        line.length > 15
      ) {
        productBlocks.push(line);
      }
    });
  }

  // If still nothing, check if entire text mentions radiator
  if (productBlocks.length === 0 && (text.toLowerCase().includes('радиатор') || text.toLowerCase().includes('отопит'))) {
    productBlocks.push(text.slice(0, 300));
  }

  // Parse each extracted product block
  productBlocks.forEach((block, idx) => {
    let pName = block
      .replace(/^(?:\d+[\.\)]|\bпозиция\s*№?\s*\d+[:\s]|\bобразец\s*№?\s*\d+[:\s])\s*/i, '')
      .replace(/\s+/g, ' ')
      .trim();

    // Extract sample count (e.g. 3 шт, 1 шт)
    let sampleCount = 3;
    const countMatch = block.match(/(\d+)\s*(?:шт|штук|образц)/i);
    if (countMatch) {
      sampleCount = parseInt(countMatch[1], 10) || 3;
    }

    // Extract standard doc
    let standardDoc = 'ГОСТ 31311-2022';
    const gostMatch = block.match(/(ГОСТ\s*[\d\.\-]+(?:-\d+)?)/i) || text.match(/(ГОСТ\s*31311-[\d]+)/i);
    if (gostMatch) {
      standardDoc = gostMatch[1];
    }

    // Clean up trailing parts from name
    pName = pName.replace(/,\s*\d+\s*шт[\s\S]*$/i, '').trim();

    // Detect exact radiator type for this product from the product name & block first
    let detectedType = detectRadiatorTypeFromText(pName + ' ' + block);
    if (!detectedType) {
      detectedType = detectRadiatorTypeFromText(text);
    }

    // Type-specific indicators from GOST 31311-2022
    let indicators: string[] = [
      'п.5.2 герметичность - пробное давление превышающее в 1,5 раза максимальное рабочее давление',
      'п.5.3 гидравлические испытания на статическую прочность',
      'п.5.4 Номинальный тепловой поток',
      'п.5.5 качество защитно-декоративного лакокрасочного покрытия',
      'п.5.6 отсутствие заусенцев, острых кромок и других дефектов',
      detectedType === 'cast_iron'
        ? 'п.5.7 Трубные резьбы деталей отопительных приборов (калибры G 1 1/4)'
        : detectedType === 'convector'
        ? 'п.5.7 Трубные резьбы деталей отопительных приборов (калибры G 3/4)'
        : detectedType === 'steel_panel' || detectedType === 'steel_tubular'
        ? 'п.5.7 Трубные резьбы деталей отопительных приборов (калибры G 1/2)'
        : 'п.5.7 Трубные резьбы деталей отопительных приборов (калибры G 1)',
      detectedType === 'steel_panel'
        ? 'п.5.10.1 Толщина стенки панели (не менее 1,15 мм)'
        : detectedType === 'steel_tubular'
        ? 'п.5.13.1 Толщина стенки коллектора (не менее 1,15 мм) и вертикального канала (не менее 0,8 мм)'
        : detectedType === 'cast_iron'
        ? 'п.5.9.3 Толщина чугунной стенки (не менее 2,7 мм), п.5.9.1 смещение плоскостей (не более 2 мм)'
        : detectedType === 'convector'
        ? 'п.5.14.4 Толщина стенки трубы на 3 участках, п.5.14.1 доступ для очистки, п.5.14.3 оребрение'
        : 'п.5.11.1 Толщина стенки (алюминий ≥1,5 мм, закладная биметалла ≥0,8 мм)',
      'п.5.18 комплектность',
      'п.5.19 маркировка и упаковка',
    ];

    products.push({
      index: idx + 1,
      name: pName || `Образец отопительного прибора #${idx + 1}`,
      unit: 'шт',
      sampleCount,
      manufactureDate: '2026',
      standardDoc,
      indicators,
      detectedType,
    });
  });

  // If no products found at all, create a clean default entry
  if (products.length === 0) {
    const detectedType = detectRadiatorTypeFromText(text);
    products.push({
      index: 1,
      name: 'Радиатор отопления (наименование из направления)',
      unit: 'шт',
      sampleCount: 3,
      manufactureDate: '2026',
      standardDoc: 'ГОСТ 31311-2022',
      detectedType,
      indicators: [
        'п.5.2 герметичность',
        'п.5.3 статическая прочность',
        'п.5.4 Номинальный тепловой поток',
        'п.5.5 качество защитного покрытия',
        detectedType === 'steel_panel'
          ? 'п.5.10 Толщина стенки панели'
          : 'п.5.11 Толщина стенки радиатора',
        'п.5.18 комплектность',
        'п.5.19 маркировка',
      ],
    });
  }

  return {
    referralNumber: referralNumber || '01202',
    referralDate: referralDate || new Date().toLocaleDateString('ru-RU'),
    certificationBody: {
      name: certName || 'ОРГАН ПО СЕРТИФИКАЦИИ ПРОДУКЦИИ',
      address: certAddress,
      phone: certPhone,
      email: certEmail,
      accreditationNumber: certAccreditation,
    },
    laboratory: {
      name: labName,
      accreditationNumber: labAccreditation,
      address: labAddress,
    },
    samplingActNumber,
    samplingActDate,
    samplingActFull,
    manufacturer: manufacturer || 'Изготовитель из направления',
    manufacturerAddress: manufacturerAddress,
    expertName: expertName,
    products,
  };
}
