import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ActivityData, Difficulty } from "../types";

// Define the response schema for strict JSON output
const activitySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "Um título divertido e cativante para a atividade infantil.",
    },
    bibleReference: {
      type: Type.STRING,
      description: "A referência bíblica principal (ex: Gênesis 6:9-22).",
    },
    storySummary: {
      type: Type.STRING,
      description: "A história bíblica completa, adaptada para o nível de dificuldade escolhido.",
    },
    memoryVerse: {
      type: Type.STRING,
      description: "Um versículo chave relacionado ao tema.",
    },
    questions: {
      type: Type.ARRAY,
      description: "3 perguntas de múltipla escolha sobre a história.",
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "3 opções de resposta."
          },
          correctAnswer: { type: Type.STRING }
        },
        required: ["question", "options", "correctAnswer"]
      }
    },
    drawingPrompt: {
      type: Type.STRING,
      description: "Uma instrução criativa para a criança desenhar algo relacionado a história.",
    },
    wordSearchWords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Uma lista de palavras-chave da história para o caça-palavras (apenas as palavras, sem acentos, todas maiúsculas).",
    }
  },
  required: ["title", "bibleReference", "storySummary", "memoryVerse", "questions", "drawingPrompt", "wordSearchWords"],
};

const getDifficultyPrompt = (level: Difficulty) => {
  switch(level) {
    case 'easy': return "Nível FÁCIL: Para crianças pequenas (3-5 anos). Use frases curtas, vocabulário muito simples. A história deve ser breve. O caça-palavras deve ter 5 palavras curtas.";
    case 'medium': return "Nível MÉDIO: Para crianças alfabetizadas (6-9 anos). Vocabulário padrão. A história deve ter 2 parágrafos. O caça-palavras deve ter 8 palavras.";
    case 'hard': return "Nível DIFÍCIL: Para pré-adolescentes (10-12 anos). Pode incluir curiosidades históricas e vocabulário mais rico. A história deve ser detalhada. O caça-palavras deve ter 12 palavras desafiadoras.";
    default: return "";
  }
};

export const generateActivity = async (theme: string, difficulty: Difficulty): Promise<ActivityData> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key não encontrada");
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    // 1. Generate Text Content
    const textPromise = ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Crie uma folha de atividades bíblicas completa sobre o tema: "${theme}". 
      ${getDifficultyPrompt(difficulty)}
      O conteúdo deve ser em Português do Brasil, fiel à Bíblia mas acolhedor.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: activitySchema,
        temperature: 0.7,
      },
    });

    // 2. Generate Coloring Image
    const imagePromise = ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [{
          text: `A simple, clean black and white coloring page line art for children about biblical theme: ${theme}. 
          White background. Thick lines. Minimalist style suitable for printing and coloring. No text in the image.`
        }]
      }
    });

    const [textResponse, imageResponse] = await Promise.all([textPromise, imagePromise]);

    // Parse Text
    const textData = textResponse.text;
    if (!textData) throw new Error("Resposta de texto vazia");
    const parsedData = JSON.parse(textData) as ActivityData;

    // Parse Image
    let base64Image = undefined;
    if (imageResponse.candidates?.[0]?.content?.parts) {
      for (const part of imageResponse.candidates[0].content.parts) {
        if (part.inlineData) {
           base64Image = part.inlineData.data;
           break;
        }
      }
    }

    return {
      ...parsedData,
      difficulty,
      coloringPageBase64: base64Image
    };

  } catch (error) {
    console.error("Erro ao gerar atividade:", error);
    throw error;
  }
};