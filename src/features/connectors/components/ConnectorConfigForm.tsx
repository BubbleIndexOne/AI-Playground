/**
 * @fileoverview Config-driven dynamic form component for configuring and testing connectors.
 */

import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import {
  Button,
  CodeBlock,
  FormField,
  Input,
  Switch,
} from '../../../shared/ui';
import { ConnectorConfig } from '../../../domain/connectors';
import {
  ConnectorFieldRowItem,
  useConnectorFormPresenter,
} from '../hooks/useConnectorFormPresenter';

interface ConnectorConfigFormProps {
  readonly config: ConnectorConfig;
  readonly isConfigured: boolean;
  readonly onSaved?: () => void;
}

interface DynamicFieldProps {
  readonly item: ConnectorFieldRowItem;
  readonly onChange: (key: string, value: string | boolean) => void;
}

function DynamicConnectorField({ item, onChange }: DynamicFieldProps) {
  const { schema, colClass, stringValue, booleanValue } = item;

  return (
    <div className={colClass}>
      {schema.type === 'switch' ? (
        <Switch
          checked={booleanValue}
          onChange={(checked) => onChange(schema.key, checked)}
          label={schema.label}
        />
      ) : (
        <FormField
          label={schema.label}
          required={schema.required}
          hint={schema.hint}
        >
          <Input
            type={schema.type}
            required={schema.required}
            autoComplete={schema.autoComplete}
            value={stringValue}
            onChange={(e) => onChange(schema.key, e.target.value)}
            placeholder={schema.placeholder}
            mono={schema.mono}
          />
        </FormField>
      )}
    </div>
  );
}

export function ConnectorConfigForm({
  config,
  isConfigured,
  onSaved,
}: ConnectorConfigFormProps) {
  const {
    fieldRows,
    verifyBeforeSave,
    setVerifyBeforeSave,
    setFieldValue,
    validationError,
    testResultHeader,
    formattedTestResult,
    canSubmit,
    submitLabel,
    handleSave,
    handleTestForm,
    handleTestStored,
    isSaving,
    isTesting,
    saveError,
    testError,
  } = useConnectorFormPresenter({ config, isConfigured, onSaved });

  return (
    <form onSubmit={handleSave} className="space-y-4">
      {validationError && (
        <ErrorBanner error={new Error(validationError)} />
      )}
      {saveError && <ErrorBanner error={saveError} />}
      {testError && <ErrorBanner error={testError} />}

      {fieldRows.map((row) => (
        <div key={row.id} className={row.gridClass}>
          {row.items.map((item) => (
            <DynamicConnectorField
              key={item.schema.key}
              item={item}
              onChange={setFieldValue}
            />
          ))}
        </div>
      ))}

      <div className="pt-1">
        <Switch
          checked={verifyBeforeSave}
          onChange={setVerifyBeforeSave}
          label={config.verifyLabel}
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
          disabled={!canSubmit}
        >
          {submitLabel}
        </Button>
      </div>

      {testResultHeader && (
        <div className="space-y-1.5 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-secondary">
              {testResultHeader}
            </span>
          </div>
          <CodeBlock
            code={formattedTestResult}
            showLineNumbers={false}
            maxHeight="max-h-48"
          />
        </div>
      )}
    </form>
  );
}
