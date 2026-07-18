import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  // Body parser with generous size limits for base64 images
  app.use(express.json({ limit: "15mb" }));
  app.use(express.urlencoded({ limit: "15mb", extended: true }));

  // Initialize Gemini API
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = new GoogleGenAI({
    apiKey: apiKey || "",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API endpoint for analyzing school letters
  app.post("/api/analyze", async (req, res) => {
    try {
      const { text, image, language } = req.body;

      if (!text && !image) {
        return res.status(400).json({ error: "분석할 텍스트 또는 이미지를 입력해 주세요." });
      }

      if (!apiKey) {
        return res.status(500).json({ error: "서버에 Gemini API 키가 설정되지 않았습니다. 관리자에게 문의해 주세요." });
      }

      // Prepare contents for Gemini API
      const parts: any[] = [];

      if (image) {
        let mimeType = "image/png";
        let base64Data = image;

        if (image.startsWith("data:")) {
          const match = image.match(/^data:([^;]+);base64,(.+)$/);
          if (match) {
            mimeType = match[1];
            base64Data = match[2];
          }
        }

        parts.push({
          inlineData: {
            mimeType,
            data: base64Data
          }
        });
      }

      const textContext = text ? `[사용자 입력 텍스트 / User Text]:\n${text}\n\n` : "";
      
      const prompt = `
Please analyze the following school newsletter or notice.
${textContext}
Target language selected by the parent: ${language || "English"}

We need a warm, kind, and deep analysis of the text (or image content if provided).
Extract:
1. "translation": A warm, polite, and accurate direct translation of the notice into ${language}.
2. "noonchi_advice": The hidden context, unspoken rules, cultural guidelines ("noonchi"), or advice specifically for parents raised outside South Korea. What is REALLY expected here? (e.g. if a notice says "participation is optional", explain that most kids will participate and what happens if they don't; if it says "bring active wear", explain what kind of clothing is typical; if it mentions a fee, explain how it is usually paid in Korea like school account transfer or CMS).
3. "todo_list": A clear list of 3-5 action items the parent should do right away (e.g., tonight, tomorrow morning) to prepare, written in ${language}.

All output string values (translation, noonchi_advice, and each list item in todo_list) MUST be written in the requested target language (${language}). Keep the tone extremely kind, empathetic, and reassuring to multicultural parents.
`;

      parts.push({ text: prompt });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: parts,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translation: { 
                type: Type.STRING, 
                description: "Direct translation in the requested language." 
              },
              noonchi_advice: { 
                type: Type.STRING, 
                description: "Noonchi explanation/cultural advice in the requested language." 
              },
              todo_list: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of urgent action items in the requested language." 
              }
            },
            required: ["translation", "noonchi_advice", "todo_list"]
          },
          systemInstruction: `당신은 한국의 학교 및 행정 문화에 낯선 다문화 가정 학부모를 돕는 친절하고 다정한 AI 비서 '눈치봇'입니다.
제공되는 가정통신문 이미지나 텍스트를 분석하여, 한국인들만 아는 암묵적인 규칙이나 문화적 맥락(눈치)을 파악하고 학부모가 취해야 할 구체적인 행동을 안내해야 합니다.
출력할 모든 데이터(translation, noonchi_advice, todo_list)는 반드시 사용자가 선택한 모국어로 작성하여 제공해야 합니다.
한국 초등학교/유치원/어린이집 등에서 벌어지는 보이지 않는 압박, 눈치, 문화(예: 소풍 도시락 준비, 학부모 상담 신청 눈치게임, 준비물 챙기기, 통지서 회신 기한, 임시 공휴일 등)를 친절히 짚어주세요.`
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Gemini API가 빈 응답을 반환했습니다.");
      }

      const resultData = JSON.parse(responseText);
      res.json(resultData);

    } catch (error: any) {
      console.error("Analysis Server Error:", error);
      res.status(500).json({ error: error.message || "알림장 분석 중 오류가 발생했습니다." });
    }
  });

  // Express v4/v5 routing
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

startServer();
