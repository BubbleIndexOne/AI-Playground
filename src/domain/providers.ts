export enum AIProvider {
  Anthropic = 'anthropic',
  OpenAI = 'openai',
  Google = 'google',
  DeepSeek = 'deepseek',
}

export const MODEL_PROVIDERS = [
  'anthropic',
  'openai',
  'google',
  'deepseek',
] as const;

export type ModelProvider = (typeof MODEL_PROVIDERS)[number];

export const ModelProvider = {
  Anthropic: 'anthropic',
  OpenAI: 'openai',
  Google: 'google',
  DeepSeek: 'deepseek',
} as const;

export type ProviderSdkKind = 'anthropic' | 'openai-compatible' | 'google';

export interface ProviderMetadata {
  readonly id: ModelProvider;
  readonly name: string;
  readonly sdkKind: ProviderSdkKind;
  readonly proxySubPath: string;
  readonly proxyAllowedPatterns: readonly RegExp[];
  readonly directBaseUrl?: string;
  readonly keyHint: string;
  readonly defaultModels: readonly string[];
}

export const PROVIDER_REGISTRY: Record<ModelProvider, ProviderMetadata> = {
  [AIProvider.Anthropic]: {
    id: AIProvider.Anthropic,
    name: 'Anthropic',
    sdkKind: 'anthropic',
    proxySubPath: '/v1',
    proxyAllowedPatterns: [/^\/llm\/anthropic\/v1\/messages$/],
    keyHint: 'sk-ant-...',
    defaultModels: [
      'claude-3-7-sonnet-latest',
      'claude-3-5-sonnet-latest',
      'claude-3-5-haiku-latest',
    ],
  },
  [AIProvider.OpenAI]: {
    id: AIProvider.OpenAI,
    name: 'OpenAI',
    sdkKind: 'openai-compatible',
    proxySubPath: '/v1',
    proxyAllowedPatterns: [
      /^\/llm\/openai\/v1\/chat\/completions$/,
      /^\/llm\/openai\/v1\/responses$/,
    ],
    keyHint: 'sk-...',
    defaultModels: ['gpt-4o', 'gpt-4o-mini', 'o3-mini'],
  },
  [AIProvider.Google]: {
    id: AIProvider.Google,
    name: 'Google Gemini',
    sdkKind: 'google',
    proxySubPath: '/v1beta',
    proxyAllowedPatterns: [
      /^\/llm\/google\/v1beta\/models\/[^/]+:generateContent$/,
      /^\/llm\/google\/v1beta\/models\/[^/]+:streamGenerateContent$/,
    ],
    keyHint: 'AIza...',
    defaultModels: [
      'gemini-2.5-flash',
      'gemini-3.5-flash',
      'gemini-3.5-flash-lite',
    ],
  },
  [AIProvider.DeepSeek]: {
    id: AIProvider.DeepSeek,
    name: 'DeepSeek',
    sdkKind: 'openai-compatible',
    proxySubPath: '/v1',
    directBaseUrl: 'https://api.deepseek.com/v1',
    proxyAllowedPatterns: [/^\/llm\/deepseek\/v1\/chat\/completions$/],
    keyHint: 'sk-...',
    defaultModels: ['deepseek-chat', 'deepseek-reasoner'],
  },
} as const;

export const AI_PROVIDERS: readonly ProviderMetadata[] =
  Object.values(PROVIDER_REGISTRY);

export function isModelProvider(value: unknown): value is ModelProvider {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(PROVIDER_REGISTRY, value)
  );
}

export function getProviderConfig(provider: string): ProviderMetadata | null {
  return isModelProvider(provider) ? PROVIDER_REGISTRY[provider] : null;
}

export function getProviderDisplayName(provider: string): string {
  return getProviderConfig(provider)?.name ?? provider;
}

export function getDefaultModelForProvider(provider: string): string {
  return getProviderConfig(provider)?.defaultModels[0] ?? 'gpt-4o-mini';
}
