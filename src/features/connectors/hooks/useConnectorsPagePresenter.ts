/**
 * @fileoverview Presenter hook orchestrating the ConnectorsPage view state, registry cards,
 * stored connection tests, configuration dialog, and deletion confirmation.
 */

import { Database, LucideIcon, MessageSquare, Plug } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ConnectorMetadata, ConnectorTestResponse } from '../../../api/types/connectors.types';
import {
  ConnectorConfig,
  ConnectorIconName,
  getConnectorDefinition,
  getConnectorDefinitions,
  getConnectorLabel,
} from '../../../domain/connectors';
import { toast } from '../../../shared/ui';
import { formatRelativeTime } from '../../../shared/utils/formatters';
import { useAuthSession } from '../../auth/hooks/useAuth';
import { useConnectorMutations, useConnectorsQuery } from './useConnectors';

const ICON_BY_NAME: Readonly<Record<ConnectorIconName, LucideIcon>> = {
  database: Database,
  'message-square': MessageSquare,
  plug: Plug,
};

export interface ConnectorCardViewModel {
  readonly type: string;
  readonly label: string;
  readonly subtitle: string;
  readonly description: string;
  readonly iconName: ConnectorIconName;
  readonly Icon: LucideIcon;
  readonly isConfigured: boolean;
  readonly isVerified: boolean;
  readonly canConfigure: boolean;
  readonly previewSummary: string | null;
  readonly verifiedRelative: string | null;
  readonly updatedRelative: string | null;
  readonly isTesting: boolean;
  readonly testResultText: string | null;
}

function formatConnectorPreview(
  preview: ConnectorMetadata['preview']
): string | null {
  if (!preview) return null;
  if (typeof preview === 'string') return preview;
  const entries = Object.entries(preview)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${k}: ${String(v)}`);
  return entries.length > 0 ? entries.join(' · ') : null;
}

export function useConnectorsPagePresenter() {
  const { isAuthenticated } = useAuthSession();
  const connectorsQuery = useConnectorsQuery();
  const { testMutation, deleteMutation } = useConnectorMutations();

  const [configuringType, setConfiguringType] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [testingType, setTestingType] = useState<string | null>(null);
  const [storedTestResults, setStoredTestResults] = useState<
    Record<string, ConnectorTestResponse>
  >({});

  const connectorByType = useMemo(() => {
    const map = new Map<string, ConnectorMetadata>();
    for (const item of connectorsQuery.data ?? []) {
      map.set(item.type, item);
    }
    return map;
  }, [connectorsQuery.data]);

  const connectorCards: readonly ConnectorCardViewModel[] = useMemo(() => {
    const registryConfigs = getConnectorDefinitions();
    const seenTypes = new Set(registryConfigs.map((c) => c.type));
    const extraServerTypes = Array.from(connectorByType.keys()).filter(
      (type) => !seenTypes.has(type)
    );

    const buildCard = (
      type: string,
      config: ConnectorConfig | undefined
    ): ConnectorCardViewModel => {
      const meta = connectorByType.get(type);
      const testRes = storedTestResults[type];
      const iconName = config?.iconName ?? 'plug';

      return {
        type,
        label: config?.label ?? getConnectorLabel(type),
        subtitle: config?.subtitle ?? 'Custom Connector',
        description:
          config?.description ??
          'Server-configured connector integration managed in your encrypted vault.',
        iconName,
        Icon: ICON_BY_NAME[iconName],
        isConfigured: Boolean(meta),
        isVerified: Boolean(meta?.is_verified),
        canConfigure: Boolean(config),
        previewSummary: meta ? formatConnectorPreview(meta.preview) : null,
        verifiedRelative: meta?.verified_at
          ? formatRelativeTime(meta.verified_at)
          : null,
        updatedRelative: meta?.updated_at
          ? formatRelativeTime(meta.updated_at)
          : null,
        isTesting: testingType === type && testMutation.isPending,
        testResultText: testRes ? JSON.stringify(testRes, null, 2) : null,
      };
    };

    return [
      ...registryConfigs.map((c) => buildCard(c.type, c)),
      ...extraServerTypes.map((t) => buildCard(t, undefined)),
    ];
  }, [connectorByType, storedTestResults, testingType, testMutation.isPending]);

  const handleTestStored = async (type: string) => {
    setTestingType(type);
    try {
      const res = await testMutation.mutateAsync({ type });
      setStoredTestResults((prev) => ({ ...prev, [type]: res }));
      if (res.ok || res.success || res.status === 'ok' || res.status === 'connected') {
        toast.success(`${getConnectorLabel(type)} connection healthy`);
      } else {
        toast.info(`${getConnectorLabel(type)} test completed`);
      }
    } catch {
      // handled by testMutation.error
    } finally {
      setTestingType(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const label = getConnectorLabel(deleteTarget);
    await deleteMutation.mutateAsync(deleteTarget);
    setStoredTestResults((prev) => {
      const next = { ...prev };
      delete next[deleteTarget];
      return next;
    });
    toast.success(`${label} disconnected`);
    setDeleteTarget(null);
  };

  const activeConfig: ConnectorConfig | null = configuringType
    ? (getConnectorDefinition(configuringType) ?? null)
    : null;

  const isConfiguringExisting = configuringType
    ? connectorByType.has(configuringType)
    : false;

  const dialogTitle = activeConfig
    ? `${isConfiguringExisting ? 'Edit' : 'Configure'} ${activeConfig.label}`
    : '';

  const deleteTargetLabel = deleteTarget ? getConnectorLabel(deleteTarget) : '';

  return {
    isAuthenticated,
    connectorsQuery,
    connectorCards,
    configuringType,
    setConfiguringType,
    activeConfig,
    isConfiguringExisting,
    dialogTitle,
    deleteTarget,
    deleteTargetLabel,
    setDeleteTarget,
    handleTestStored,
    handleConfirmDelete,
    isDeleting: deleteMutation.isPending,
    deleteError: deleteMutation.error,
    testError: testMutation.error,
  };
}
