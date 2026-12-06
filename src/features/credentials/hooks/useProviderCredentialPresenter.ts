/**
 * @fileoverview Presenter hook managing provider credential lifecycle, session vs account vault
 * storage selection, testing, replacing, and removal confirmations.
 */

import { FormEvent, useEffect, useState } from 'react';
import { ModelCredentialItem } from '../../../api/types/credentials';
import { getProviderConfig } from '../../../domain/providers';
import {
  clearSessionKey,
  getPreferredMode,
  getSessionKeyPreview,
  hasProviderNeedsAttention,
  hasSessionKey,
  setPreferredMode,
  setSessionKey,
  subscribeSessionKeys,
} from '../../../runtime/providers/sessionKeyStore';
import { toast } from '../../../shared/ui';
import { useAuthSession } from '../../auth/hooks/useAuth';
import {
  useDeleteModelCredential,
  useSaveModelCredential,
  useTestModelCredential,
} from './useModelCredentials';

interface UseProviderCredentialPresenterOptions {
  readonly provider: string;
  readonly providerName: string;
  readonly credential: ModelCredentialItem | null;
}

export function useProviderCredentialPresenter({
  provider,
  providerName,
  credential,
}: UseProviderCredentialPresenterOptions) {
  const keyHint = getProviderConfig(provider)?.keyHint;
  const { isAuthenticated } = useAuthSession();
  const saveMutation = useSaveModelCredential();
  const deleteMutation = useDeleteModelCredential();
  const testMutation = useTestModelCredential();

  const [sessionKeyActive, setSessionKeyActive] = useState(() =>
    hasSessionKey(provider)
  );
  const [sessionPreview, setSessionPreview] = useState(() =>
    getSessionKeyPreview(provider)
  );
  const [needsAttention, setNeedsAttention] = useState(() =>
    hasProviderNeedsAttention(provider)
  );

  useEffect(() => {
    return subscribeSessionKeys(() => {
      setSessionKeyActive(hasSessionKey(provider));
      setSessionPreview(getSessionKeyPreview(provider));
      setNeedsAttention(hasProviderNeedsAttention(provider));
    });
  }, [provider]);

  const [storageChoice, setStorageChoice] = useState<'session' | 'account'>(
    () => getPreferredMode(provider, Boolean(credential))
  );

  const [apiKeyInput, setApiKeyInput] = useState('');
  const [verifyBeforeSave, setVerifyBeforeSave] = useState(true);
  const [isReplacing, setIsReplacing] = useState(false);
  const [confirmRemoveAccountOpen, setConfirmRemoveAccountOpen] =
    useState(false);
  const [confirmRemoveSessionOpen, setConfirmRemoveSessionOpen] =
    useState(false);
  const [inlineError, setInlineError] = useState<unknown>(null);

  useEffect(() => {
    return () => {
      setApiKeyInput('');
    };
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = apiKeyInput.trim();
    if (!trimmed) return;

    setInlineError(null);

    if (storageChoice === 'session') {
      setSessionKey(provider, trimmed);
      setPreferredMode(provider, 'session');
      setApiKeyInput('');
      setIsReplacing(false);
      toast.success(`${providerName} key saved for this session only`);
      return;
    }

    // Account vault save
    try {
      const res = await saveMutation.mutateAsync({
        provider,
        apiKey: trimmed,
        verify: verifyBeforeSave,
      });
      setPreferredMode(provider, 'account');
      setApiKeyInput('');
      setIsReplacing(false);
      toast.success(res.message);
    } catch (err) {
      setInlineError(err);
    }
  };

  const handleTest = async () => {
    setInlineError(null);
    try {
      const res = await testMutation.mutateAsync(provider);
      const latencySuffix =
        typeof res.details?.latencyMs === 'number'
          ? ` (${res.details.latencyMs} ms)`
          : '';
      toast.success(`${res.message}${latencySuffix}`);
    } catch (err) {
      setInlineError(err);
    }
  };

  const handleConfirmRemoveAccount = async () => {
    setInlineError(null);
    try {
      const res = await deleteMutation.mutateAsync(provider);
      setConfirmRemoveAccountOpen(false);
      setIsReplacing(false);
      setApiKeyInput('');
      toast.success(res.message);
    } catch (err) {
      setConfirmRemoveAccountOpen(false);
      setInlineError(err);
    }
  };

  const handleRemoveSessionKey = () => {
    clearSessionKey(provider);
    setIsReplacing(false);
    setApiKeyInput('');
    setConfirmRemoveSessionOpen(false);
    toast.success(`${providerName} session key removed`);
  };

  const hasConfiguredKey = Boolean(credential) || sessionKeyActive;
  const showForm = !hasConfiguredKey || isReplacing;

  return {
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
    isSavingAccount: storageChoice === 'account' && saveMutation.isPending,
    isDeletingAccount: deleteMutation.isPending,
    isTesting: testMutation.isPending,
  };
}
