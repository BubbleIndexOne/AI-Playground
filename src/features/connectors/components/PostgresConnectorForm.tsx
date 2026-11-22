/**
 * @fileoverview Form component for configuring and testing PostgreSQL database connectors.
 */

import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import {
  Button,
  Checkbox,
  CodeBlock,
  FormField,
  Input,
  Switch,
} from '../../../shared/ui';
import { usePostgresConnectorPresenter } from '../hooks/usePostgresConnectorPresenter';

interface PostgresConnectorFormProps {
  readonly isConfigured: boolean;
  readonly onSaved?: () => void;
}

export function PostgresConnectorForm({
  isConfigured,
  onSaved,
}: PostgresConnectorFormProps) {
  const {
    host,
    setHost,
    port,
    setPort,
    database,
    setDatabase,
    user,
    setUser,
    password,
    setPassword,
    ssl,
    setSsl,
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
  } = usePostgresConnectorPresenter({ onSaved });

  return (
    <form onSubmit={handleSave} className="space-y-4">
      {validationError && (
        <ErrorBanner error={new Error(validationError)} />
      )}
      {saveError && <ErrorBanner error={saveError} />}
      {testError && <ErrorBanner error={testError} />}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <FormField label="Host" required>
            <Input
              type="text"
              required
              value={host}
              onChange={(e) => setHost(e.target.value)}
              placeholder="db.example.com"
              mono
            />
          </FormField>
        </div>
        <FormField label="Port" required>
          <Input
            type="number"
            required
            value={port}
            onChange={(e) => setPort(e.target.value)}
            placeholder="5432"
            mono
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FormField label="Database" required>
          <Input
            type="text"
            required
            value={database}
            onChange={(e) => setDatabase(e.target.value)}
            placeholder="production"
            mono
          />
        </FormField>
        <FormField label="User" required>
          <Input
            type="text"
            required
            value={user}
            onChange={(e) => setUser(e.target.value)}
            placeholder="app_user"
            mono
          />
        </FormField>
      </div>

      <FormField label="Password" required>
        <Input
          type="password"
          required
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          mono
        />
      </FormField>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <Switch checked={ssl} onChange={setSsl} label="Require SSL / TLS" />
        <Checkbox
          checked={verifyBeforeSave}
          onChange={setVerifyBeforeSave}
          label="Test connection before saving"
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
          disabled={!host.trim() || !database.trim() || !user.trim()}
        >
          {isConfigured ? 'Update Postgres' : 'Save Postgres'}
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
