/**
 * @fileoverview Form component for configuring and testing Slack workspace bot integration.
 */

import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import {
  Button,
  CodeBlock,
  FormField,
  Input,
  Switch,
} from '../../../shared/ui';
import { useSlackConnectorPresenter } from '../hooks/useSlackConnectorPresenter';

interface SlackConnectorFormProps {
  readonly isConfigured: boolean;
  readonly onSaved?: () => void;
}

export function SlackConnectorForm({
  isConfigured,
  onSaved,
}: SlackConnectorFormProps) {
  const {
    botToken,
    setBotToken,
    signingSecret,
    setSigningSecret,
    defaultChannel,
    setDefaultChannel,
    teamId,
    setTeamId,
    verifyBeforeSave,
    setVerifyBeforeSave,
    validationError,
    testResult,
    handleSave,
    handleTestForm,
    handleTestStored,
    isSaving,
    isTesting,
    saveError,
    testError,
  } = useSlackConnectorPresenter({ onSaved });

  return (
    <form onSubmit={handleSave} className="space-y-4">
      {validationError && (
        <ErrorBanner error={new Error(validationError)} />
      )}
      {saveError && <ErrorBanner error={saveError} />}
      {testError && <ErrorBanner error={testError} />}

      <FormField
        label="Bot user OAuth token"
        required
        hint="Starts with xoxb- and requires chat:write permissions."
      >
        <Input
          type="password"
          required
          autoComplete="off"
          value={botToken}
          onChange={(e) => setBotToken(e.target.value)}
          placeholder="xoxb-••••••••"
          mono
        />
      </FormField>

      <FormField
        label="Signing secret"
        hint="Optional: required only for verifying incoming Slack webhooks."
      >
        <Input
          type="password"
          autoComplete="off"
          value={signingSecret}
          onChange={(e) => setSigningSecret(e.target.value)}
          placeholder="••••••••"
          mono
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FormField
          label="Default channel"
          hint="e.g. #general or C12345678"
        >
          <Input
            type="text"
            value={defaultChannel}
            onChange={(e) => setDefaultChannel(e.target.value)}
            placeholder="#announcements"
            mono
          />
        </FormField>
        <FormField label="Team ID" hint="e.g. T12345678">
          <Input
            type="text"
            value={teamId}
            onChange={(e) => setTeamId(e.target.value)}
            placeholder="T12345678"
            mono
          />
        </FormField>
      </div>

      <div className="pt-1">
        <Switch
          checked={verifyBeforeSave}
          onChange={setVerifyBeforeSave}
          label="Test authentication with auth.test before saving"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-subtle">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={isTesting}
            onClick={handleTestForm}
          >
            Test inputs
          </Button>
          {isConfigured && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              loading={isTesting}
              onClick={handleTestStored}
            >
              Test stored
            </Button>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          loading={isSaving}
          disabled={!botToken.trim()}
        >
          {isConfigured ? 'Update Slack' : 'Save Slack'}
        </Button>
      </div>

      {testResult && (
        <div className="space-y-1.5 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-secondary">
              Test result ({testResult.status}
              {typeof testResult.latency_ms === 'number'
                ? ` · ${testResult.latency_ms} ms`
                : ''}
              )
            </span>
          </div>
          <CodeBlock
            code={JSON.stringify(testResult, null, 2)}
            showLineNumbers={false}
            maxHeight="max-h-48"
          />
        </div>
      )}
    </form>
  );
}
