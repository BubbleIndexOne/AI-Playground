/**
 * @fileoverview Main navigation grouping configuration for the application shell.
 */

import {
  Bot,
  Cable,
  MessageSquare,
  Plug,
  Sliders,
  Store,
  User,
  Wrench,
} from 'lucide-react';
import { ComponentType } from 'react';

export interface NavEntry {
  readonly to: string;
  readonly label: string;
  readonly icon: ComponentType<{ size?: number; className?: string }>;
}

export interface NavGroup {
  readonly section: string;
  readonly items: readonly NavEntry[];
}

export const NAV_GROUPS: readonly NavGroup[] = [
  {
    section: 'Build',
    items: [
      { to: '/agents', label: 'Agents', icon: Bot },
      { to: '/tools', label: 'Tools', icon: Wrench },
      { to: '/connectors', label: 'Connectors', icon: Plug },
      { to: '/model-presets', label: 'Model Presets', icon: Sliders },
    ],
  },
  {
    section: 'Use',
    items: [
      { to: '/chat', label: 'Chat', icon: MessageSquare },
      { to: '/marketplace', label: 'Marketplace', icon: Store },
    ],
  },
  {
    section: 'Account',
    items: [
      { to: '/credentials', label: 'API Keys', icon: Cable },
      { to: '/profile', label: 'Profile', icon: User },
    ],
  },
] as const;
