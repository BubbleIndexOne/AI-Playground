/**
 * @fileoverview Hook resolving active model presets, provider assignments,
 * and key readiness status for a selected AI agent.
 */

import { useMemo } from 'react';
import { ModelPreset } from '../../../api/types/modelPresets.types';
import {
  getProviderDisplayName,
  isModelProvider,
  ModelProvider,
} from '../../../domain/providers';
import { hasSessionKey } from '../../../runtime/providers/sessionKeyStore';
import { AgentRecord } from '../../../storage/interfaces/AgentRepository';
import { ModelCredentialItem } from '../../../api/types/credentials';

interface UseChatPresetResolutionOptions {
  readonly selectedAgent: AgentRecord | null;
  readonly presets?: readonly ModelPreset[];
  readonly credentials?: readonly ModelCredentialItem[];
}

export function useChatPresetResolution({
  selectedAgent,
  presets,
  credentials,
}: UseChatPresetResolutionOptions) {
  return useMemo(() => {
    const configuredProviders = (credentials ?? [])
      .map((c) => c.provider)
      .filter(isModelProvider);

    const matchedAgentPreset = presets?.find(
      (p) => p.id === selectedAgent?.modelPresetId
    );

    const fallbackExistingPreset =
      presets?.find((p) => configuredProviders.includes(p.provider as ModelProvider)) ??
      presets?.[0];

    const defaultProvider: ModelProvider =
      configuredProviders[0] ??
      (hasSessionKey('google')
        ? 'google'
        : hasSessionKey('openai')
          ? 'openai'
          : hasSessionKey('anthropic')
            ? 'anthropic'
            : 'google');

    const defaultModelId =
      defaultProvider === 'google'
        ? 'gemini-3.5-flash'
        : defaultProvider === 'anthropic'
          ? 'claude-3-5-sonnet-latest'
          : 'gpt-4o-mini';

    const defaultSyntheticPreset: ModelPreset = {
      id: 'default-preset',
      name: `Default (${getProviderDisplayName(defaultProvider)})`,
      provider: defaultProvider,
      model_id: defaultModelId,
      params: { temperature: 0.7 },
      hydrated_params: { temperature: 0.7 },
    };

    const activePreset: ModelPreset =
      matchedAgentPreset ?? fallbackExistingPreset ?? defaultSyntheticPreset;

    const presetProvider =
      activePreset && isModelProvider(activePreset.provider)
        ? (activePreset.provider as ModelProvider)
        : defaultProvider;

    const hasVaultKey =
      Boolean(presetProvider) &&
      (credentials ?? []).some((c) => c.provider === presetProvider);

    const hasActiveSessionKey =
      Boolean(presetProvider) && hasSessionKey(presetProvider as ModelProvider);

    return {
      activePreset,
      isUsingDefaultPreset: !matchedAgentPreset,
      presetProvider,
      hasVaultKey,
      hasActiveSessionKey,
    };
  }, [selectedAgent, presets, credentials]);
}
