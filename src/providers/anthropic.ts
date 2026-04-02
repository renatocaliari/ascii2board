import { generateText } from 'ai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { LlmProvider, GenerationOptions, cleanJsonOutput, validateJson } from './base.js';

export class AnthropicProvider implements LlmProvider {
  name = 'anthropic';
  private apiKey: string;
  private model: string;

  constructor(apiKey?: string, model: string = 'claude-sonnet-4-20250514') {
    this.apiKey = apiKey || process.env.ANTHROPIC_API_KEY || '';
    this.model = model;
    
    if (!this.apiKey) {
      throw new Error('ANTHROPIC_API_KEY environment variable is required for Anthropic provider');
    }
  }

  async generateText(
    systemPrompt: string,
    userPrompt: string,
    options?: GenerationOptions
  ): Promise<string> {
    const anthropic = createAnthropic({ apiKey: this.apiKey });
    
    const maxTokens = options?.maxTokens || 8096;
    const temperature = options?.temperature ?? 0;

    try {
      const result = await generateText({
        model: anthropic(this.model),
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
      throw new Error(`Anthropic API error: ${(error as Error).message}`);
    }
  }
}
