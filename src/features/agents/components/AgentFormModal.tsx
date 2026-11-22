/**
 * @fileoverview Drawer modal for creating and editing digital teammate profiles.
 */

import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { getProviderDisplayName } from '../../../domain/providers';
import {
  Badge,
  Button,
  Drawer,
  FormField,
  Input,
  Select,
  Textarea,
} from '../../../shared/ui';
import { AgentRecord } from '../../../storage/interfaces/AgentRepository';
import { useAgentFormPresenter } from '../hooks/useAgentFormPresenter';
import { AgentAvatarCarousel } from './AgentAvatarCarousel';
import { AgentToolsAndConnectorsSection } from './AgentToolsAndConnectorsSection';

interface AgentFormModalProps {
  readonly open: boolean;
  readonly initialAgent?: AgentRecord | null;
  readonly onClose: () => void;
}

export function AgentFormModal({
  open,
  initialAgent,
  onClose,
}: AgentFormModalProps) {
  const {
    name,
    setName,
    description,
    setDescription,
    systemPrompt,
    setSystemPrompt,
    modelPresetId,
    setModelPresetId,
    attachedTools,
    attachedConnectors,
    toolSearch,
    setToolSearch,
    currentAvatar,
    nextAvatar,
    prevAvatar,
    showAdvancedCustomizer,
    setShowAdvancedCustomizer,
    handleAdvanceNext,
    handleStepBack,
    updateCurrentAvatarParam,
    presets,
    selectedProvider,
    hasSavedKeyForProvider,
    filteredTools,
    toggleTool,
    updatePinnedVersion,
    toggleConnector,
    handleSubmit,
    isSaving,
  } = useAgentFormPresenter({ open, initialAgent, onClose });

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={initialAgent ? 'Edit Agent Profile' : 'Create Digital Teammate'}
      description="Build a living AI colleague with a unique persona, avatar, instructions, and tools."
      width="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            form="agent-drawer-form"
            loading={isSaving}
          >
            {initialAgent ? 'Save profile' : 'Create teammate'}
          </Button>
        </>
      }
    >
      <form
        id="agent-drawer-form"
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        <AgentAvatarCarousel
          currentAvatar={currentAvatar}
          nextAvatar={nextAvatar}
          prevAvatar={prevAvatar}
          showAdvancedCustomizer={showAdvancedCustomizer}
          onToggleAdvancedCustomizer={() => setShowAdvancedCustomizer((v) => !v)}
          onAdvanceNext={handleAdvanceNext}
          onStepBack={handleStepBack}
          onUpdateParam={updateCurrentAvatarParam}
        />

        {/* Profile & Persona */}
        <section className="space-y-4 pt-4 border-t border-subtle">
          <h3 className="text-[14px] font-semibold text-primary">
            Profile & Persona
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Full Name & Codename"
              required
              hint="Give your teammate a distinct identity."
            >
              <Input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dr. Elena Vance or Marcus Chen (Security Lead)"
              />
            </FormField>

            <FormField
              label="Role & Mission"
              hint="Summarize this teammate's primary operational focus."
            >
              <Input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Lead Code Auditor specializing in TypeScript concurrency & edge cases"
              />
            </FormField>
          </div>

          <FormField
            label="Working Instructions & Operating Principles"
            hint="Guide how this agent reasons, formats responses, and handles edge cases."
            rightLabel={
              <span className="font-mono tabular-nums text-muted text-[11px]">
                {systemPrompt.length} chars
              </span>
            }
          >
            <Textarea
              mono
              autoGrow
              rows={4}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="e.g. You are Marcus, a seasoned principal software engineer. You communicate with clarity, question unverified assumptions, and always provide working, verified code with edge-case considerations..."
            />
          </FormField>
        </section>

        {/* Cognitive Model Engine */}
        <section className="space-y-3 pt-4 border-t border-subtle">
          <h3 className="text-[14px] font-semibold text-primary">
            Cognitive Model Engine
          </h3>
          <FormField
            label="Model Preset"
            hint="Defines the provider, model architecture, and execution parameters."
          >
            <Select
              value={modelPresetId}
              onChange={(e) => setModelPresetId(e.target.value)}
            >
              <option value="">Default (Automatic: based on active keys)</option>
              {(presets ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.provider} · {p.model_id})
                </option>
              ))}
            </Select>
          </FormField>

          {selectedProvider ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-subtle bg-app px-3 py-2 text-[12px]">
              <div className="flex items-center gap-2">
                {hasSavedKeyForProvider ? (
                  <>
                    <CheckCircle2 size={14} className="text-success shrink-0" />
                    <span className="text-primary font-medium">
                      {getProviderDisplayName(selectedProvider)}: key verified
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle size={14} className="text-warning shrink-0" />
                    <span className="text-primary font-medium">
                      {getProviderDisplayName(selectedProvider)}: no key saved
                    </span>
                    <Badge variant="warning">No key saved</Badge>
                  </>
                )}
              </div>
              <Link
                to="/credentials"
                onClick={onClose}
                className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
              >
                <KeyRound size={12} />
                Manage API Keys
              </Link>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-subtle bg-app px-3 py-2 text-[12px] text-secondary">
              <span>Select a model preset to resolve provider credentials.</span>
              <Link
                to="/credentials"
                onClick={onClose}
                className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
              >
                <KeyRound size={12} />
                API Keys
              </Link>
            </div>
          )}
        </section>

        {/* Assigned Equipment & Connectors */}
        <AgentToolsAndConnectorsSection
          attachedTools={attachedTools}
          toolSearch={toolSearch}
          onToolSearchChange={setToolSearch}
          filteredTools={filteredTools}
          onToggleTool={toggleTool}
          onUpdatePinnedVersion={updatePinnedVersion}
          attachedConnectors={attachedConnectors}
          onToggleConnector={toggleConnector}
        />
      </form>
    </Drawer>
  );
}
