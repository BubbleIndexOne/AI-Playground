/**
 * @fileoverview ChatSidebar component organizing active agents and conversation sessions.
 * Features real-time conversation search, an always-visible left agent rail,
 * and conversational management actions.
 */

import { MessageSquare, Plus, Search, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BlobbieAvatar,
  Button,
  IconButton,
  Input,
  Tooltip,
} from '../../../shared/ui';
import { AgentRecord } from '../../../storage/interfaces/AgentRepository';
import { ChatSessionRecord } from '../../../storage/interfaces/ChatRepository';
import { ChatSidebarConversationItem } from './ChatSidebarConversationItem';
import { SlidingAgentName } from './SlidingAgentName';

interface ChatSidebarProps {
  readonly agents: readonly AgentRecord[];
  readonly selectedAgentId: string | null;
  readonly onSelectAgent: (id: string) => void;
  readonly chats: readonly ChatSessionRecord[];
  readonly selectedChatId: string | null;
  readonly onSelectChat: (id: string) => void;
  readonly onCreateChat: () => void;
  readonly onRenameChat: (chatId: string, title: string) => void;
  readonly onRequestDeleteChat: (chat: ChatSessionRecord) => void;
}

export function ChatSidebar({
  agents,
  selectedAgentId,
  onSelectAgent,
  chats,
  selectedChatId,
  onSelectChat,
  onCreateChat,
  onRenameChat,
  onRequestDeleteChat,
}: ChatSidebarProps) {
  const navigate = useNavigate();
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [searchFilter, setSearchFilter] = useState('');

  const selectedAgent = agents.find((a) => a.id === selectedAgentId);

  const filteredChats = useMemo(() => {
    if (!searchFilter.trim()) return chats ?? [];
    const query = searchFilter.toLowerCase().trim();
    return (chats ?? []).filter(
      (c) =>
        (c.title ?? '').toLowerCase().includes(query) ||
        (c.messages ?? []).some((m) =>
          (m.content ?? '').toLowerCase().includes(query)
        )
    );
  }, [chats, searchFilter]);

  return (
    <div className="w-full md:w-80 shrink-0 rounded-xl border border-subtle bg-card shadow-card flex flex-row h-full min-h-[540px] overflow-hidden">
      {/* ─── LEFT RAIL: All Agents Always Visible ─── */}
      <div className="w-[62px] shrink-0 bg-app/60 border-r border-subtle flex flex-col items-center py-3 select-none justify-between">
        <div className="w-full flex flex-col items-center gap-2.5 overflow-y-auto no-scrollbar max-h-[calc(100vh-12rem)]">
          <span className="text-[9px] font-bold text-muted uppercase tracking-wider pb-0.5">
            Agents
          </span>

          {agents.map((agent) => {
            const isCurrent = agent.id === selectedAgentId;

            return (
              <Tooltip key={agent.id} content={agent.name} side="right">
                <button
                  type="button"
                  onClick={() => onSelectAgent(agent.id)}
                  className={`relative p-1 rounded-xl transition-all cursor-pointer flex items-center justify-center ${
                    isCurrent
                      ? 'ring-2 ring-accent bg-raised shadow-xs'
                      : 'opacity-75 hover:opacity-100 hover:bg-hover'
                  }`}
                  aria-label={`Select agent ${agent.name}`}
                >
                  {isCurrent && (
                    <span className="absolute -left-1.5 top-2.5 bottom-2.5 w-1 bg-accent rounded-r-full shadow-xs" />
                  )}
                  <BlobbieAvatar
                    config={agent.avatar ?? agent.name}
                    size={36}
                    interactive={false}
                  />
                </button>
              </Tooltip>
            );
          })}
        </div>

        <div className="pt-2 border-t border-subtle/80 flex flex-col items-center gap-2">
          <Tooltip content="Explore community agents in marketplace" side="right">
            <IconButton
              aria-label="Community agents marketplace"
              icon={<Sparkles size={14} className="text-accent" />}
              size="sm"
              onClick={() => navigate('/marketplace')}
            />
          </Tooltip>
          <Tooltip content="Create new agent" side="right">
            <IconButton
              aria-label="Create agent"
              icon={<Plus size={14} />}
              size="sm"
              onClick={() => navigate('/agents')}
            />
          </Tooltip>
        </div>
      </div>

      {/* ─── RIGHT MAIN PANEL: Active Agent Conversations & Search ─── */}
      <div className="flex-1 flex flex-col min-w-0 bg-card overflow-hidden">
        {/* Active Agent Header with Sliding Marquee */}
        <div className="px-3 py-2.5 border-b border-subtle flex items-center justify-between gap-1.5 bg-raised/30 shrink-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <BlobbieAvatar
              config={selectedAgent?.avatar ?? selectedAgent?.name}
              size={24}
              interactive={false}
            />
            <div className="font-semibold text-primary text-[13px] leading-tight flex-1 min-w-0 flex items-center">
              <SlidingAgentName name={selectedAgent?.name ?? 'Conversations'} />
            </div>
          </div>

          <Tooltip content="New conversation">
            <Button
              variant="secondary"
              size="sm"
              icon={<Plus size={13} />}
              onClick={onCreateChat}
              className="h-7 px-2 text-[11px] shrink-0"
            >
              New
            </Button>
          </Tooltip>
        </div>

        {/* Real-time Conversation Search Bar */}
        <div className="px-2.5 py-2 border-b border-subtle bg-app/40 shrink-0">
          <div className="relative flex items-center">
            <Search
              size={12}
              className="absolute left-2.5 text-muted pointer-events-none"
            />
            <Input
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search conversations…"
              className="text-[12px] h-7 pl-7 pr-7 bg-card border-subtle"
            />
            {searchFilter && (
              <button
                type="button"
                onClick={() => setSearchFilter('')}
                className="absolute right-2 text-muted hover:text-primary p-0.5 cursor-pointer"
                title="Clear search"
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Conversation Sessions List */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-2 space-y-1">
          {filteredChats.length === 0 ? (
            <div className="p-4 text-center text-muted text-[12px] space-y-2">
              <p>
                {searchFilter
                  ? `No chats matching "${searchFilter}"`
                  : `No conversations yet for ${selectedAgent?.name ?? 'agent'}.`}
              </p>
              {!searchFilter && (
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<Sparkles size={12} />}
                  onClick={onCreateChat}
                  className="text-[11px] text-accent"
                >
                  Start a chat
                </Button>
              )}
            </div>
          ) : (
            filteredChats.map((chat) => (
              <ChatSidebarConversationItem
                key={chat.id}
                chat={chat}
                isActive={chat.id === selectedChatId}
                isRenaming={renamingId === chat.id}
                renameText={renameText}
                onRenameTextChange={setRenameText}
                onStartRename={() => {
                  setRenamingId(chat.id);
                  setRenameText(chat.title);
                }}
                onSaveRename={() => {
                  onRenameChat(chat.id, renameText);
                  setRenamingId(null);
                }}
                onCancelRename={() => setRenamingId(null)}
                onSelect={() => onSelectChat(chat.id)}
                onRequestDelete={() => onRequestDeleteChat(chat)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
