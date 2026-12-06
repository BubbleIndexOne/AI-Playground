/**
 * @fileoverview Config-driven Connector Registry defining supported connector integrations,
 * dynamic form schemas, default values, and payload validation rules.
 */

import {
  PostgresCredentialsSchema,
  SlackCredentialsSchema,
} from '../api/types/connectors.types';
import { ConnectorType } from './enums';

export type ConnectorFieldType = 'text' | 'password' | 'number' | 'switch';

export type ConnectorIconName = 'database' | 'message-square' | 'plug';

export interface ConnectorFieldSchema {
  readonly key: string;
  readonly label: string;
  readonly type: ConnectorFieldType;
  readonly required?: boolean;
  readonly defaultValue?: string | boolean;
  readonly placeholder?: string;
  readonly hint?: string;
  readonly mono?: boolean;
  readonly autoComplete?: string;
  readonly rowGroup?: string;
  readonly colSpan?: 1 | 2 | 3;
}

export type ConnectorValidationResult =
  | { readonly success: true; readonly data: Record<string, unknown> }
  | { readonly success: false; readonly error: string };

export interface ConnectorConfig {
  readonly type: string;
  readonly label: string;
  readonly subtitle: string;
  readonly description: string;
  readonly iconName: ConnectorIconName;
  readonly verifyLabel: string;
  readonly fields: readonly ConnectorFieldSchema[];
  readonly canSubmit: (values: Record<string, string | boolean>) => boolean;
  readonly validate: (
    values: Record<string, string | boolean>
  ) => ConnectorValidationResult;
}

function asString(value: string | boolean | undefined): string {
  return typeof value === 'string' ? value : '';
}

function asBoolean(value: string | boolean | undefined): boolean {
  return typeof value === 'boolean' ? value : false;
}

export const CONNECTOR_REGISTRY: Readonly<Record<string, ConnectorConfig>> = {
  [ConnectorType.Postgres]: {
    type: ConnectorType.Postgres,
    label: 'PostgreSQL',
    subtitle: 'Database Connector',
    description:
      'Connect agents and SQL tools to a PostgreSQL database using encrypted vault credentials.',
    iconName: 'database',
    verifyLabel: 'Test connection before saving',
    fields: [
      {
        key: 'host',
        label: 'Host',
        type: 'text',
        required: true,
        defaultValue: '',
        placeholder: 'db.example.com',
        mono: true,
        rowGroup: 'connection',
        colSpan: 2,
      },
      {
        key: 'port',
        label: 'Port',
        type: 'number',
        required: true,
        defaultValue: '5432',
        placeholder: '5432',
        mono: true,
        rowGroup: 'connection',
        colSpan: 1,
      },
      {
        key: 'database',
        label: 'Database',
        type: 'text',
        required: true,
        defaultValue: '',
        placeholder: 'production',
        mono: true,
        rowGroup: 'target',
        colSpan: 1,
      },
      {
        key: 'user',
        label: 'User',
        type: 'text',
        required: true,
        defaultValue: '',
        placeholder: 'app_user',
        mono: true,
        rowGroup: 'target',
        colSpan: 1,
      },
      {
        key: 'password',
        label: 'Password',
        type: 'password',
        required: true,
        defaultValue: '',
        placeholder: '••••••••',
        mono: true,
        autoComplete: 'new-password',
      },
      {
        key: 'ssl',
        label: 'Require SSL / TLS',
        type: 'switch',
        defaultValue: false,
      },
    ],
    canSubmit: (values) =>
      asString(values.host).trim().length > 0 &&
      asString(values.database).trim().length > 0 &&
      asString(values.user).trim().length > 0,
    validate: (values) => {
      const parsed = PostgresCredentialsSchema.safeParse({
        host: asString(values.host).trim(),
        port: asString(values.port),
        database: asString(values.database).trim(),
        user: asString(values.user).trim(),
        password: asString(values.password),
        ssl: asBoolean(values.ssl),
      });
      if (!parsed.success) {
        return {
          success: false,
          error: parsed.error.issues.map((i) => i.message).join(' · '),
        };
      }
      return { success: true, data: parsed.data };
    },
  },
  [ConnectorType.Slack]: {
    type: ConnectorType.Slack,
    label: 'Slack',
    subtitle: 'Messaging & Workspace Connector',
    description:
      'Allow agents and tools to post notifications or inspect channels using a workspace bot token.',
    iconName: 'message-square',
    verifyLabel: 'Test authentication with auth.test before saving',
    fields: [
      {
        key: 'botToken',
        label: 'Bot user OAuth token',
        type: 'password',
        required: true,
        defaultValue: '',
        placeholder: 'xoxb-••••••••',
        hint: 'Starts with xoxb- and requires chat:write permissions.',
        mono: true,
        autoComplete: 'off',
      },
      {
        key: 'signingSecret',
        label: 'Signing secret',
        type: 'password',
        defaultValue: '',
        placeholder: '••••••••',
        hint: 'Optional: required only for verifying incoming Slack webhooks.',
        mono: true,
        autoComplete: 'off',
      },
      {
        key: 'defaultChannel',
        label: 'Default channel',
        type: 'text',
        defaultValue: '',
        placeholder: '#announcements',
        hint: 'e.g. #general or C12345678',
        mono: true,
        rowGroup: 'workspace',
        colSpan: 1,
      },
      {
        key: 'teamId',
        label: 'Team ID',
        type: 'text',
        defaultValue: '',
        placeholder: 'T12345678',
        hint: 'e.g. T12345678',
        mono: true,
        rowGroup: 'workspace',
        colSpan: 1,
      },
    ],
    canSubmit: (values) => asString(values.botToken).trim().length > 0,
    validate: (values) => {
      const botToken = asString(values.botToken).trim();
      const signingSecret = asString(values.signingSecret).trim();
      const defaultChannel = asString(values.defaultChannel).trim();
      const teamId = asString(values.teamId).trim();

      const parsed = SlackCredentialsSchema.safeParse({
        botToken,
        bot_token: botToken,
        signingSecret: signingSecret || undefined,
        signing_secret: signingSecret || undefined,
        default_channel: defaultChannel || undefined,
        team_id: teamId || undefined,
      });
      if (!parsed.success) {
        return {
          success: false,
          error: parsed.error.issues.map((i) => i.message).join(' · '),
        };
      }
      return { success: true, data: parsed.data };
    },
  },
};

export function getConnectorDefinitions(): readonly ConnectorConfig[] {
  return Object.values(CONNECTOR_REGISTRY);
}

export function getConnectorDefinition(
  type: string
): ConnectorConfig | undefined {
  return CONNECTOR_REGISTRY[type];
}

export function getConnectorLabel(type: string): string {
  return CONNECTOR_REGISTRY[type]?.label ?? type;
}

export function createInitialConnectorValues(
  config: ConnectorConfig
): Record<string, string | boolean> {
  const values: Record<string, string | boolean> = {};
  for (const field of config.fields) {
    if (field.type === 'switch') {
      values[field.key] =
        typeof field.defaultValue === 'boolean' ? field.defaultValue : false;
    } else {
      values[field.key] =
        typeof field.defaultValue === 'string' ? field.defaultValue : '';
    }
  }
  return values;
}
