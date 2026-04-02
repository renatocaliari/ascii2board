import { generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { LlmProvider, GenerationOptions, cleanJsonOutput, validateJson } from './base.js';

export class OpenRouterProvider implements LlmProvider {
  name = 'openrouter';
  private apiKey: string;
  private model: string;
  private baseURL: string;

  constructor(
    apiKey?: string, 
    model: string = 'google/gemma-3-27b-it:free'
  ) {
    this.apiKey = apiKey || process.env.OPENROUTER_API_KEY || '';
    this.model = model;
    // OpenRouter uses OpenAI-compatible API
    this.baseURL = 'https://openrouter.ai/api/v1';
    
    if (!this.apiKey) {
      throw new Error('OPENROUTER_API_KEY environment variable is required for OpenRouter provider');
    }
  }

  async generateText(
    systemPrompt: string,
    userPrompt: string,
    options?: GenerationOptions
  ): Promise<string> {
    const openrouter = createOpenAI({ 
      apiKey: this.apiKey,
      baseURL: this.baseURL,
    });
    
    const maxTokens = options?.maxTokens || 8096;
    const temperature = options?.temperature ?? 0;

    try {
      const result = await generateText({
        model: openrouter(this.model),
        system: systemPrompt,
        prompt: userPrompt,
        maxTokens,
        temperature,
      });

      const cleaned = cleanJsonOutput(result.text);
      
      if (!validateJson(cleaned)) {
        throw new Error('Generated output is not valid JSON');
      }
      
      return cleaned;
    } catch (error) {
      throw new Error(`OpenRouter API error: ${(error as Error).message}`);
    }
  }
}
