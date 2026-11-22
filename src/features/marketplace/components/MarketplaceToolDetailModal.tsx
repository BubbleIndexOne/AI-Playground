/**
 * @fileoverview Modal/Drawer displaying comprehensive details of a community
 * marketplace tool, supporting version inspection, installation/pinning,
 * client forking, moderation reporting, and agent attachment.
 * Pure declarative presentation consuming useMarketplaceToolDetailPresenter.
 */

import {
  AlertTriangle,
  ArrowUpCircle,
  CheckCircle,
  Copy,
  Plug,
  Plus,
  ShieldAlert,
  Trash2,
  User,
} from 'lucide-react';
import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import {
  Badge,
  Button,
  CodeBlock,
  Drawer,
  FormField,
  Select,
  Skeleton,
  Tooltip,
} from '../../../shared/ui';
import { formatDateTime } from '../../../shared/utils/formatters';
import { useMarketplaceToolDetailPresenter } from '../hooks/useMarketplaceToolDetailPresenter';
import { MarketplaceReviewsSection } from './MarketplaceReviewsSection';
import { RatingBadge } from './StarRating';
import { ToolReportDialog } from './ToolReportDialog';

interface MarketplaceToolDetailModalProps {
  readonly toolIdOrSlug: string | null;
  readonly onClose: () => void;
}

export function MarketplaceToolDetailModal({
  toolIdOrSlug,
  onClose,
}: MarketplaceToolDetailModalProps) {
  const {
    tool,
    currentVersion,
    allVersions,
    isLoading,
    error,
    agents,
    isUpdateAvailable,
    canFork,
    selectedAgentId,
    setSelectedAgentId,
    pinnedVersionToAttach,
    setPinnedVersionToAttach,
    reportDialogOpen,
    setReportDialogOpen,
    selectedInstallVersionId,
    setSelectedInstallVersionId,
    handleInstall,
    handleUninstall,
    handleFork,
    handleAttachToAgent,
    isInstallPending,
    isUninstallPending,
    isForkPending,
    isAttachPending,
  } = useMarketplaceToolDetailPresenter(toolIdOrSlug, onClose);

  if (!toolIdOrSlug) return null;

  return (
    <>
      <Drawer
        open={Boolean(toolIdOrSlug)}
        title={tool?.name ?? 'Tool details'}
        description={tool?.description ?? 'Community marketplace tool.'}
        onClose={onClose}
        width="lg"
      >
        <div className="space-y-6 pb-6">
          {Boolean(error) && <ErrorBanner error={error} title="Failed to load tool details" />}

          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-1/3" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          ) : !tool ? null : (
            <>
              {/* Header Meta & Ratings */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-app border border-subtle">
                <div className="flex items-center gap-2">
                  <Badge variant={tool.type === 'client' ? 'neutral' : 'info'} mono>
                    {tool.type.toUpperCase()}
                  </Badge>
                  {tool.is_mcp_hosted && <Badge variant="success">MCP</Badge>}
                  <RatingBadge
                    ratingAvg={tool.rating_avg ?? 0}
                    ratingCount={tool.rating_count ?? 0}
                    size="md"
                  />
                </div>

                <div className="flex items-center gap-1.5 text-[12px] text-muted">
                  <User size={13} />
                  <span>{tool.author.display_name}</span>
                  {tool.author.handle && (
                    <span className="font-mono">(@{tool.author.handle})</span>
                  )}
                </div>
              </div>

              {/* Install and Fork Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-card border border-subtle">
                <div>
                  <h4 className="text-[14px] font-semibold text-primary">Tool Status</h4>
                  <p className="text-[12px] text-secondary">
                    {tool.is_installed
                      ? `Pinned in your pool (v${tool.pinned_version_number ?? 1})`
                      : 'Available to add to your workspace tool pool.'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {canFork && (
                    <Tooltip content="Create an isolated, editable clone of this code in your workspace.">
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={<Copy size={13} />}
                        loading={isForkPending}
                        onClick={handleFork}
                      >
                        Copy to Workspace
                      </Button>
                    </Tooltip>
                  )}

                  {tool.is_installed ? (
                    <div className="flex items-center gap-2">
                      {isUpdateAvailable && (
                        <Button
                          variant="primary"
                          size="sm"
                          icon={<ArrowUpCircle size={13} />}
                          loading={isInstallPending}
                          onClick={() => handleInstall()}
                        >
                          Update (v{currentVersion?.version_number})
                        </Button>
                      )}
                      <Button
                        variant="danger"
                        size="sm"
                        icon={<Trash2 size={13} />}
                        loading={isUninstallPending}
                        onClick={handleUninstall}
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      icon={<Plus size={13} />}
                      loading={isInstallPending}
                      onClick={() => handleInstall(selectedInstallVersionId || undefined)}
                    >
                      Add to My Tools
                    </Button>
                  )}
                </div>
              </div>

              {/* Version History Selector */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-[14px] font-semibold text-primary">Versions</h4>
                  {allVersions.length > 1 && (
                    <Select
                      value={selectedInstallVersionId || currentVersion?.id || ''}
                      onChange={(e) => setSelectedInstallVersionId(e.target.value)}
                      className="w-40 text-[12px]"
                    >
                      {allVersions.map((v) => (
                        <option key={v.id} value={v.id}>
                          v{v.version_number} {v.version_number === currentVersion?.version_number ? '(Latest)' : ''}
                        </option>
                      ))}
                    </Select>
                  )}
                </div>

                {currentVersion && (
                  <div className="space-y-3 p-4 rounded-xl border border-subtle bg-app/50 text-[13px]">
                    <div className="flex items-center justify-between text-[11px] text-muted">
                      <span>Version {currentVersion.version_number}</span>
                      <span>{formatDateTime(currentVersion.created_at)}</span>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-secondary">
                        JSON Parameter Schema
                      </label>
                      <CodeBlock
                        code={JSON.stringify(currentVersion.schema_json, null, 2)}
                        maxHeight="200px"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Attach to Workspace Agent */}
              {tool.is_installed && agents && agents.length > 0 && (
                <form
                  onSubmit={handleAttachToAgent}
                  className="space-y-3 p-4 rounded-xl border border-subtle bg-card"
                >
                  <h4 className="text-[14px] font-semibold text-primary">
                    Attach to an Agent
                  </h4>
                  <div className="flex items-center gap-2">
                    <Select
                      value={selectedAgentId}
                      onChange={(e) => setSelectedAgentId(e.target.value)}
                      className="flex-1 text-[13px]"
                    >
                      <option value="">Select an agent…</option>
                      {agents.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </Select>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={!selectedAgentId || isAttachPending}
                      loading={isAttachPending}
                    >
                      Attach
                    </Button>
                  </div>
                </form>
              )}

              {/* Community Reviews & Ratings Section */}
              <MarketplaceReviewsSection
                targetType="tool"
                targetId={tool.id}
                targetName={tool.name}
                isInstalled={Boolean(tool.is_installed)}
              />

              {/* Moderation Report Trigger */}
              <div className="pt-4 border-t border-subtle flex justify-end">
                <button
                  type="button"
                  onClick={() => setReportDialogOpen(true)}
                  className="inline-flex items-center gap-1.5 text-[12px] text-muted hover:text-danger transition-colors cursor-pointer"
                >
                  <ShieldAlert size={13} />
                  <span>Report abuse or broken tool</span>
                </button>
              </div>
            </>
          )}
        </div>
      </Drawer>

      <ToolReportDialog
        open={reportDialogOpen}
        toolId={tool?.id ?? null}
        toolName={tool?.name ?? 'Tool'}
        onClose={() => setReportDialogOpen(false)}
      />
    </>
  );
}
