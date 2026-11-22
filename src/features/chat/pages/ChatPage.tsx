/**
 * @fileoverview ChatPage provides the primary conversation interface for interacting with configured AI agents.
 * Handles chat sessions, model presets, credential checks, and live AI streaming execution.
 * Completely declarative presentation layer consuming useChatPagePresenter and useChatScroll.
 */

import { Bot } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ConfirmDialog, EmptyState, toast } from '../../../shared/ui';
import { ChatComposerArea } from '../components/ChatComposerArea';
import { ChatHeaderBar } from '../components/ChatHeaderBar';
import { ChatInspectorDrawer } from '../components/ChatInspectorDrawer';
import { ChatMessageList } from '../components/ChatMessageList';
import { ChatSidebar } from '../components/ChatSidebar';
import { ChatToolsDrawer } from '../components/ChatToolsDrawer';
import { useChatPagePresenter } from '../hooks/useChatPagePresenter';
import { useChatScroll } from '../hooks/useChatScroll';

export function ChatPage() {
  const navigate = useNavigate();
  const {
    messageContainerRef,
    showScrollBottom,
    handleMessageScroll,
    scrollToBottom,
    triggerAutoScroll,
  } = useChatScroll();

  const {
    agents,
    isAgentsLoading,
    selectedAgentId,
    setSelectedAgentId,
    selectedAgent,
    chats,
    selectedChatId,
    setSelectedChatId,
    displayedMessages,
    promptInput,
    setPromptInput,
    maxIterations,
    setMaxIterations,
    isStreaming,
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
  } = useChatPagePresenter(triggerAutoScroll);

  if (isAgentsLoading) {
    return (
      <div className="flex items-center justify-center h-64 text-[13px] text-secondary">
        Loading agents and settings…
      </div>
    );
  }

  if (!agents || agents.length === 0) {
    return (
      <EmptyState
        icon={<Bot size={20} />}
        title="No agents available"
        description="Create an agent with a system prompt and model preset before starting a conversation."
        actionLabel="Create agent"
        onAction={() => navigate('/agents')}
      />
    );
  }

  return (
    <div className="flex flex-col md:flex-row gap-5 h-[calc(100vh-5rem)] min-h-[540px]">
      <ChatSidebar
        agents={agents ?? []}
        selectedAgentId={selectedAgentId}
        onSelectAgent={(id) => {
          setSelectedAgentId(id || null);
          setSelectedChatId(null);
          setPendingKeyProvider(null);
          setRuntimeError(null);
        }}
        chats={chats ?? []}
        selectedChatId={selectedChatId}
        onSelectChat={setSelectedChatId}
        onCreateChat={handleCreateChat}
        onRenameChat={(chatId, title) => {
          renameChatMutation.mutate({ chatId, title });
          toast.success('Conversation renamed');
        }}
        onRequestDeleteChat={setDeleteTarget}
      />

      {/* Right Conversation Pane */}
      <div className="flex-1 rounded-xl border border-subtle bg-card shadow-card flex flex-col min-w-0 overflow-hidden">
        <ChatHeaderBar
          selectedAgent={selectedAgent}
          activePreset={activePreset}
          isUsingDefaultPreset={isUsingDefaultPreset}
          presetProvider={presetProvider}
          hasVaultKey={hasVaultKey}
          hasActiveSessionKey={hasActiveSessionKey}
          resolvedToolsCount={(resolvedTools ?? []).length}
          isComposerFocused={isComposerFocused}
          onOpenInspector={() => setIsInspectorOpen(true)}
          onOpenToolsDrawer={() => setIsToolsDrawerOpen(true)}
          onRequestConfigureKey={setPendingKeyProvider}
        />

        <ChatMessageList
          containerRef={messageContainerRef}
          onScroll={handleMessageScroll}
          runtimeError={runtimeError}
          onDismissError={() => setRuntimeError(null)}
          displayedMessages={displayedMessages}
          selectedAgent={selectedAgent}
          showScrollBottom={showScrollBottom}
          onScrollToBottom={() => scrollToBottom('smooth')}
        />

        <ChatComposerArea
          promptInput={promptInput}
          onPromptChange={setPromptInput}
          onComposerFocus={() => setIsComposerFocused(true)}
          onComposerBlur={() => setIsComposerFocused(false)}
          onKeyDown={handleComposerKeyDown}
          onSubmit={handleFormSubmit}
          isStreaming={isStreaming}
          hasSelectedAgent={Boolean(selectedAgent)}
          onStop={handleStop}
          pendingKeyProvider={pendingKeyProvider}
          onResolvedKey={async () => {
            setPendingKeyProvider(null);
            handleFormSubmit({ preventDefault: () => {} } as any);
          }}
          onCancelKey={() => setPendingKeyProvider(null)}
        />
      </div>

      <ChatToolsDrawer
        open={isToolsDrawerOpen}
        onClose={() => setIsToolsDrawerOpen(false)}
        selectedAgent={selectedAgent}
        resolvedTools={resolvedTools ?? []}
      />

      <ChatInspectorDrawer
        open={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
        selectedAgent={selectedAgent}
        activePreset={activePreset}
        maxIterations={maxIterations}
        onMaxIterationsChange={setMaxIterations}
        hasVaultKey={hasVaultKey}
        hasActiveSessionKey={hasActiveSessionKey}
        presetProvider={presetProvider}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title={`Delete "${deleteTarget?.title ?? ''}"?`}
        description="This conversation will be removed from this browser."
        confirmLabel="Delete chat"
        isDestructive
        onConfirm={handleConfirmDeleteChat}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
