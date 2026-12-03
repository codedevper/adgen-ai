
import { GoogleGenAI, Type } from "@google/genai";
import { AdTone, AdPlatform, AdCopy } from "../types";

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
};

export const generateAdCopy = async (
  productName: string,
  description: string,
  targetAudience: string,
  tone: AdTone,
  platform: AdPlatform
): Promise<AdCopy> => {
  const ai = getAIClient();
  const prompt = `
    สร้างโฆษณาสินค้าสำหรับแพลตฟอร์ม ${platform} 
    ชื่อสินค้า: ${productName}
    รายละเอียด: ${description}
    กลุ่มเป้าหมาย: ${targetAudience}
    โทนเสียง: ${tone}
    
    โปรดส่งกลับเป็น JSON ที่มีโครงสร้างดังนี้:
    {
      "headline": "พาดหัวที่ดึงดูดใจ",
      "body": "เนื้อหาหลักของโฆษณา",
      "cta": "คำกระตุ้นการตัดสินใจ (Call to Action)",
      "hashtags": ["tag1", "tag2"]
    }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING },
          body: { type: Type.STRING },
          cta: { type: Type.STRING },
          hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["headline", "body", "cta", "hashtags"],
      },
    },
  });

  return JSON.parse(response.text || '{}');
};

export const generateProductVisual = async (
  productName: string,
  description: string,
  base64Image?: string
): Promise<string | undefined> => {
  const ai = getAIClient();
  
  if (base64Image) {
    // Edit existing image: Add a professional studio background
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image.split(',')[1],
              mimeType: 'image/png',
            },
          },
          {
            text: `Please enhance this product image for ${productName}. Place it in a high-end, aesthetic marketing background that matches ${description}. Make it look professional and commercial.`,
          },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  } else {
    // Generate new image from scratch
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `A high-quality commercial photography of ${productName}. ${description}. 4k, professional lighting, studio background, minimalist style.`,
          },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }
  return undefined;
};
