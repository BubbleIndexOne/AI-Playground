/**
 * @fileoverview Application sidebar content component providing navigation groups,
 * collapse/expand toggles, settings triggers, and user profile popovers.
 */

import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  Settings,
  User,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { DropdownMenu, Tooltip } from '../../shared/ui';
import { NAV_GROUPS } from '../constants/navigation.constants';

interface AppSidebarContentProps {
  readonly isRail: boolean;
  readonly onToggleCollapse: () => void;
  readonly onCloseMobile?: () => void;
  readonly onOpenSettings: () => void;
  readonly onLogout: () => void;
  readonly displayName: string;
  readonly initials: string;
  readonly email?: string;
}

export function AppSidebarContent({
  isRail,
  onToggleCollapse,
  onCloseMobile,
  onOpenSettings,
  onLogout,
  displayName,
  initials,
  email,
}: AppSidebarContentProps) {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-full select-none">
      {/* Top Fixed Brand Header */}
      <div className="shrink-0 p-3 pb-2">
        <div
          className={`flex items-center ${
            isRail ? 'justify-center' : 'justify-between px-2'
          } h-9`}
        >
          <div
            className={`flex items-center ${
              isRail ? 'justify-center' : 'gap-2.5 min-w-0'
            }`}
          >
            <div className="h-7 w-7 rounded-md bg-accent flex items-center justify-center text-accent-fg font-semibold text-[13px] shrink-0">
              A
            </div>
            {!isRail && (
              <span className="text-[14px] font-semibold tracking-tight text-primary truncate">
                AI Playground
              </span>
            )}
          </div>
          {!isRail && (
            <button
              type="button"
              aria-label="Collapse sidebar"
              onClick={onToggleCollapse}
              className="hidden md:inline-flex items-center justify-center text-muted hover:text-primary p-1 rounded-md hover:bg-hover transition-colors cursor-pointer"
            >
              <ChevronLeft size={15} />
            </button>
          )}
        </div>

        {isRail && (
          <div className="hidden md:flex justify-center mt-2">
            <button
              type="button"
              aria-label="Expand sidebar"
              onClick={onToggleCollapse}
              className="w-10 h-8 flex items-center justify-center text-muted hover:text-primary rounded-lg hover:bg-hover transition-colors cursor-pointer"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>

      {/* Scrollable Navigation Sections */}
      <nav
        aria-label="Main navigation"
        className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-2 space-y-4"
      >
        {NAV_GROUPS.map((group) => (
          <div
            key={group.section}
            className={`space-y-1 ${isRail ? 'flex flex-col items-center' : ''}`}
          >
            {!isRail && (
              <div className="px-2.5 pb-1 text-[11px] font-medium text-muted">
                {group.section}
              </div>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const linkEl = (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    `relative flex items-center ${
                      isRail
                        ? 'w-10 h-9 justify-center mx-auto'
                        : 'w-full gap-2.5 px-2.5 h-8'
                    } rounded-lg text-[13px] font-medium transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      isActive
                        ? 'bg-accent-tint text-primary'
                        : 'text-secondary hover:text-primary hover:bg-hover'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-accent"
                        />
                      )}
                      <Icon
                        size={18}
                        className={
                          isActive ? 'text-accent shrink-0' : 'shrink-0'
                        }
                      />
                      {!isRail && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </>
                  )}
                </NavLink>
              );

              return isRail ? (
                <Tooltip
                  key={item.to}
                  content={item.label}
                  side="right"
                  className="w-full"
                >
                  {linkEl}
                </Tooltip>
              ) : (
                linkEl
              );
            })}
          </div>
        ))}
      </nav>

      {/* Pinned Bottom Controls & User Block */}
      <div className="shrink-0 p-3 border-t border-subtle space-y-2">
        <div
          className={`space-y-0.5 ${isRail ? 'flex flex-col items-center' : ''}`}
        >
          <button
            type="button"
            onClick={onOpenSettings}
            className={`flex items-center ${
              isRail
                ? 'w-10 h-9 justify-center mx-auto'
                : 'w-full gap-2.5 px-2.5 h-8'
            } rounded-lg text-[13px] text-secondary hover:text-primary hover:bg-hover transition-colors cursor-pointer`}
            title="Settings"
          >
            <Settings size={16} className="shrink-0" />
            {!isRail && <span className="truncate">Settings</span>}
          </button>

          <button
            type="button"
            onClick={onLogout}
            className={`flex items-center ${
              isRail
                ? 'w-10 h-9 justify-center mx-auto'
                : 'w-full gap-2.5 px-2.5 h-8'
            } rounded-lg text-[13px] text-secondary hover:text-danger hover:bg-danger-tint transition-colors cursor-pointer`}
            title="Log out"
          >
            <LogOut size={16} className="shrink-0" />
            {!isRail && <span className="truncate">Log out</span>}
          </button>
        </div>

        {/* User Profile Dropdown */}
        <div className="pt-2 border-t border-subtle">
          <DropdownMenu
            align="left"
            side="top"
            className={isRail ? 'w-full flex justify-center' : 'w-full block'}
            items={[
              {
                label: 'Profile settings',
                icon: <User size={14} />,
                onClick: () => navigate('/profile'),
              },
              {
                label: 'Log out',
                icon: <LogOut size={14} />,
                danger: true,
                onClick: onLogout,
              },
            ]}
            trigger={
              <button
                type="button"
                title={`${displayName} — Profile & Log out`}
                className={`flex items-center ${
                  isRail
                    ? 'w-10 h-10 justify-center mx-auto'
                    : 'w-full gap-2.5 px-2 py-1.5'
                } rounded-lg hover:bg-hover transition-colors text-left cursor-pointer`}
              >
                <div className="h-7 w-7 rounded-full bg-raised border border-subtle flex items-center justify-center text-[12px] font-semibold text-primary shrink-0">
                  {initials}
                </div>
                {!isRail && (
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium text-primary truncate leading-4">
                      {displayName}
                    </p>
                    <p className="text-[11px] text-muted truncate leading-4 mt-0.5">
                      {email ?? 'Signed in'}
                    </p>
                  </div>
                )}
              </button>
            }
          />
        </div>
      </div>
    </div>
  );
}
