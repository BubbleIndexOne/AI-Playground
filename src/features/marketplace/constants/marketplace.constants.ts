/**
 * @fileoverview Operational constants, sort configurations, and filter definitions
 * for the Community Marketplace feature.
 */

import { ToolReportReason } from '../../../api/types/marketplace.types';

export type SortOrder = 'popular' | 'recent' | 'name';

export interface TypeChipOption {
  readonly value: 'client' | 'mcp' | '';
  readonly label: string;
}

export const TYPE_CHIPS: ReadonlyArray<TypeChipOption> = [
  { value: '', label: 'All types' },
  { value: 'client', label: 'Client' },
  { value: 'mcp', label: 'MCP' },
];

export const AGENT_CATEGORY_CHIPS: ReadonlyArray<string> = [
  'All categories',
  'Research & Math',
  'Engineering',
  'Writing',
  'Data',
  'Operations',
];

export const SORT_OPTIONS: ReadonlyArray<{ value: SortOrder; label: string }> = [
  { value: 'popular', label: 'Most popular' },
  { value: 'recent', label: 'Recently added' },
  { value: 'name', label: 'Alphabetical' },
];

export const REPORT_REASONS: ReadonlyArray<{ value: ToolReportReason; label: string }> = [
  { value: 'malicious', label: 'Malicious behavior or security hazard' },
  { value: 'broken', label: 'Broken execution or non-functional tool' },
  { value: 'spam', label: 'Spam, misleading, or duplicate listing' },
  { value: 'other', label: 'Other community guideline violations' },
];

export const DEFAULT_MARKETPLACE_LIMIT = 30;
export const MAX_REVIEW_COMMENT_LENGTH = 2000;
export const MAX_REVIEW_TITLE_LENGTH = 120;
