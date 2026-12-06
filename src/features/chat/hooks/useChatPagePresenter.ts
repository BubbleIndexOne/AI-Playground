/**
 * @fileoverview Presenter hook for the Chat Page.
 * Manages conversation selection, agent switching, model preset resolution,
 * API key execution mode checks, live AI streaming loop, and optimistic message state.
 */

import { FormEvent, KeyboardEvent, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AI_PROVIDERS,
  isModelProvider,
  ModelProvider,
} from '../../../domain/providers';
import { selectExecutionMode } from '../../../runtime/providers/getLanguageModel';
import {
  getPreferredMode,
  subscribeSessionKeys,
} from '../../../runtime/providers/sessionKeyStore';
import { toast } from '../../../shared/ui';
import {
  ChatMessageRecord,
  ChatSessionRecord,
} from '../../../storage/interfaces/ChatRepository';
import { useAgentsQuery } from '../../agents/hooks/useAgents';
import { useModelCredentials } from '../../credentials/hooks/useModelCredentials';
import { useModelPresetsQuery } from '../../presets/hooks/useModelPresets';
import {
  useAgentChatsQuery,
  useChatMutations,
  useResolvedAgentToolsQuery,
} from './useChat';
import { useChatExecution } from './useChatExecution';
import { useChatPresetResolution } from './useChatPresetResolution';

const DEFAULT_MAX_ITERATIONS = 5;

export function useChatPagePresenter(onAutoScroll?: () => void) {
  const [searchParams] = useSearchParams();
  const initialAgentParam = searchParams.get('agentId');

  const { data: agents, isLoading: isAgentsLoading } = useAgentsQuery();
  const {
    data: credentials,
    isLoading: isCredentialsLoading,
    isError: isCredentialsError,
    error: credentialsError,
  } = useModelCredentials();

  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(initialAgentParam);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [promptInput, setPromptInput] = useState('');
  const [maxIterations, setMaxIterations] = useState(DEFAULT_MAX_ITERATIONS);
  const [deleteTarget, setDeleteTarget] = useState<ChatSessionRecord | null>(null);
  const [pendingKeyProvider, setPendingKeyProvider] = useState<ModelProvider | null>(null);
  const [isToolsDrawerOpen, setIsToolsDrawerOpen] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [isComposerFocused, setIsComposerFocused] = useState(false);
  const [, setSessionKeyTick] = useState(0);
  const [optimisticMessages, setOptimisticMessages] = useState<ChatMessageRecord[]>([]);

  useEffect(() => {
    return subscribeSessionKeys(() => {
      setSessionKeyTick((n) => n + 1);
    });
  }, []);

  useEffect(() => {
    if (!selectedAgentId && agents && agents.length > 0) {
      setSelectedAgentId(initialAgentParam ?? agents[0].id);
    }
  }, [agents, selectedAgentId, initialAgentParam]);

  const selectedAgent = agents?.find((a) => a.id === selectedAgentId) ?? null;

  const { data: presets, isLoading: isPresetsLoading } = useModelPresetsQuery(
    undefined,
    true
  );
  const { data: chats } = useAgentChatsQuery(selectedAgentId);
  const { data: resolvedTools } = useResolvedAgentToolsQuery(selectedAgent);
  const {
    createChatMutation,
    renameChatMutation,
    saveMessagesMutation,
    deleteChatMutation,
  } = useChatMutations(selectedAgentId);

  useEffect(() => {
    if (chats && chats.length > 0) {
      if (!selectedChatId || !chats.some((c) => c.id === selectedChatId)) {
        setSelectedChatId(chats[0].id);
      }
    } else {
      setSelectedChatId(null);
    }
  }, [chats, selectedChatId]);

  useEffect(() => {
    setOptimisticMessages([]);
  }, [selectedChatId]);

  const activeChat = chats?.find((c) => c.id === selectedChatId) ?? null;

  const {
    activePreset,
    isUsingDefaultPreset,
    presetProvider,
    hasVaultKey,
    hasActiveSessionKey,
  } = useChatPresetResolution({
    selectedAgent,
    presets,
    credentials,
  });

  const {
    isStreaming,
    streamingDraft,
    runtimeError,
    setRuntimeError,
    handleStop,
    executeRun,
  } = useChatExecution({
    selectedAgent,
    activePreset,
    resolvedTools: resolvedTools ?? [],
    maxIterations,
    onSaveHistory: async (chatId, messages) => {
      return saveMessagesMutation.mutateAsync({ chatId, messages });
    },
    onCreateFallbackSession: async (title) => {
      const created = await createChatMutation.mutateAsync(title);
      setSelectedChatId(created.id);
      return created;
    },
  });

  const displayedMessages = useMemo(() => {
    const serverMessages = activeChat?.messages ?? [];
    const serverIds = new Set(serverMessages.map((m) => m.id));
    const pending = optimisticMessages.filter((m) => !serverIds.has(m.id));
    return [
      ...serverMessages,
      ...pending,
      ...(streamingDraft ? [streamingDraft] : []),
    ];
  }, [activeChat?.messages, optimisticMessages, streamingDraft]);

  const handleCreateChat = async () => {
    if (!selectedAgentId) return;

    if (activeChat && (activeChat.messages ?? []).length === 0) {
      toast.info('Ready to chat', 'You are already in an empty conversation.');
      return;
    }

    const existingEmpty = (chats ?? []).find((c) => (c.messages ?? []).length === 0);
    if (existingEmpty) {
      setSelectedChatId(existingEmpty.id);
      toast.info('Empty chat ready', 'Switched to your existing empty conversation.');
      return;
    }

    const created = await createChatMutation.mutateAsync(undefined);
    setSelectedChatId(created.id);
  };

  const submitMessage = async () => {
    const trimmed = promptInput.trim();
    if (!selectedAgent || !trimmed || isStreaming) return;
    setRuntimeError(null);

    if (isPresetsLoading || isCredentialsLoading) {
      setRuntimeError(
        new Error(
          'Model configuration and credentials are still loading. Please wait a moment and try again.'
        )
      );
      return;
    }

    if (isCredentialsError) {
      setRuntimeError(
        credentialsError instanceof Error
          ? credentialsError
          : new Error('Failed to load credentials. Please check your connection and try again.')
      );
      return;
    }

    if (!presetProvider || !isModelProvider(presetProvider)) {
      const supported = AI_PROVIDERS.map((p) => p.id).join(', ');
      setRuntimeError(
        new Error(
          `Model provider "${activePreset?.provider || 'unknown'}" is unsupported. Supported providers: ${supported}.`
        )
      );
      return;
    }

    const preferredMode = getPreferredMode(presetProvider, hasVaultKey);
    const modeSelection = selectExecutionMode({
      provider: presetProvider,
      hasVaultKey,
      hasSessionKey: hasActiveSessionKey,
      preferredMode,
    });

    if (modeSelection.status === 'unsupported_provider') {
      setRuntimeError(new Error(modeSelection.message));
      return;
    }

    if (modeSelection.status === 'needs_key') {
      setPendingKeyProvider(modeSelection.provider);
      return;
    }

    const userMessage: ChatMessageRecord = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    setOptimisticMessages((prev) => [...prev, userMessage]);
    setPromptInput('');
    onAutoScroll?.();

    setPendingKeyProvider(null);
    await executeRun(modeSelection.provider, modeSelection.mode, userMessage, activeChat);
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitMessage();
  };

  const handleComposerKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitMessage();
    }
  };

  const handleConfirmDeleteChat = async () => {
    if (!deleteTarget) return;
    try {
      await deleteChatMutation.mutateAsync(deleteTarget.id);
      if (selectedChatId === deleteTarget.id) {
        const remaining = (chats ?? []).filter((c) => c.id !== deleteTarget.id);
        setSelectedChatId(remaining[0]?.id ?? null);
      }
      setDeleteTarget(null);
    } catch {
      // Handled by toast
    }
  };

  return {
    agents,
    isAgentsLoading,
    selectedAgentId,
    setSelectedAgentId,
    selectedAgent,
    chats,
    selectedChatId,
    setSelectedChatId,
    activeChat,
    displayedMessages,
    promptInput,
    setPromptInput,
    maxIterations,
    setMaxIterations,
    isStreaming,
    streamingDraft,
    runtimeError,
    setRuntimeError,
    deleteTarget,
    setDeleteTarget,
    pendingKeyProvider,
    setPendingKeyProvider,
    isToolsDrawerOpen,
    setIsToolsDrawerOpen,
    isInspectorOpen,
    setIsInspectorOpen,
    isComposerFocused,
    setIsComposerFocused,
    activePreset,
    isUsingDefaultPreset,
    presetProvider,
    hasVaultKey,
    hasActiveSessionKey,
    resolvedTools,
    handleCreateChat,
    handleFormSubmit,
    handleComposerKeyDown,
    handleStop,
    handleConfirmDeleteChat,
    renameChatMutation,
  };
}
