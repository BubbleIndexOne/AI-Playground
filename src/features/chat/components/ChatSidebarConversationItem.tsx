/**
 * @fileoverview Pure presentation component for a single conversation row in the Chat Sidebar.
 * Supports inline renaming, keyboard shortcuts (Enter/Escape), selection, and deletion triggering.
 */

import { Edit2, MessageSquare, Trash2 } from 'lucide-react';
import { Button, IconButton, Input } from '../../../shared/ui';
import { ChatSessionRecord } from '../../../storage/interfaces/ChatRepository';

interface ChatSidebarConversationItemProps {
  readonly chat: ChatSessionRecord;
  readonly isActive: boolean;
  readonly isRenaming: boolean;
  readonly renameText: string;
  readonly onRenameTextChange: (text: string) => void;
  readonly onStartRename: () => void;
  readonly onSaveRename: () => void;
  readonly onCancelRename: () => void;
  readonly onSelect: () => void;
  readonly onRequestDelete: () => void;
}

export function ChatSidebarConversationItem({
  chat,
  isActive,
  isRenaming,
  renameText,
  onRenameTextChange,
  onStartRename,
  onSaveRename,
  onCancelRename,
  onSelect,
  onRequestDelete,
}: ChatSidebarConversationItemProps) {
  return (
    <div
      className={`group rounded-lg px-2.5 py-1.5 text-[13px] transition-colors ${
        isActive
          ? 'bg-accent-tint text-primary font-medium'
          : 'text-secondary hover:text-primary hover:bg-hover'
      }`}
    >
      {isRenaming ? (
        <div className="flex items-center gap-1.5">
          <Input
            value={renameText}
            onChange={(e) => onRenameTextChange(e.target.value)}
            className="text-[12px] h-7 px-1.5"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                onSaveRename();
              } else if (e.key === 'Escape') {
                onCancelRename();
              }
            }}
          />
          <Button
            variant="primary"
            size="sm"
            className="h-7 text-[11px] px-2"
            onClick={onSaveRename}
          >
            Save
          </Button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={onSelect}
            className="flex-1 flex items-center gap-2 text-left min-w-0 cursor-pointer"
          >
            <MessageSquare
              size={13}
              className={`shrink-0 ${isActive ? 'text-accent' : 'text-muted'}`}
            />
            <span className="truncate">{chat.title}</span>
          </button>

          <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 flex items-center gap-0.5 shrink-0 transition-opacity">
            <IconButton
              aria-label="Rename conversation"
              icon={<Edit2 size={12} />}
              size="sm"
              onClick={onStartRename}
            />
            <IconButton
              aria-label="Delete conversation"
              icon={<Trash2 size={12} />}
              variant="danger"
              size="sm"
              onClick={onRequestDelete}
            />
          </div>
        </div>
      )}
    </div>
  );
}
