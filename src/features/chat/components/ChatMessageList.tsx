/**
 * @fileoverview Pure presentation component for the scrollable Chat Message List.
 * Displays user message bubbles, assistant markdown messages, active tool call cards,
 * runtime error alerts, and a floating jump-to-bottom FAB.
 */

import { AlertTriangle, ArrowDown, KeyRound } from 'lucide-react';
import React from 'react';
import { Link } from 'react-router-dom';
import { ProxyRuntimeError } from '../../../runtime/providers/authFetch';
import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import { BlobbieAvatar } from '../../../shared/ui';
import {
  ChatMessageRecord,
  ChatSessionRecord,
} from '../../../storage/interfaces/ChatRepository';
import { AgentRecord } from '../../../storage/interfaces/AgentRepository';
import { ChatToolCallCard } from './ChatToolCallCard';
import { MarkdownRenderer } from './MarkdownRenderer';

interface ChatMessageListProps {
  readonly containerRef: React.RefObject<HTMLDivElement | null>;
  readonly onScroll: () => void;
  readonly runtimeError: unknown;
  readonly onDismissError: () => void;
  readonly displayedMessages: readonly ChatMessageRecord[];
  readonly selectedAgent: AgentRecord | null;
  readonly showScrollBottom: boolean;
  readonly onScrollToBottom: () => void;
}

export function ChatMessageList({
  containerRef,
  onScroll,
  runtimeError,
  onDismissError,
  displayedMessages,
  selectedAgent,
  showScrollBottom,
  onScrollToBottom,
}: ChatMessageListProps) {
  const renderRuntimeError = () => {
    if (runtimeError === null) return null;

    if (runtimeError instanceof ProxyRuntimeError) {
      if (runtimeError.code === 'NO_VAULT_KEY') {
        return (
          <div className="rounded-xl border border-danger/30 bg-danger-tint px-4 py-3 text-[13px] text-primary flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle size={15} className="text-danger shrink-0" />
              <span>{runtimeError.message}</span>
            </div>
            <Link
              to="/credentials"
              className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
            >
              <KeyRound size={13} />
              Go to API Keys
            </Link>
          </div>
        );
      }

      if (runtimeError.code === 'PATH_NOT_ALLOWED') {
        return (
          <div className="rounded-xl border border-danger/30 bg-danger-tint px-4 py-3 text-[13px] text-primary space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium">{runtimeError.message}</span>
              <button
                type="button"
                onClick={onDismissError}
                className="text-[12px] text-secondary hover:text-primary cursor-pointer"
              >
                Dismiss
              </button>
            </div>
            {runtimeError.details && (
              <p className="font-mono text-[12px] text-secondary break-all">
                {runtimeError.details}
              </p>
            )}
          </div>
        );
      }
    }

    return (
      <ErrorBanner
        error={runtimeError}
        title="Agent execution error"
        onDismiss={onDismissError}
      />
    );
  };

  return (
    <div className="relative flex-1 min-h-0 flex flex-col">
      <div
        ref={containerRef}
        onScroll={onScroll}
        className="flex-1 overflow-y-auto no-scrollbar px-6 py-6 space-y-6"
      >
        {renderRuntimeError()}

        {displayedMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-1.5">
            <p className="text-[14px] font-medium text-primary">
              Start a conversation with {selectedAgent?.name}
            </p>
            <p className="text-[13px] text-secondary max-w-sm">
              Press Enter to send a message, or Shift + Enter for a new line.
            </p>
          </div>
        ) : (
          displayedMessages.map((msg) =>
            msg.role === 'user' ? (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-xl rounded-xl border border-subtle bg-raised px-4 py-2.5 text-[14px] text-primary whitespace-pre-wrap leading-relaxed">
                  {msg.content}
                </div>
              </div>
            ) : (
              <div key={msg.id} className="w-full space-y-3">
                <div className="text-[12px] font-medium text-secondary flex items-center gap-1.5">
                  <BlobbieAvatar
                    config={selectedAgent?.avatar ?? selectedAgent?.name}
                    size="xs"
                    interactive={false}
                  />
                  <span>{selectedAgent?.name ?? 'Assistant'}</span>
                </div>

                {msg.toolCalls && msg.toolCalls.length > 0 && (
                  <div className="space-y-2">
                    {msg.toolCalls.map((tc) => (
                      <ChatToolCallCard key={tc.id} toolCall={tc} />
                    ))}
                  </div>
                )}

                {msg.content && <MarkdownRenderer content={msg.content} />}
              </div>
            )
          )
        )}
      </div>

      {/* Floating Scroll to Bottom Indicator */}
      {showScrollBottom && (
        <button
          type="button"
          onClick={onScrollToBottom}
          className="absolute bottom-3 right-6 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card/95 hover:bg-raised border border-subtle text-[12px] font-medium text-primary shadow-raised transition-all backdrop-blur-md cursor-pointer animate-fade-in"
          title="Jump to latest message"
        >
          <ArrowDown size={13} className="text-accent" />
          <span>Scroll to bottom</span>
        </button>
      )}
    </div>
  );
}
