import { env } from '../../config/env';
import {
  ModelProvider,
  PROVIDER_REGISTRY,
  getProviderConfig,
} from '../../domain/providers';

export function getProxyBaseUrls(
  apiBaseUrl: string = env.apiBaseUrl
): Record<ModelProvider, string> {
  const base = apiBaseUrl.replace(/\/+$/, '');
  const entries = Object.values(PROVIDER_REGISTRY).map((cfg) => [
    cfg.id,
    `${base}/llm/${cfg.id}${cfg.proxySubPath}`,
  ]);
  return Object.fromEntries(entries) as Record<ModelProvider, string>;
}

export function getProviderProxyBaseUrl(
  provider: ModelProvider,
  apiBaseUrl: string = env.apiBaseUrl
): string {
  const base = apiBaseUrl.replace(/\/+$/, '');
  const cfg = getProviderConfig(provider);
  const subPath = cfg?.proxySubPath ?? '/v1';
  return `${base}/llm/${provider}${subPath}`;
}

export const PROXY_ALLOWED_PATTERNS: Record<
  ModelProvider,
  readonly RegExp[]
> = Object.fromEntries(
  Object.values(PROVIDER_REGISTRY).map((cfg) => [
    cfg.id,
    cfg.proxyAllowedPatterns,
  ])
) as Record<ModelProvider, readonly RegExp[]>;

export function isAllowedProxyPath(
  provider: ModelProvider,
  pathname: string
): boolean {
  const cfg = getProviderConfig(provider);
  if (!cfg) return false;
  return cfg.proxyAllowedPatterns.some((re) => re.test(pathname));
}
