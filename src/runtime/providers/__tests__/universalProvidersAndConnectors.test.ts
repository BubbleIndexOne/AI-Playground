/**
 * @fileoverview Unit tests for universal model provider registry, DeepSeek routing,
 * config-driven connector registry, and relaxed API schemas.
 */

import { describe, expect, it } from 'vitest';
import { AgentResponseSchema } from '../../../api/types/agents.types';
import { ConnectorMetadataSchema } from '../../../api/types/connectors.types';
import { ModelCredentialItemSchema } from '../../../api/types/credentials';
import {
  CONNECTOR_REGISTRY,
  createInitialConnectorValues,
  getConnectorDefinition,
  getConnectorDefinitions,
  getConnectorLabel,
} from '../../../domain/connectors';
import {
  AIProvider,
  getDefaultModelForProvider,
  getProviderConfig,
  getProviderDisplayName,
  isModelProvider,
  MODEL_PROVIDERS,
  PROVIDER_REGISTRY,
} from '../../../domain/providers';
import { fromSeed } from '../../../shared/blobbies';
import { getLanguageModel, selectExecutionMode } from '../getLanguageModel';
import {
  getProviderProxyBaseUrl,
  isAllowedProxyPath,
} from '../proxyEndpoints';

describe('Universal Provider Registry & DeepSeek Support', () => {
  it('registers DeepSeek alongside Anthropic, OpenAI, and Google', () => {
    expect(MODEL_PROVIDERS).toContain(AIProvider.DeepSeek);
    expect(isModelProvider('deepseek')).toBe(true);
    expect(getProviderDisplayName('deepseek')).toBe('DeepSeek');
    expect(getDefaultModelForProvider('deepseek')).toBe('deepseek-chat');

    const config = getProviderConfig('deepseek');
    expect(config?.sdkKind).toBe('openai-compatible');
    expect(config?.directBaseUrl).toBe('https://api.deepseek.com/v1');
    expect(PROVIDER_REGISTRY.deepseek.proxySubPath).toBe('/v1');
  });

  it('derives DeepSeek proxy endpoint and allowlists /llm/deepseek/* paths', () => {
    expect(
      getProviderProxyBaseUrl('deepseek', 'https://api.example.com')
    ).toBe('https://api.example.com/llm/deepseek/v1');
    expect(
      isAllowedProxyPath('deepseek', '/llm/deepseek/v1/chat/completions')
    ).toBe(true);
    expect(isAllowedProxyPath('deepseek', '/llm/deepseek/admin')).toBe(false);
  });

  it('constructs a language model for DeepSeek in session mode and account vault mode', () => {
    const sessionMode = selectExecutionMode({
      provider: 'deepseek',
      hasVaultKey: false,
      hasSessionKey: true,
    });
    expect(sessionMode).toEqual({
      status: 'ready',
      provider: 'deepseek',
      mode: 'session',
    });

    const sessionModel = getLanguageModel({
      provider: 'deepseek',
      modelId: 'deepseek-chat',
      mode: 'session',
      sessionKey: 'sk-deepseek-test-1234',
    });
    expect(sessionModel).toBeDefined();

    const vaultMode = selectExecutionMode({
      provider: 'deepseek',
      hasVaultKey: true,
      hasSessionKey: false,
    });
    expect(vaultMode).toEqual({
      status: 'ready',
      provider: 'deepseek',
      mode: 'vault',
    });

    const vaultModel = getLanguageModel({
      provider: 'deepseek',
      modelId: 'deepseek-reasoner',
      mode: 'vault',
    });
    expect(vaultModel).toBeDefined();
  });

  it('accepts arbitrary server-provided providers in ModelCredentialItemSchema', () => {
    const parsed = ModelCredentialItemSchema.parse({
      id: '550e8400-e29b-41d4-a716-446655440001',
      provider: 'groq',
      preview: 'gsk_••••1234',
      key_version: 1,
      last_verified_at: null,
      created_at: '2026-12-06T00:00:00.000Z',
      updated_at: '2026-12-06T00:00:00.000Z',
    });
    expect(parsed.provider).toBe('groq');
  });
});

describe('Config-Driven Connector Registry & Flexible Schemas', () => {
  it('exposes postgres and slack definitions with defaults and validation', () => {
    const defs = getConnectorDefinitions();
    expect(defs.map((d) => d.type)).toEqual(['postgres', 'slack']);
    expect(getConnectorLabel('postgres')).toBe('PostgreSQL');
    expect(getConnectorLabel('slack')).toBe('Slack');
    expect(getConnectorLabel('notion')).toBe('notion');

    const pg = CONNECTOR_REGISTRY.postgres;
    const pgDefaults = createInitialConnectorValues(pg);
    expect(pgDefaults.port).toBe('5432');
    expect(pgDefaults.ssl).toBe(false);
    expect(pg.canSubmit(pgDefaults)).toBe(false);

    const invalidPg = pg.validate(pgDefaults);
    expect(invalidPg.success).toBe(false);

    const validPg = pg.validate({
      host: ' db.internal ',
      port: '5432',
      database: ' app_db ',
      user: ' pguser ',
      password: 'secret',
      ssl: true,
    });
    expect(validPg.success).toBe(true);
    if (validPg.success) {
      expect(validPg.data).toEqual({
        host: 'db.internal',
        port: 5432,
        database: 'app_db',
        user: 'pguser',
        password: 'secret',
        ssl: true,
      });
    }
  });

  it('validates slack credentials and generates dual-case payload keys', () => {
    const slack = getConnectorDefinition('slack')!;
    const slackDefaults = createInitialConnectorValues(slack);
    expect(slack.canSubmit(slackDefaults)).toBe(false);

    const badSlack = slack.validate({
      ...slackDefaults,
      botToken: 'invalid-token',
    });
    expect(badSlack.success).toBe(false);

    const goodSlack = slack.validate({
      ...slackDefaults,
      botToken: ' xoxb-12345-abc ',
      defaultChannel: ' #alerts ',
    });
    expect(goodSlack.success).toBe(true);
    if (goodSlack.success) {
      expect(goodSlack.data.bot_token).toBe('xoxb-12345-abc');
      expect(goodSlack.data.default_channel).toBe('#alerts');
    }
  });

  it('parses custom connector metadata and custom agent attached_connectors slugs', () => {
    const meta = ConnectorMetadataSchema.parse({
      connector_type: 'notion',
      preview: { workspace: 'Engineering' },
      is_verified: true,
    });
    expect(meta.type).toBe('notion');

    const agent = AgentResponseSchema.parse({
      id: '550e8400-e29b-41d4-a716-446655440099',
      name: 'Research Bot',
      model_provider: 'deepseek',
      model_id: 'deepseek-chat',
      avatar: fromSeed('research-bot'),
      attached_connectors: ['postgres', 'notion'],
      created_at: '2026-12-06T00:00:00.000Z',
      updated_at: '2026-12-06T00:00:00.000Z',
    });
    expect(agent.model_provider).toBe('deepseek');
    expect(agent.attached_connectors).toEqual(['postgres', 'notion']);
  });
});
