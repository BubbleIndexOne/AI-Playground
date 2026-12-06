/**
 * @fileoverview Row component displaying a provider credential, session vs account status,
 * verification badges, inline key replacement, and testing actions.
 */

import {
  Activity,
  AlertTriangle,
  KeyRound,
  Laptop,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { ApiError } from '../../../api/http/errors';
import { ModelCredentialItem } from '../../../api/types/credentials';
import { ModelProvider } from '../../../domain/providers';
import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import {
  Badge,
  Button,
  ConfirmDialog,
  Tooltip,
} from '../../../shared/ui';
import {
  formatDateTime,
  formatRelativeTime,
} from '../../../shared/utils/formatters';
import { useProviderCredentialPresenter } from '../hooks/useProviderCredentialPresenter';
import { ProviderKeyForm } from './ProviderKeyForm';

interface ProviderCredentialRowProps {
  readonly provider: string;
  readonly providerName: string;
  readonly credential: ModelCredentialItem | null;
}

export function ProviderCredentialRow({
  provider,
  providerName,
  credential,
}: ProviderCredentialRowProps) {
  const {
    keyHint,
    isAuthenticated,
    sessionKeyActive,
    sessionPreview,
    needsAttention,
    storageChoice,
    setStorageChoice,
    apiKeyInput,
    setApiKeyInput,
    verifyBeforeSave,
    setVerifyBeforeSave,
    isReplacing,
    setIsReplacing,
    confirmRemoveAccountOpen,
    setConfirmRemoveAccountOpen,
    confirmRemoveSessionOpen,
    setConfirmRemoveSessionOpen,
    inlineError,
    setInlineError,
    hasConfiguredKey,
    showForm,
    handleSave,
    handleTest,
    handleConfirmRemoveAccount,
    handleRemoveSessionKey,
    isSavingAccount,
    isDeletingAccount,
    isTesting,
  } = useProviderCredentialPresenter({ provider, providerName, credential });

  return (
    <div className="p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-9 h-9 rounded-lg border border-subtle bg-raised flex items-center justify-center text-secondary shrink-0">
            <KeyRound size={16} />
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[14px] font-semibold text-primary">
                {providerName}
              </span>

              {credential ? (
                <Badge variant="success">
                  <ShieldCheck size={12} className="mr-1" />
                  Saved to account
                </Badge>
              ) : sessionKeyActive ? (
                <Badge variant="neutral">
                  <Laptop size={12} className="mr-1" />
                  This session only
                </Badge>
              ) : null}

              {needsAttention && (
                <Badge variant="warning">
                  <AlertTriangle size={12} className="mr-1" />
                  Needs attention
                </Badge>
              )}
            </div>

            {/* Account key preview & details */}
            {credential && (
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-secondary">
                <Tooltip content="Account keys are securely encrypted on the server and cannot be viewed or copied again.">
                  <span className="font-mono text-primary cursor-help underline decoration-dotted">
                    {credential.preview ?? '••••a3f9'}
                  </span>
                </Tooltip>
                <span aria-hidden="true">·</span>
                {credential.last_verified_at ? (
                  <Tooltip content={formatDateTime(credential.last_verified_at)}>
                    <span className="text-secondary underline decoration-dotted cursor-default">
                      Verified {formatRelativeTime(credential.last_verified_at)}
                    </span>
                  </Tooltip>
                ) : (
                  <span className="text-muted">Not verified</span>
                )}
              </div>
            )}

            {/* Session key preview & details */}
            {!credential && sessionKeyActive && (
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-secondary">
                <Tooltip content="Kept only in this browser tab memory; cleared when tab is closed.">
                  <span className="font-mono text-primary cursor-help underline decoration-dotted">
                    {sessionPreview ?? '••••'}
                  </span>
                </Tooltip>
                <span aria-hidden="true">·</span>
                <span className="text-muted">Active for current session</span>
              </div>
            )}
          </div>
        </div>

        {/* Existing key actions */}
        {hasConfiguredKey && !isReplacing && (
          <div className="flex items-center gap-2 shrink-0">
            {credential && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={isTesting}
                icon={<Activity size={14} />}
                onClick={handleTest}
              >
                Test
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={<RefreshCw size={14} />}
              onClick={() => {
                setInlineError(null);
                setApiKeyInput('');
                setIsReplacing(true);
              }}
            >
              Replace
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-danger hover:text-danger"
              icon={<Trash2 size={14} />}
              onClick={() => {
                if (credential) {
                  setConfirmRemoveAccountOpen(true);
                } else {
                  setConfirmRemoveSessionOpen(true);
                }
              }}
            >
              Remove
            </Button>
          </div>
        )}
      </div>

      {inlineError !== null && (
        <ErrorBanner
          error={
            inlineError instanceof ApiError || inlineError instanceof Error
              ? inlineError
              : new Error('Operation failed')
          }
          onDismiss={() => setInlineError(null)}
        />
      )}

      {/* Key entry & storage choice form */}
      {showForm && (
        <ProviderKeyForm
          providerName={providerName}
          keyHint={keyHint}
          storageChoice={storageChoice}
          onChangeStorageChoice={setStorageChoice}
          isAuthenticated={isAuthenticated}
          apiKeyInput={apiKeyInput}
          onChangeApiKeyInput={setApiKeyInput}
          verifyBeforeSave={verifyBeforeSave}
          onChangeVerifyBeforeSave={setVerifyBeforeSave}
          isSavingAccount={isSavingAccount}
          isReplacing={isReplacing}
          onCancelReplacing={() => {
            setIsReplacing(false);
            setApiKeyInput('');
            setInlineError(null);
          }}
          onSubmit={handleSave}
        />
      )}

      {/* Remove Account Key Confirmation */}
      <ConfirmDialog
        open={confirmRemoveAccountOpen}
        title={`Remove ${providerName} key from account?`}
        description={`This removes your ${providerName} key from your encrypted server vault. Requests will no longer use this key.`}
        confirmLabel="Remove"
        isDestructive
        isPending={isDeletingAccount}
        onConfirm={handleConfirmRemoveAccount}
        onCancel={() => setConfirmRemoveAccountOpen(false)}
      />

      {/* Remove Session Key Confirmation */}
      <ConfirmDialog
        open={confirmRemoveSessionOpen}
        title={`Remove ${providerName} session key?`}
        description={`This clears the in-memory ${providerName} session key from this browser tab.`}
        confirmLabel="Remove"
        isDestructive
        onConfirm={handleRemoveSessionKey}
        onCancel={() => setConfirmRemoveSessionOpen(false)}
      />
    </div>
  );
}
