import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface CodeError {
  line: number;
  explanation: string;
  suggestion: string;
  type: 'syntax' | 'logical' | 'style' | 'missing';
}

export interface AnalysisResult {
  errors: CodeError[];
  overallFeedback: string;
  correctedCode: string;
}

export async function analyzeCode(code: string, language: string): Promise<AnalysisResult> {
  const model = "gemini-3.1-pro-preview";
  
  const prompt = `
    Analyze the following ${language} code for a beginner programmer.
    Identify common errors such as syntax errors, logical errors, missing elements, or poor style.
    
    For each error:
    1. Identify the line number.
    2. Provide a simple, beginner-friendly explanation of why it's an error.
    3. Provide a corrected version of that specific part.
    
    Also provide an overall encouraging feedback and the full corrected code.
    
    Code to analyze:
    \`\`\`${language}
    ${code}
    \`\`\`
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          errors: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                line: { type: Type.INTEGER, description: "The line number where the error occurs" },
                explanation: { type: Type.STRING, description: "Beginner-friendly explanation of the error" },
                suggestion: { type: Type.STRING, description: "Corrected code snippet or solution" },
                type: { type: Type.STRING, enum: ["syntax", "logical", "style", "missing"] }
              },
              required: ["line", "explanation", "suggestion", "type"]
            }
          },
          overallFeedback: { type: Type.STRING, description: "Encouraging summary for the student" },
          correctedCode: { type: Type.STRING, description: "The full corrected version of the code" }
        },
        required: ["errors", "overallFeedback", "correctedCode"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Could not analyze code. Please try again.");
  }
}
