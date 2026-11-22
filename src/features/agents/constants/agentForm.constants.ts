/**
 * @fileoverview Constant definitions for agent creation and profile configuration.
 */

import { ConnectorType } from '../../../domain/enums';

export const AVAILABLE_CONNECTOR_TYPES = [
  ConnectorType.Postgres,
  ConnectorType.Slack,
] as const;
