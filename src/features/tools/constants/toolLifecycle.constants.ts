/**
 * @fileoverview Lifecycle steps and index lookup for tool verification status stepper.
 */

import { ToolStatus } from '../../../domain/enums';

export interface ToolLifecycleStep {
  readonly key: ToolStatus;
  readonly label: string;
  readonly summary: string;
}

export const LIFECYCLE_STEPS: readonly ToolLifecycleStep[] = [
  { key: ToolStatus.Draft, label: 'Draft', summary: 'Author code & schema' },
  { key: ToolStatus.Testing, label: 'Testing', summary: 'Validate in sandbox' },
  {
    key: ToolStatus.Registered,
    label: 'Awaiting review',
    summary: 'Submitted for verification',
  },
  {
    key: ToolStatus.Verified,
    label: 'Verified',
    summary: 'Approved for marketplace',
  },
] as const;

export const LIFECYCLE_STEP_INDEX: Record<string, number> = {
  [ToolStatus.Draft]: 0,
  [ToolStatus.Testing]: 1,
  [ToolStatus.Registered]: 2,
  [ToolStatus.Verified]: 3,
} as const;
