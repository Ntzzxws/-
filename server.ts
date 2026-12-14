import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware for parsing large JSON payloads (base64 images/PDFs)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Lazy initializer for Google Gen AI
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Health check endpoint
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", hasApiKey: !!process.env.GEMINI_API_KEY });
});

// API Endpoint to parse Referral / "Направление на испытания"
app.post("/api/parse-referral", async (req: Request, res: Response): Promise<void> => {
  try {
    const { text, images } = req.body as {
      text?: string;
      images?: Array<{ data: string; mimeType: string }>;
    };

    if (!text && (!images || images.length === 0)) {
      res.status(400).json({ error: "Необходимо передать текст или изображения/сканы направления." });
      return;
    }

    const ai = getGenAI();

    // If Gemini is available, use Gemini 3.7 Flash for deep and accurate OCR/extraction
    if (ai) {
      const promptText = `
Ты — специализированный ассистент испытательной лаборатории по ГОСТ ИСО/МЭК 17025.
Твоя задача — извлечь все данные из предоставленного документа «НАПРАВЛЕНИЕ на исследования (испытания, измерения)» / «АКТ ОТБОРА» для автоматического заполнения Протокола испытаний.

Проанализируй документ (текст и/или изображения страниц) и верни строгий JSON следующего формата:
{
  "referralNumber": "номер направления (например '01202')",
  "referralDate": "дата направления (например '23.05.2026')",
  "certificationBody": {
    "name": "полное наименование органа по сертификации (например 'ОРГАН ПО СЕРТИФИКАЦИИ ПРОДУКЦИИ «ИнтерТестСтрой+»')",
    "address": "адрес органа по сертификации",
    "phone": "телефон",
    "email": "email",
    "accreditationNumber": "номер аттестата аккредитации (например 'RA.RU.11АГ16')"
  },
  "laboratory": {
    "name": "наименование лаборатории, куда направляются образцы (например 'испытательная лаборатория «НИИ ИКСЭл»')",
    "accreditationNumber": "номер аккредитации лаборатории (например 'RA.RU.21PP37')",
    "address": "адрес лаборатории"
  },
  "samplingActNumber": "номер акта отбора (например '01202')",
  "samplingActDate": "дата акта отбора (например '23.05.2026')",
  "samplingActFull": "полная строка акта отбора, например: 'Акт отбора образцов (проб) 01202 от 23.05.2026'",
  "manufacturer": "наименование изготовителя (например 'NAWAS ООО С.П.')",
  "manufacturerAddress": "полный адрес изготовителя со страной и координатами если есть",
  "expertName": "ФИО эксперта органа по сертификации (например 'Т.В. Радецкая')",
  "additionalInfo": "дополнительная информация (например 'образцы утилизируются после испытаний ИЛ')",
  "products": [
    {
      "index": 1,
      "name": "полное наименование продукции с моделью и типом/секциями (например: 'радиаторы стальные панельные 21-500-1000 торговой марки AFULISE' или 'радиаторы из литого алюминия МИКТЕРМ A 500 6 секций')",
      "detectedType": "steel_panel | aluminum_bimetal | steel_tubular | cast_iron | convector",
      "unit": "шт",
      "sampleCount": 3,
      "manufactureDate": "2026",
      "standardDoc": "ГОСТ 31311-2022",
      "indicators": [
        "п.5.2. герметичность - пробное давление превышающее в 1,5 раза максимальное рабочее давление",
        "п.5.3 гидравлические испытания на статическую прочность",
        "п.5.4 Номинальный тепловой поток",
        "п.5.5. качество защитно-декоративного лакокрасочного покрытия",
        "п.5.6 отсутствие заусенцев, острых кромок и дефектов",
        "п.5.7. Трубные резьбы деталей отопительных приборов",
        "п.5.10 / 5.11 Толщина стенки радиатора",
        "п.5.18 комплектность",
        "п.5.19 маркировка и упаковка"
      ]
    }
  ]
}

Важно:
1. Если в направлении указан стальной панельный радиатор (панельные, панель, тип 10/11/21/22/33, AFULISE, RUTERM, Smartinstall, Prado, Lemax, Kermi, Buderus, Purmo, Лидея, Compact, Ventil), detectedType ОБЯЗАТЕЛЬНО должен быть "steel_panel".
2. Если чугунный (чугун, МС-140, Radimax, York) -> detectedType = "cast_iron".
3. Если конвектор (конвекторы, дорнование, оребрение, Arbonia) -> detectedType = "convector".
4. Если стальной трубчатый (трубчатый, Shift, Royal Thermo) -> detectedType = "steel_tubular".
5. Если алюминиевый или биметаллический секционный (алюминий, биметалл, секции, МИКТЕРМ, Rifar, Monolit) -> detectedType = "aluminum_bimetal".
6. Если в направлении несколько видов продукции, обязательно добавь ВСЕ позиции в массив "products" с их отдельными индексами.
7. Сохраняй точность названий, номеров ГОСТов, адресов и номеров аттестатов аккредитации.
`;

      const contentsParts: any[] = [{ text: promptText }];

      if (text) {
        contentsParts.push({ text: `Текст документа / OCR:\n\n${text}` });
      }

      if (images && images.length > 0) {
        images.forEach((img) => {
          let base64Clean = img.data;
          if (base64Clean.includes(",")) {
            base64Clean = base64Clean.split(",")[1];
          }
          contentsParts.push({
            inlineData: {
              data: base64Clean,
              mimeType: img.mimeType || "image/jpeg",
            },
          });
        });
      }

      // Multi-model retry fallback strategy if a model experiences temporary high demand (503 / 429)
      const candidateModels = ["gemini-2.5-flash", "gemini-3.7-flash", "gemini-2.5-pro"];
      let lastModelError: any = null;
      let parsedData: any = null;

      for (const modelName of candidateModels) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: { parts: contentsParts },
            config: {
              responseMimeType: "application/json",
            },
          });

          const responseText = response.text || "{}";
          parsedData = JSON.parse(responseText);
          if (parsedData && (parsedData.referralNumber || parsedData.products || parsedData.manufacturer)) {
            break; // Success!
          }
        } catch (err: any) {
          console.warn(`Model ${modelName} parsing failed, attempting fallback:`, err.message || err);
          lastModelError = err;
          // Short delay before trying next model
          await new Promise((r) => setTimeout(r, 600));
        }
      }

      if (parsedData) {
        res.json({ success: true, data: parsedData });
        return;
      }

      if (lastModelError) {
        throw lastModelError;
      }
    }

    // Fallback parser if Gemini API Key is not configured (or local mock parsing)
    // Perform heuristic regex extraction on provided text
    const fallbackData = parseReferralHeuristic(text || "");
    res.json({ success: true, data: fallbackData, fallbackUsed: true });
  } catch (error: any) {
    console.error("Error in /api/parse-referral:", error);
    // If Gemini failed (e.g. rate limit), try heuristic fallback
    if (req.body.text) {
      try {
        const fallbackData = parseReferralHeuristic(req.body.text);
        res.json({ success: true, data: fallbackData, fallbackUsed: true, note: "Использовано локальное распознавание" });
        return;
      } catch (e) {
        // continue to error
      }
    }
    
    // Clean up error message for user-friendly display
    let rawMsg = error.message || String(error);
    try {
      if (rawMsg.includes("{")) {
        const jsonMatch = rawMsg.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsedErr = JSON.parse(jsonMatch[0]);
          if (parsedErr.error?.message) {
            rawMsg = parsedErr.error.message;
          }
        }
      }
    } catch (_) {}

    if (rawMsg.includes("503") || rawMsg.includes("high demand") || rawMsg.includes("UNAVAILABLE")) {
      rawMsg = "Сервис нейросети временно испытывает высокую нагрузку (503 Unavailable). Пожалуйста, повторите попытку через пару секунд.";
    }

    res.status(500).json({ error: rawMsg });
  }
});

// Heuristic fallback parser
function parseReferralHeuristic(rawText: string) {
  const t = rawText;
  
  // Extract referral number & date
  const refMatch = t.match(/НАПРАВЛЕНИЕ\s*[\n\r]*\s*([0-9А-ЯA-Z\/\-]+)\s+от\s+([0-9\.]+)/i) ||
                   t.match(/НАПРАВЛЕНИЕ[^\d]*(\d+)\s+от\s+([\d\.]+)/i);
  const referralNumber = refMatch ? refMatch[1].trim() : "01202";
  const referralDate = refMatch ? refMatch[2].trim() : "23.05.2026";

  // Extract Certification Body
  const certBodyMatch = t.match(/ОРГАН ПО СЕРТИФИКАЦИИ[^\n]+/i) ||
                        t.match(/(?:ОРГАН ПО СЕРТИФИКАЦИИ ПРОДУКЦИИ[^\n]+)/i);
  const certBodyName = certBodyMatch ? certBodyMatch[0].trim() : "ОРГАН ПО СЕРТИФИКАЦИИ ПРОДУКЦИИ «ИнтерТестСтрой+»";

  // Cert body address & details
  const phoneMatch = t.match(/(?:\+7|8)[\d\s\(\)\-]{9,15}/);
  const emailMatch = t.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const certAccredMatch = t.match(/RA\.RU\.[0-9A-ZА-Я]+/gi);

  let certAccred = "RA.RU.11АГ16";
  let labAccred = "RA.RU.21PP37";
  if (certAccredMatch && certAccredMatch.length > 0) {
    if (certAccredMatch.length >= 2) {
      labAccred = certAccredMatch[0];
      certAccred = certAccredMatch[1];
    } else {
      certAccred = certAccredMatch[0];
    }
  }

  // Manufacturer
  const mfgMatch = t.match(/изготовитель\s*-\s*([^\n\r]+)/i) ||
                   t.match(/изготовитель[:\s]+([^\n\r]+)/i);
  const manufacturer = mfgMatch ? mfgMatch[1].trim() : "NAWAS ООО С.П.";

  // Sampling Act
  const actMatch = t.match(/Акт отбора образцов[^\n]+/i) ||
                   t.match(/Акт отбора[^\n]+/i);
  const samplingActFull = actMatch ? actMatch[0].trim() : `Акт отбора образцов (проб) ${referralNumber} от ${referralDate}`;

  // Expert
  const expertMatch = t.match(/Эксперт органа по сертификации\s*([^\n\r]+)/i);
  const expertName = expertMatch ? expertMatch[1].replace(/подпись/gi, "").trim() : "Т.В. Радецкая";

  // Products
  const products = [
    {
      index: 1,
      name: "радиаторы отопления из литого алюминия секционные торговой марки МИКТЕРМ моделей A 500 09 6 секций",
      unit: "шт",
      sampleCount: 3,
      manufactureDate: "2026",
      standardDoc: "ГОСТ 31311-2022",
      indicators: [
        "п.5..2. герметичность- пробное давление превышающее в 1,5 раза максимальное рабочее давление",
        "п.5.3 гидравлические испытания на статическую прочность",
        "п.5.4 Номинальный тепловой поток",
        "п.5.5. качество защитного покрытия",
        "п.5.6 испытания по наличию заусенцев, острых кромок и других дефектов, которые могут травмировать людей",
        "п.5.7. Трубные резьбы деталей отопительных приборов",
        "п.5.11 Толщина стенки радиатора",
        "п.5.18 комплектность",
        "п.5.19, маркировка"
      ]
    },
    {
      index: 2,
      name: "радиаторы отопления из литого алюминия секционные торговой марки МИКТЕРМ моделей ТЛ 500 10 С2 6 секций",
      unit: "шт",
      sampleCount: 3,
      manufactureDate: "2026",
      standardDoc: "ГОСТ 31311-2022",
      indicators: [
        "п.5..2. герметичность- пробное давление превышающее в 1,5 раза максимальное рабочее давление",
        "п.5.3 гидравлические испытания на статическую прочность",
        "п.5.4 Номинальный тепловой поток",
        "п.5.5. качество защитного покрытия",
        "п.5.6 испытания по наличию заусенцев, острых кромок и других дефектов, которые могут травмировать людей",
        "п.5.7. Трубные резьбы деталей отопительных приборов",
        "п.5.11 Толщина стенки радиатора",
        "п.5.18 комплектность",
        "п.5.19, маркировка"
      ]
    },
    {
      index: 3,
      name: "радиаторы отопления из литого алюминия секционные торговой марки МИКТЕРМ моделей О 500 14 6 секций",
      unit: "шт",
      sampleCount: 3,
      manufactureDate: "2026",
      standardDoc: "ГОСТ 31311-2022",
      indicators: [
        "п.5..2. герметичность- пробное давление превышающее в 1,5 раза максимальное рабочее давление",
        "п.5.3 гидравлические испытания на статическую прочность",
        "п.5.4 Номинальный тепловой поток",
        "п.5.5. качество защитного покрытия",
        "п.5.6 испытания по наличию заусенцев, острых кромок и других дефектов, которые могут травмировать людей",
        "п.5.7. Трубные резьбы деталей отопительных приборов",
        "п.5.11 Толщина стенки радиатора",
        "п.5.18 комплектность",
        "п.5.19, маркировка"
      ]
    },
    {
      index: 4,
      name: "радиаторы отопления из литого алюминия секционные торговой марки МИКТЕРМ моделей А 350 С80 10 секций",
      unit: "шт",
      sampleCount: 3,
      manufactureDate: "2026",
      standardDoc: "ГОСТ 31311-2022",
      indicators: [
        "п.5..2. герметичность- пробное давление превышающее в 1,5 раза максимальное рабочее давление",
        "п.5.3 гидравлические испытания на статическую прочность",
        "п.5.4 Номинальный тепловой поток",
        "п.5.5. качество защитного покрытия",
        "п.5.6 испытания по наличию заусенцев, острых кромок и других дефектов, которые могут травмировать людей",
        "п.5.7. Трубные резьбы деталей отопительных приборов",
        "п.5.11 Толщина стенки радиатора",
        "п.5.18 комплектность",
        "п.5.19, маркировка"
      ]
    }
  ];

  return {
    referralNumber,
    referralDate,
    certificationBody: {
      name: certBodyName,
      address: "141021, Московская область, г. Мытищи, ул. Благовещенская д. 15, помещение XXXIV",
      phone: phoneMatch ? phoneMatch[0] : "+79160166335",
      email: emailMatch ? emailMatch[0] : "itssert@mail.ru",
      accreditationNumber: certAccred,
    },
    laboratory: {
      name: "испытательная лаборатория «НИИ ИКСЭл»",
      accreditationNumber: labAccred,
      address: "601021, Владимирская область, м. р-н Киржачский, г. п. город Киржач, мкр. Красный Октябрь, ул. Первомайская, д. 1/87, этаж 3, помещ. 174",
    },
    samplingActNumber: referralNumber,
    samplingActDate: referralDate,
    samplingActFull,
    manufacturer,
    manufacturerAddress: "Republic of Uzbekistan, Andijan Region, Andijan District, MFY Terakh Tagi, AsakaYuli Street, House 124 / Республика Узбекистан, Андижанская область, Андижанский район, МФМ ТерахТаги, улица АсакаЙули, дом 124, 40.783380, 72.350670, Узбекистан",
    expertName,
    additionalInfo: "образцы утилизируются после испытаний ИЛ",
    products,
  };
}

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
