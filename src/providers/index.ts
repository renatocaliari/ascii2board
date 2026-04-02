import { AnthropicProvider } from './anthropic.js';
import { FireworksProvider } from './fireworks.js';
import { OpenRouterProvider } from './openrouter.js';
import { MiniMaxProvider } from './minimax.js';
import { LlmProvider, ProviderConfig } from './base.js';

export * from './base.js';

export type ProviderName = 'anthropic' | 'fireworks' | 'openrouter' | 'minimax';

// Default models for each provider
export const DEFAULT_MODELS: Record<ProviderName, string> = {
  anthropic: 'claude-sonnet-4-20250514',
  fireworks: 'accounts/fireworks/models/kimi-k2p5',
  openrouter: 'google/gemma-3-27b-it:free',
  minimax: 'MiniMax-Text-01',
};

// Environment variable names for each provider
export const API_KEY_ENV: Record<ProviderName, string> = {
  anthropic: 'ANTHROPIC_API_KEY',
  fireworks: 'FIREWORKS_API_KEY',
  openrouter: 'OPENROUTER_API_KEY',
  minimax: 'MINIMAX_API_KEY',
};

export function createProvider(config?: ProviderConfig): LlmProvider {
  const provider = (config?.provider || detectProvider()).toLowerCase() as ProviderName;
  const model = config?.model || DEFAULT_MODELS[provider];
  
  switch (provider) {
    case 'anthropic':
      return new AnthropicProvider(config?.apiKey, model);
    
    case 'fireworks':
      return new FireworksProvider(config?.apiKey, model);
    
    case 'openrouter':
      return new OpenRouterProvider(config?.apiKey, model);
    
    case 'minimax':
      return new MiniMaxProvider(config?.apiKey, model, config?.baseURL);
    
    default:
      throw new Error(`Unknown provider: ${provider}. Supported: anthropic, fireworks, openrouter, minimax`);
  }
}

function detectProvider(): ProviderName {
  // Auto-detect based on environment variables
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic';
  if (process.env.FIREWORKS_API_KEY) return 'fireworks';
  if (process.env.OPENROUTER_API_KEY) return 'openrouter';
  if (process.env.MINIMAX_API_KEY) return 'minimax';
  
  // Default fallback
  return 'anthropic';
}

export function listProviders(): void {
  console.log('Available AI providers:');
  console.log('');
  console.log('  anthropic    - Anthropic Claude models');
  console.log('                 Default: claude-sonnet-4-20250514');
  console.log('                 Env: ANTHROPIC_API_KEY');
  console.log('');
  console.log('  fireworks    - Fireworks AI (includes Kimi models)');
  console.log('                 Default: accounts/fireworks/models/kimi-k2p5');
  console.log('                 Env: FIREWORKS_API_KEY');
  console.log('                 Models:');
  console.log('                   - accounts/fireworks/models/kimi-k2p5');
  console.log('                   - accounts/fireworks/models/kimi-k2-instruct (turbo)');
  console.log('                   - accounts/fireworks/models/kimi-k2-thinking');
  console.log('                   - accounts/fireworks/models/minimax-m2');
  console.log('');
  console.log('  openrouter   - OpenRouter (unified API for 300+ models)');
  console.log('                 Default: google/gemma-3-27b-it:free');
  console.log('                 Env: OPENROUTER_API_KEY');
  console.log('                 Free models:');
  console.log('                   - google/gemma-3-27b-it:free');
  console.log('                   - deepseek/deepseek-chat:free');
  console.log('                   - meta-llama/llama-3.1-8b-instruct:free');
  console.log('');
  console.log('  minimax      - MiniMax M2.7 and other models');
  console.log('                 Default: MiniMax-Text-01');
  console.log('                 Env: MINIMAX_API_KEY');
  console.log('                 Models:');
  console.log('                   - MiniMax-Text-01 (M2.7)');
  console.log('                   - MiniMax-M2.5');
  console.log('');
}
