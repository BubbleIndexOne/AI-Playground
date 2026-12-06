/**
 * @fileoverview Connectors page displaying config-driven connector cards,
 * test results, configuration dialog, and deletion confirmation.
 */

import { CheckCircle2, Play, Plug, Settings, Trash2 } from 'lucide-react';
import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import {
  Badge,
  Button,
  Card,
  CodeBlock,
  ConfirmDialog,
  Dialog,
  EmptyState,
  PageHeader,
  Skeleton,
} from '../../../shared/ui';
import { ConnectorConfigForm } from '../components/ConnectorConfigForm';
import { useConnectorsPagePresenter } from '../hooks/useConnectorsPagePresenter';

export function ConnectorsPage() {
  const {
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
    isDeleting,
    deleteError,
    testError,
  } = useConnectorsPagePresenter();

  if (!isAuthenticated) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Connectors"
          description="Connect external databases and workspaces to your agents and tools."
        />
        <EmptyState
          icon={<Plug size={20} />}
          title="Sign in required"
          description="Log in to manage encrypted connector credentials for PostgreSQL, Slack, and custom integrations."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Connectors"
        description="Configure external system credentials stored securely in your encrypted vault. Write-only secrets are never returned after saving."
      />

      {connectorsQuery.error && <ErrorBanner error={connectorsQuery.error} />}
      {deleteError && <ErrorBanner error={deleteError} />}
      {testError && <ErrorBanner error={testError} />}

      {connectorsQuery.isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {connectorCards.map((card) => (
            <Card key={card.type} padding="md" className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl border border-subtle bg-raised flex items-center justify-center text-secondary shrink-0">
                    <card.Icon size={18} />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[15px] font-semibold text-primary">
                        {card.label}
                      </h2>
                      {card.isConfigured ? (
                        <Badge variant={card.isVerified ? 'success' : 'neutral'}>
                          <CheckCircle2 size={12} className="mr-1" />
                          {card.isVerified ? 'Verified' : 'Configured'}
                        </Badge>
                      ) : (
                        <Badge variant="neutral">Not configured</Badge>
                      )}
                    </div>
                    <p className="text-[12px] text-muted">{card.subtitle}</p>
                  </div>
                </div>
              </div>

              <p className="text-[13px] text-secondary">{card.description}</p>

              {card.isConfigured && card.previewSummary && (
                <div className="rounded-lg border border-subtle bg-app px-3 py-2 text-[12px] font-mono text-secondary break-all">
                  {card.previewSummary}
                </div>
              )}

              {card.isConfigured && (card.verifiedRelative || card.updatedRelative) && (
                <p className="text-[12px] text-muted">
                  {card.verifiedRelative
                    ? `Verified ${card.verifiedRelative}`
                    : `Updated ${card.updatedRelative}`}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-subtle">
                <div className="flex items-center gap-2">
                  {card.canConfigure && (
                    <Button
                      variant={card.isConfigured ? 'secondary' : 'primary'}
                      size="sm"
                      icon={<Settings size={14} />}
                      onClick={() => setConfiguringType(card.type)}
                    >
                      {card.isConfigured ? 'Edit credentials' : 'Configure'}
                    </Button>
                  )}

                  {card.isConfigured && (
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={<Play size={14} />}
                      loading={card.isTesting}
                      onClick={() => handleTestStored(card.type)}
                    >
                      Test stored
                    </Button>
                  )}
                </div>

                {card.isConfigured && (
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<Trash2 size={14} />}
                    onClick={() => setDeleteTarget(card.type)}
                  >
                    Disconnect
                  </Button>
                )}
              </div>

              {card.testResultText && (
                <CodeBlock
                  code={card.testResultText}
                  showLineNumbers={false}
                  maxHeight="max-h-36"
                />
              )}
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(activeConfig)}
        onClose={() => setConfiguringType(null)}
        title={dialogTitle}
        description="Credentials are encrypted on the server and never sent back to your browser."
        maxWidth="lg"
      >
        {activeConfig && (
          <ConnectorConfigForm
            config={activeConfig}
            isConfigured={isConfiguringExisting}
            onSaved={() => setConfiguringType(null)}
          />
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Disconnect ${deleteTargetLabel}?`}
        description={`This deletes your encrypted ${deleteTargetLabel} credentials from the server vault.`}
        confirmLabel="Disconnect"
        isDestructive
        isPending={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
