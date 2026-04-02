import { generateText } from 'ai';
import { createFireworks } from '@ai-sdk/fireworks';
import { LlmProvider, GenerationOptions, cleanJsonOutput, validateJson } from './base.js';

export class FireworksProvider implements LlmProvider {
  name = 'fireworks';
  private apiKey: string;
  private model: string;

  constructor(apiKey?: string, model: string = 'accounts/fireworks/models/kimi-k2p5') {
    this.apiKey = apiKey || process.env.FIREWORKS_API_KEY || '';
    this.model = model;
    
    if (!this.apiKey) {
      throw new Error('FIREWORKS_API_KEY environment variable is required for Fireworks provider');
    }
  }

  async generateText(
    systemPrompt: string,
    userPrompt: string,
    options?: GenerationOptions
  ): Promise<string> {
    const fireworks = createFireworks({ apiKey: this.apiKey });
    
    const maxTokens = options?.maxTokens || 8096;
    const temperature = options?.temperature ?? 0;

    try {
      const result = await generateText({
        model: fireworks(this.model),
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
      throw new Error(`Fireworks API error: ${(error as Error).message}`);
    }
  }
}
