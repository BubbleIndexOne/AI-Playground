/**
 * @fileoverview Custom hook executing agent chat streaming loops, abort controller management,
 * and error state normalization.
 */

import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ModelPreset } from '../../../api/types/modelPresets.types';
import { ModelProvider } from '../../../domain/providers';
import { ProxyRuntimeError } from '../../../runtime/providers/authFetch';
import { CredentialExecutionMode } from '../../../runtime/providers/getLanguageModel';
import { markProviderNeedsAttention } from '../../../runtime/providers/sessionKeyStore';
import { ResolvedExecutableTool } from '../../../runtime/executors/ToolExecutor';
import { AgentRecord } from '../../../storage/interfaces/AgentRepository';
import {
  ChatMessageRecord,
  ChatSessionRecord,
} from '../../../storage/interfaces/ChatRepository';
import { chatService } from '../services/chat.service';

interface UseChatExecutionOptions {
  readonly selectedAgent: AgentRecord | null;
  readonly activePreset: ModelPreset;
  readonly resolvedTools: readonly ResolvedExecutableTool[];
  readonly maxIterations: number;
  readonly onSaveHistory: (chatId: string, messages: readonly ChatMessageRecord[]) => Promise<unknown>;
  readonly onCreateFallbackSession: (title: string) => Promise<ChatSessionRecord>;
}

export function useChatExecution({
  selectedAgent,
  activePreset,
  resolvedTools,
  maxIterations,
  onSaveHistory,
  onCreateFallbackSession,
}: UseChatExecutionOptions) {
  const navigate = useNavigate();
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingDraft, setStreamingDraft] = useState<ChatMessageRecord | null>(null);
  const [runtimeError, setRuntimeError] = useState<unknown>(null);

  const stopRequestedRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleStop = () => {
    stopRequestedRef.current = true;
    abortControllerRef.current?.abort();
    setIsStreaming(false);
    setStreamingDraft(null);
  };

  const executeRun = async (
    provider: ModelProvider,
    mode: CredentialExecutionMode,
    userMessage: ChatMessageRecord,
    activeChat: ChatSessionRecord | null
  ) => {
    if (!selectedAgent) return;
    setRuntimeError(null);
    stopRequestedRef.current = false;
    abortControllerRef.current = new AbortController();

    const modelId =
      activePreset?.model_id ??
      (provider === 'anthropic'
        ? 'claude-3-5-sonnet-latest'
        : provider === 'google'
          ? 'gemini-3.5-flash'
          : 'gpt-4o-mini');

    let chatSession = activeChat;
    if (!chatSession) {
      chatSession = await onCreateFallbackSession(userMessage.content.slice(0, 42));
    }

    const nextHistory = [...(chatSession.messages ?? []), userMessage];

    // Optimistically save user message in background
    onSaveHistory(chatSession.id, nextHistory).catch(() => {});

    setIsStreaming(true);
    setStreamingDraft(null);

    try {
      const assistantMessage = await chatService.runLoop({
        agent: selectedAgent,
        provider,
        mode,
        modelId,
        presetParams: activePreset?.hydrated_params ?? activePreset?.params ?? {},
        resolvedTools: resolvedTools as ResolvedExecutableTool[],
        history: nextHistory,
        maxIterations,
        abortSignal: abortControllerRef.current.signal,
        onPartialUpdate: (draft) => {
          if (!stopRequestedRef.current) {
            setStreamingDraft(draft);
          }
        },
      });

      if (!stopRequestedRef.current) {
        await onSaveHistory(chatSession.id, [...nextHistory, assistantMessage]);
      } else if (assistantMessage.content.trim() || assistantMessage.toolCalls?.length) {
        await onSaveHistory(chatSession.id, [...nextHistory, assistantMessage]);
      }
    } catch (err) {
      if (
        abortControllerRef.current?.signal.aborted ||
        (err instanceof Error && err.name === 'AbortError') ||
        stopRequestedRef.current
      ) {
        return;
      }
      if (err instanceof ProxyRuntimeError && err.code === 'UNAUTHORIZED') {
        navigate('/auth/login', { replace: true });
        return;
      }
      const errMsg = (err instanceof Error ? err.message : String(err)).toLowerCase();
      const isRejected =
        errMsg.includes('api key') ||
        errMsg.includes('invalid_api_key') ||
        errMsg.includes('incorrect api key') ||
        errMsg.includes('unauthorized') ||
        errMsg.includes('authentication') ||
        (err instanceof ProxyRuntimeError && (err.status === 401 || err.status === 400));

      if (isRejected && provider) {
        markProviderNeedsAttention(provider);
      }
      setRuntimeError(err);
    } finally {
      setIsStreaming(false);
      setStreamingDraft(null);
      abortControllerRef.current = null;
    }
  };

  return {
    isStreaming,
    streamingDraft,
    runtimeError,
    setRuntimeError,
    handleStop,
    executeRun,
  };
}
