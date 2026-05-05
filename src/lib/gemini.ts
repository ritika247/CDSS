import { GoogleGenAI, Type } from "@google/genai";
import { NodeData, Vitals, Scenario } from "../types";

export async function analyzeScenario(
  vitals: Vitals,
  scenario: Scenario,
  currentNodes: NodeData[]
): Promise<{ nodes: { id: string, confidence: number, evidence: string[] }[], summary: string }> {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `You are an Advanced AI Clinical Decision Support Agent evaluating astronaut telemetry.
Current Protocol: ${scenario}
Vitals Input:
- Heart Rate: ${vitals.heartRate} bpm
- SpO2: ${vitals.spo2}%
- Core Temp: ${vitals.temperature}°C
- Saliva Assay (EBV/Cortisol) Done: ${vitals.salivaCheckCompleted}

Evaluate the causal graph nodes based on this new telemetry data.
1. 'stress' (Env/Psych Stress)
2. 'immune' (Immune Dysregulation)
3. 'viral' (Viral Reactivation)
4. 'inflame' (Inflammation Pathways)
5. 'clinical' (Clinical Symptoms)

Rules:
If Heart Rate > 85 or Temp > 37.5, increase risk levels ('confidence') across the medical cascade.
If Saliva Assay is NOT done, 'viral' confidence should be low but emphasize "Awaiting Saliva Test" in the evidence.
If Saliva Assay IS done AND other vitals are high, assume the test was positive and massively increase 'viral' and 'immune' risk.

Return a JSON object containing:
1. "summary": A clear, clinical, and reassuringly professional explanation of the AI's reasoning (2-3 sentences max).
2. "nodes": An array updating the 5 nodes exactly (use the same ids). Provide real medical-style rationales in the 'evidence' arrays (1-2 very short statements each).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "Holistic AI reasoning summary" },
            nodes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  confidence: { type: Type.NUMBER, description: "A float between 0.0 and 1.0 representing probability" },
                  evidence: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ["id", "confidence", "evidence"]
              }
            }
          },
          required: ["summary", "nodes"]
        }
      }
    });

    const output = JSON.parse(response.text || '{"summary":"","nodes":[]}');
    return output;
  } catch (error) {
    console.error("Agent Analysis failed:", error);
    throw error;
  }
}
