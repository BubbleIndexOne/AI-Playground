/**
 * @fileoverview Constant definitions for agent creation and profile configuration.
 */

import { getConnectorDefinitions } from '../../../domain/connectors';

export const AVAILABLE_CONNECTORS = getConnectorDefinitions();
export const AVAILABLE_CONNECTOR_TYPES = AVAILABLE_CONNECTORS.map((c) => c.type);
