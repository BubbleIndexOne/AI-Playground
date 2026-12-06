import { createOpenAI } from '@ai-sdk/openai';
import { LanguageModel } from 'ai';
import { getProviderConfig, ModelProvider } from '../../domain/providers';
import { ProviderModelConfigOptions } from './anthropicConfig';
import { authFetch } from './authFetch';
import { getProviderProxyBaseUrl } from './proxyEndpoints';

export interface OpenAICompatibleModelOptions extends ProviderModelConfigOptions {
  readonly provider?: ModelProvider;
}

export function createOpenAIModel(
  options: OpenAICompatibleModelOptions
): LanguageModel {
  const targetProvider: ModelProvider = options.provider ?? 'openai';
  const cfg = getProviderConfig(targetProvider);

  if (options.mode === 'vault') {
    const provider = createOpenAI({
      baseURL: getProviderProxyBaseUrl(targetProvider, options.apiBaseUrl),
      apiKey: 'proxied',
      fetch: options.fetch ?? authFetch,
    });
    return provider.chat(options.modelId);
  }

  const provider = createOpenAI({
    ...(cfg?.directBaseUrl ? { baseURL: cfg.directBaseUrl } : {}),
    apiKey: options.sessionKey ?? '',
    ...(options.fetch ? { fetch: options.fetch } : {}),
  });
  return provider.chat(options.modelId);
}
