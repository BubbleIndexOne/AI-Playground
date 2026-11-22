/**
 * @fileoverview Pure presentation component for the Chat Composer Area.
 * Houses the auto-growing message textarea, Enter-to-send bindings,
 * live stop button, and the session key prompt.
 */

import { CornerDownLeft, Square } from 'lucide-react';
import React, { FormEvent, KeyboardEvent } from 'react';
import { ModelProvider } from '../../../domain/providers';
import { CredentialExecutionMode } from '../../../runtime/providers/getLanguageModel';
import { Button, Textarea } from '../../../shared/ui';
import { ComposerKeyPrompt } from './ComposerKeyPrompt';

interface ChatComposerAreaProps {
  readonly promptInput: string;
  readonly onPromptChange: (value: string) => void;
  readonly onComposerFocus: () => void;
  readonly onComposerBlur: () => void;
  readonly onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  readonly onSubmit: (e: FormEvent) => void;
  readonly isStreaming: boolean;
  readonly hasSelectedAgent: boolean;
  readonly onStop: () => void;
  readonly pendingKeyProvider: ModelProvider | null;
  readonly onResolvedKey: (mode: CredentialExecutionMode) => void;
  readonly onCancelKey: () => void;
}

export function ChatComposerArea({
  promptInput,
  onPromptChange,
  onComposerFocus,
  onComposerBlur,
  onKeyDown,
  onSubmit,
  isStreaming,
  hasSelectedAgent,
  onStop,
  pendingKeyProvider,
  onResolvedKey,
  onCancelKey,
}: ChatComposerAreaProps) {
  return (
    <div className="p-4 border-t border-subtle bg-card shrink-0">
      {pendingKeyProvider && (
        <ComposerKeyPrompt
          provider={pendingKeyProvider}
          onResolved={onResolvedKey}
          onCancel={onCancelKey}
        />
      )}

      <form onSubmit={onSubmit}>
        <div className="flex items-end gap-2 rounded-xl border border-subtle focus-within:border-accent bg-app p-2 transition-colors">
          <Textarea
            autoGrow
            rows={1}
            value={promptInput}
            onChange={(e) => onPromptChange(e.target.value)}
            onFocus={onComposerFocus}
            onBlur={onComposerBlur}
            onKeyDown={onKeyDown}
            disabled={isStreaming || !hasSelectedAgent}
            placeholder="Ask anything... (Enter to send, Shift+Enter for newline)"
            className="border-0 bg-transparent focus-visible:outline-none px-2 py-1 min-h-[36px]"
          />

          {isStreaming ? (
            <Button
              variant="danger"
              size="md"
              icon={<Square size={13} />}
              onClick={onStop}
            >
              Stop
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              type="submit"
              icon={<CornerDownLeft size={14} />}
              disabled={!promptInput.trim() || !hasSelectedAgent}
            >
              Send
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
