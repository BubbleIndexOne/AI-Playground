/**
 * @fileoverview Application shell providing responsive layout, desktop collapsible sidebar,
 * mobile drawer, settings dialog, and legacy credential migration.
 */

import { Menu, Settings, X } from 'lucide-react';
import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuthMutations } from '../features/auth/hooks/useAuth';
import { LegacyCredentialMigrationDialog } from '../features/credentials/migration/LegacyCredentialMigrationDialog';
import { useProfileQuery } from '../features/profile/hooks/useProfile';
import { IconButton, toast } from '../shared/ui';
import { AppSidebarContent } from './components/AppSidebarContent';
import { SettingsModal } from './SettingsModal';

export function AppShell() {
  const navigate = useNavigate();
  const { data: profile } = useProfileQuery();
  const { logoutMutation } = useAuthMutations();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const displayName =
    profile?.display_name ||
    [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') ||
    'Account';
  const initials = (
    profile?.display_name?.[0] ||
    profile?.first_name?.[0] ||
    profile?.email?.[0] ||
    'U'
  ).toUpperCase();

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    toast.info('Signed out');
    navigate('/auth/login', { replace: true });
  };

  return (
    <div className="h-screen overflow-hidden flex bg-app text-primary">
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden md:flex md:flex-col h-screen shrink-0 border-r border-subtle bg-card transition-all duration-150 ease-out ${
          collapsed ? 'w-16' : 'w-60'
        }`}
      >
        <AppSidebarContent
          isRail={collapsed}
          onToggleCollapse={() => setCollapsed((v) => !v)}
          onOpenSettings={() => setSettingsOpen(true)}
          onLogout={handleLogout}
          displayName={displayName}
          initials={initials}
          email={profile?.email}
        />
      </aside>

      {/* Mobile Drawer Sidebar (<768px) */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex bg-black/60"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <aside className="w-60 h-full bg-card border-r border-subtle flex flex-col">
            <div className="flex items-center justify-end px-3 pt-2">
              <IconButton
                aria-label="Close navigation menu"
                icon={<X size={16} />}
                size="sm"
                onClick={() => setMobileOpen(false)}
              />
            </div>
            <div className="flex-1 min-h-0">
              <AppSidebarContent
                isRail={false}
                onToggleCollapse={() => {}}
                onCloseMobile={() => setMobileOpen(false)}
                onOpenSettings={() => setSettingsOpen(true)}
                onLogout={handleLogout}
                displayName={displayName}
                initials={initials}
                email={profile?.email}
              />
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area (scrolls independently) */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Mobile Top Bar */}
        <header className="md:hidden shrink-0 flex items-center justify-between px-4 h-12 border-b border-subtle bg-card">
          <div className="flex items-center gap-2.5">
            <IconButton
              aria-label="Open navigation menu"
              icon={<Menu size={18} />}
              size="sm"
              onClick={() => setMobileOpen(true)}
            />
            <span className="text-[14px] font-semibold text-primary">
              AI Playground
            </span>
          </div>
          <IconButton
            aria-label="Open settings"
            icon={<Settings size={16} />}
            size="sm"
            onClick={() => setSettingsOpen(true)}
          />
        </header>

        <main className="flex-1 p-5 md:p-8 overflow-y-auto">
          <div className="max-w-[1200px] mx-auto w-full">
            <Outlet />
          </div>
        </main>
      </div>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      <LegacyCredentialMigrationDialog />
    </div>
  );
}
