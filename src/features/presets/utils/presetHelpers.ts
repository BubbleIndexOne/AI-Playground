/**
 * @fileoverview Utility functions for parsing, extracting, and formatting model preset parameters.
 */

import {
  ModelPresetDefaults,
  ModelPresetParams,
  ModelPresetParamsSchema,
} from '../../../api/types/modelPresets.types';

export function extractDefaultParams(
  defaultsData: ModelPresetDefaults | undefined,
  provider: string,
  modelId: string
): ModelPresetParams {
  if (!defaultsData) return {};
  const candidate =
    (defaultsData[provider] as Record<string, unknown> | undefined)?.[modelId] ??
    defaultsData[provider] ??
    defaultsData.params ??
    defaultsData.defaults ??
    defaultsData;
  const parsed = ModelPresetParamsSchema.safeParse(candidate);
  return parsed.success ? parsed.data : {};
}

export function parseOptionalNumber(raw: string): number | undefined {
  if (raw.trim() === '') return undefined;
  const num = Number(raw);
  return Number.isNaN(num) ? undefined : num;
}

export function formatParamsToItems(params: ModelPresetParams | undefined) {
  if (!params) return [];
  return Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([key, val]) => ({
      key,
      value: typeof val === 'object' ? JSON.stringify(val) : String(val),
      mono: true,
    }));
}
