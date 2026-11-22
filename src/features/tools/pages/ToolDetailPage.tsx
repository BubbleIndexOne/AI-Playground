/**
 * @fileoverview Tool detail page providing tabs for overview, code authoring,
 * JSON schema definition, version history, sandbox testing, and marketplace publishing.
 */

import { Edit3 } from 'lucide-react';
import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import { Button, PageHeader, Skeleton, Tabs } from '../../../shared/ui';
import { SandboxTestPanel } from '../components/SandboxTestPanel';
import { ToolLifecycleStepper } from '../components/ToolLifecycleStepper';
import { ToolMetadataModal } from '../components/ToolMetadataModal';
import { ToolOverviewTab } from '../components/ToolOverviewTab';
import { ToolPublishingPanel } from '../components/ToolPublishingPanel';
import { ToolVersionEditor } from '../components/ToolVersionEditor';
import { ToolVersionsAndDiffPanel } from '../components/ToolVersionsAndDiffPanel';
import {
  ToolTab,
  useToolDetailPagePresenter,
} from '../hooks/useToolDetailPagePresenter';

export function ToolDetailPage() {
  const {
    tool,
    isLoading,
    error,
    activeTab,
    setActiveTab,
    editMetaOpen,
    setEditMetaOpen,
    allVersions,
    currentVersion,
    code,
    setCode,
    schemaText,
    setSchemaText,
    parsedSchema,
    capabilities,
    toggleCapability,
    attachedTestResults,
    setAttachedTestResults,
    validationError,
    resolvedRejectionReason,
    handleSaveVersion,
    createVersionMutation,
  } = useToolDetailPagePresenter();

  if (isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (error || !tool) {
    return <ErrorBanner error={error ?? new Error('Tool not found')} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[
          { label: 'Tools', to: '/tools' },
          { label: tool.name },
          ...(currentVersion
            ? [{ label: `Version ${currentVersion.version}` }]
            : []),
        ]}
        title={tool.name}
        description={tool.description || 'No description provided.'}
        actions={
          <Button
            variant="secondary"
            size="md"
            icon={<Edit3 size={15} />}
            onClick={() => setEditMetaOpen(true)}
          >
            Edit details
          </Button>
        }
      />

      <ToolLifecycleStepper
        status={tool.status}
        rejectionReason={resolvedRejectionReason}
      />

      <Tabs<ToolTab>
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'code', label: 'Code' },
          { id: 'schema', label: 'Schema' },
          { id: 'versions', label: 'Versions', count: allVersions.length },
          { id: 'test', label: 'Test' },
          { id: 'publishing', label: 'Publishing' },
        ]}
      />

      {activeTab === 'overview' && (
        <ToolOverviewTab tool={tool} currentVersion={currentVersion} />
      )}

      {(activeTab === 'code' || activeTab === 'schema') && (
        <ToolVersionEditor
          mode={activeTab}
          toolType={tool.type}
          code={code}
          onChangeCode={setCode}
          schemaText={schemaText}
          onChangeSchemaText={setSchemaText}
          capabilities={capabilities}
          onToggleCapability={toggleCapability}
          attachedTestResults={attachedTestResults}
          validationError={validationError}
          mutationError={createVersionMutation.error}
          isPending={createVersionMutation.isPending}
          onSaveVersion={() => handleSaveVersion()}
        />
      )}

      {activeTab === 'versions' && (
        <ToolVersionsAndDiffPanel toolId={tool.id} versions={allVersions} />
      )}

      {activeTab === 'test' && (
        <SandboxTestPanel
          toolType={tool.type}
          code={code}
          onChangeCode={setCode}
          schemaJson={parsedSchema}
          declaredCapabilities={capabilities}
          attachedResults={attachedTestResults}
          onAttachResults={setAttachedTestResults}
          onSaveVersionWithTest={(res) => handleSaveVersion(res)}
          isSavingVersion={createVersionMutation.isPending}
        />
      )}

      {activeTab === 'publishing' && (
        <ToolPublishingPanel tool={tool} currentVersion={currentVersion} />
      )}

      <ToolMetadataModal
        open={editMetaOpen}
        initialTool={tool}
        onClose={() => setEditMetaOpen(false)}
      />
    </div>
  );
}
