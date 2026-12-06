/**
 * @fileoverview Form component for entering and configuring API key storage mode
 * (in-memory session vs server encrypted account vault).
 */

import { HelpCircle, Laptop, ShieldCheck } from 'lucide-react';
import { FormEvent } from 'react';
import { Button, Checkbox, Input, Tooltip } from '../../../shared/ui';

interface ProviderKeyFormProps {
  readonly providerName: string;
  readonly keyHint?: string;
  readonly storageChoice: 'session' | 'account';
  readonly onChangeStorageChoice: (choice: 'session' | 'account') => void;
  readonly isAuthenticated: boolean;
  readonly apiKeyInput: string;
  readonly onChangeApiKeyInput: (val: string) => void;
  readonly verifyBeforeSave: boolean;
  readonly onChangeVerifyBeforeSave: (checked: boolean) => void;
  readonly isSavingAccount: boolean;
  readonly isReplacing: boolean;
  readonly onCancelReplacing: () => void;
  readonly onSubmit: (e: FormEvent) => void;
}

export function ProviderKeyForm({
  providerName,
  keyHint,
  storageChoice,
  onChangeStorageChoice,
  isAuthenticated,
  apiKeyInput,
  onChangeApiKeyInput,
  verifyBeforeSave,
  onChangeVerifyBeforeSave,
  isSavingAccount,
  isReplacing,
  onCancelReplacing,
  onSubmit,
}: ProviderKeyFormProps) {
  return (
    <form onSubmit={onSubmit} className="pt-2 space-y-3">
      <div className="space-y-1.5">
        <span className="text-[12px] font-medium text-secondary">
          Where would you like to keep this key?
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeStorageChoice('session')}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[12px] font-medium transition-colors ${
              storageChoice === 'session'
                ? 'border-accent bg-accent/10 text-primary'
                : 'border-subtle bg-app text-secondary hover:text-primary hover:border-default'
            }`}
          >
            <Laptop size={13} />
            <span>This session only</span>
            <span className="text-[10px] text-muted">(default)</span>
            <Tooltip content="Session: your browser sends requests directly to the model provider with your key; nothing is stored on our servers. Cleared when this tab closes.">
              <span
                role="button"
                tabIndex={0}
                className="inline-flex items-center justify-center text-muted hover:text-primary cursor-help ml-0.5"
                aria-label="Session mode explanation"
                onClick={(e) => e.stopPropagation()}
              >
                <HelpCircle size={12} />
              </span>
            </Tooltip>
          </button>

          <button
            type="button"
            disabled={!isAuthenticated}
            onClick={() => {
              if (isAuthenticated) onChangeStorageChoice('account');
            }}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[12px] font-medium transition-colors ${
              !isAuthenticated
                ? 'opacity-50 cursor-not-allowed border-subtle bg-app text-muted'
                : storageChoice === 'account'
                  ? 'border-accent bg-accent/10 text-primary'
                  : 'border-subtle bg-app text-secondary hover:text-primary hover:border-default'
            }`}
          >
            <ShieldCheck size={13} />
            <span>Save to my account</span>
            {!isAuthenticated && (
              <span className="text-[10px] text-amber-500 font-normal">
                (Log in required)
              </span>
            )}
            <Tooltip
              content={
                !isAuthenticated
                  ? 'Log in to your account to save keys securely in your encrypted vault.'
                  : 'Account: your key is encrypted and stored on our safe servers; requests go from your browser to our proxy, which adds your key and forwards them to the provider; your key is never sent back to your browser, and prompts/responses are never logged.'
              }
            >
              <span
                role="button"
                tabIndex={0}
                className="inline-flex items-center justify-center text-muted hover:text-primary cursor-help ml-0.5"
                aria-label="Account mode explanation"
                onClick={(e) => e.stopPropagation()}
              >
                <HelpCircle size={12} />
              </span>
            </Tooltip>
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1 min-w-0">
          <Input
            type="password"
            required
            autoComplete="off"
            mono
            value={apiKeyInput}
            onChange={(e) => onChangeApiKeyInput(e.target.value)}
            placeholder={
              storageChoice === 'session'
                ? `Enter ${providerName} API key${keyHint ? ` (${keyHint})` : ''} for this session only`
                : `Enter ${providerName} API key${keyHint ? ` (${keyHint})` : ''} to save encrypted to account`
            }
            aria-label={`${providerName} API key`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {storageChoice === 'account' && (
            <Checkbox
              checked={verifyBeforeSave}
              onChange={(checked) => onChangeVerifyBeforeSave(checked)}
              label="Verify key before saving"
            />
          )}

          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={isSavingAccount}
            disabled={!apiKeyInput.trim()}
          >
            {storageChoice === 'session'
              ? 'Use for this session'
              : 'Save to my account'}
          </Button>

          {isReplacing && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onCancelReplacing}
            >
              Cancel
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
