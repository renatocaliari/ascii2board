import { SYSTEM_PROMPT, buildUserPrompt } from './prompt.js';
import { 
  createProvider, 
  LlmProvider, 
  ProviderConfig,
  GenerationOptions,
  DEFAULT_MODELS,
  API_KEY_ENV,
  cleanJsonOutput,
  validateJson,
} from './providers/index.js';

export interface LlmOptions {
  provider?: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
  apiKey?: string;
  baseURL?: string;
}

export async function callLlm(
  inputType: 'file' | 'describe',
  content: string,
  options: LlmOptions = {}
): Promise<string> {
  const providerName = options.provider?.toLowerCase() || detectProvider();
  const model = options.model || DEFAULT_MODELS[providerName as keyof typeof DEFAULT_MODELS];
  
  // Validate API key exists
  const envVar = API_KEY_ENV[providerName as keyof typeof API_KEY_ENV];
  if (!options.apiKey && !process.env[envVar]) {
    throw new Error(
      `${envVar} environment variable is required for ${providerName} provider.\n` +
      `Set it with: export ${envVar}=your-api-key\n` +
      `Or use --provider to switch providers.`
    );
  }

  const config: ProviderConfig = {
    provider: providerName,
    model: model,
    apiKey: options.apiKey,
    baseURL: options.baseURL,
  };

  const provider = createProvider(config);
  
  const genOptions: GenerationOptions = {
    maxTokens: options.maxTokens || 8096,
    temperature: options.temperature ?? 0,
  };

  const userPrompt = buildUserPrompt(inputType, content);

  try {
    // First attempt
    const result = await provider.generateText(SYSTEM_PROMPT, userPrompt, genOptions);
    return result;
  } catch (error) {
    // Retry once with correction prompt
    console.error(`Warning: Initial output from ${providerName} was not valid JSON. Retrying...`);
    
    const retryPrompt = buildUserPrompt(inputType, content) + 
      '\n\nIMPORTANT: Your previous attempt was not valid JSON. Return ONLY raw JSON without markdown fences, explanations, or comments. The JSON must be parseable by JSON.parse().';
    
    try {
      const retryResult = await provider.generateText(SYSTEM_PROMPT, retryPrompt, genOptions);
      return retryResult;
    } catch (retryError) {
      throw new Error(
        `Failed to generate valid JSON after retry with ${providerName}. ` +
        `Error: ${(retryError as Error).message}`
      );
    }
  }
}

function detectProvider(): string {
  // Auto-detect based on environment variables
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic';
  if (process.env.FIREWORKS_API_KEY) return 'fireworks';
  if (process.env.OPENROUTER_API_KEY) return 'openrouter';
  if (process.env.MINIMAX_API_KEY) return 'minimax';
  
  // Default fallback
  return 'anthropic';
}

export { listProviders } from './providers/index.js';
