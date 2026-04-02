export interface ProviderConfig {
  provider: string;
  model: string;
  apiKey?: string;
  baseURL?: string;
}

export interface GenerationOptions {
  maxTokens?: number;
  temperature?: number;
}

export interface LlmProvider {
  name: string;
  generateText(systemPrompt: string, userPrompt: string, options?: GenerationOptions): Promise<string>;
}

export function cleanJsonOutput(rawOutput: string): string {
  let cleaned = rawOutput.trim();
  
  // Strip markdown fences if present
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\n?/, '').replace(/\n?```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\n?/, '').replace(/\n?```$/, '');
  }
  
  return cleaned.trim();
}

export function validateJson(jsonString: string): boolean {
  try {
    JSON.parse(jsonString);
    return true;
  } catch {
    return false;
  }
}
