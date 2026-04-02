import { generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { LlmProvider, GenerationOptions, cleanJsonOutput, validateJson } from './base.js';

export class MiniMaxProvider implements LlmProvider {
  name = 'minimax';
  private apiKey: string;
  private model: string;
  private baseURL: string;

  constructor(
    apiKey?: string, 
    model: string = 'MiniMax-Text-01',
    baseURL?: string
  ) {
    this.apiKey = apiKey || process.env.MINIMAX_API_KEY || '';
    this.model = model;
    // MiniMax OpenAI-compatible API endpoint
    this.baseURL = baseURL || process.env.MINIMAX_BASE_URL || 'https://api.minimaxi.chat/v1';
    
    if (!this.apiKey) {
      throw new Error('MINIMAX_API_KEY environment variable is required for MiniMax provider');
    }
  }

  async generateText(
    systemPrompt: string,
    userPrompt: string,
    options?: GenerationOptions
  ): Promise<string> {
    const minimax = createOpenAI({ 
      apiKey: this.apiKey,
      baseURL: this.baseURL,
    });
    
    const maxTokens = options?.maxTokens || 8096;
    const temperature = options?.temperature ?? 0;

    try {
      const result = await generateText({
        model: minimax(this.model),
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
      throw new Error(`MiniMax API error: ${(error as Error).message}`);
    }
  }
}
