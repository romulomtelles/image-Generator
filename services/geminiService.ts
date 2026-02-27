
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper function to convert file to a base64 part for the Gemini API
const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const generateDescription = async (imageFile: File): Promise<string> => {
  try {
    const imagePart = await fileToGenerativePart(imageFile);
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{
        parts: [
          { text: "Describe this image in a detailed and vivid manner, suitable for generating a similar image. Focus on objects, colors, composition, and mood." },
          imagePart,
        ],
      }],
    });
    return response.text;
  } catch (error) {
    console.error("Error generating description:", error);
    throw new Error("Failed to generate image description.");
  }
};

export const generateImage = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/png',
        aspectRatio: '1:1',
      },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      const base64ImageBytes = response.generatedImages[0].image.imageBytes;
      return `data:image/png;base64,${base64ImageBytes}`;
    }
    throw new Error("No image was generated.");
  } catch (error) {
    console.error("Error generating image:", error);
    throw new Error("Failed to generate new image.");
  }
};

export const compareImages = async (originalImageFile: File, generatedImageBase64: string): Promise<string> => {
    try {
        const originalImagePart = await fileToGenerativePart(originalImageFile);
        
        const generatedImagePart = {
            inlineData: {
                data: generatedImageBase64.split(',')[1],
                mimeType: 'image/png'
            }
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: [{
                parts: [
                    { text: "You are an expert art critic. The first image is an original photograph provided by a user. The second image is an AI's attempt to recreate the first image based on a textual description. Please provide a detailed comparison. Analyze the similarities and differences in terms of subject matter, composition, color palette, lighting, mood, and overall artistic impression. Be critical but fair." },
                    originalImagePart,
                    generatedImagePart
                ]
            }],
            config: {
                thinkingConfig: { thinkingBudget: 32768 }
            }
        });

        return response.text;
    } catch (error) {
        console.error("Error comparing images:", error);
        throw new Error("Failed to compare images.");
    }
};
