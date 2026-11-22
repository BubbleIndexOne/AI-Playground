/**
 * @fileoverview Presenter hook managing agent form state, avatar carousel,
 * attached tools/connectors, and submission logic.
 */

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { ConnectorType } from '../../../domain/enums';
import { isModelProvider } from '../../../domain/providers';
import {
  BlobbieConfig,
  fromSeed,
  generateRandomBlobbie,
  toast,
} from '../../../shared/ui';
import {
  AgentRecord,
  AttachedAgentTool,
} from '../../../storage/interfaces/AgentRepository';
import { useModelCredentials } from '../../credentials/hooks/useModelCredentials';
import { useModelPresetsQuery } from '../../presets/hooks/useModelPresets';
import { useToolsListQuery } from '../../tools/hooks/useTools';
import { useAgentMutations } from './useAgents';

const DEFAULT_SYSTEM_PROMPT =
  'You are a helpful and knowledgeable AI assistant. Respond with clarity, precision, and thoroughness.';

interface UseAgentFormPresenterOptions {
  readonly open: boolean;
  readonly initialAgent?: AgentRecord | null;
  readonly onClose: () => void;
}

export function useAgentFormPresenter({
  open,
  initialAgent,
  onClose,
}: UseAgentFormPresenterOptions) {
  const { saveAgentMutation } = useAgentMutations();
  const { data: presets } = useModelPresetsQuery(undefined, open);
  const { data: credentials } = useModelCredentials(open);
  const { data: availableTools } = useToolsListQuery(
    { include_public: true },
    open
  );

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [modelPresetId, setModelPresetId] = useState('');
  const [attachedTools, setAttachedTools] = useState<AttachedAgentTool[]>([]);
  const [attachedConnectors, setAttachedConnectors] = useState<ConnectorType[]>(
    []
  );
  const [toolSearch, setToolSearch] = useState('');

  // 3-Avatar Carousel States
  const [currentAvatar, setCurrentAvatar] = useState<BlobbieConfig>(() =>
    generateRandomBlobbie()
  );
  const [nextAvatar, setNextAvatar] = useState<BlobbieConfig>(() =>
    generateRandomBlobbie()
  );
  const [prevAvatar, setPrevAvatar] = useState<BlobbieConfig | null>(null);
  const [historyStack, setHistoryStack] = useState<BlobbieConfig[]>([]);
  const [showAdvancedCustomizer, setShowAdvancedCustomizer] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialAgent) {
      setName(initialAgent.name);
      setDescription(initialAgent.description);
      setSystemPrompt(initialAgent.systemPrompt);
      setModelPresetId(initialAgent.modelPresetId);
      setAttachedTools([...initialAgent.attachedTools]);
      setAttachedConnectors([...initialAgent.attachedConnectors]);

      const initialAv =
        initialAgent.avatar ?? fromSeed(initialAgent.name || initialAgent.id);
      setCurrentAvatar(initialAv);
      setNextAvatar(generateRandomBlobbie());
      setPrevAvatar(null);
      setHistoryStack([]);
    } else {
      setName('');
      setDescription('');
      setSystemPrompt('');
      setModelPresetId(presets?.[0]?.id ?? '');
      setAttachedTools([]);
      setAttachedConnectors([]);

      const initialAv = generateRandomBlobbie();
      setCurrentAvatar(initialAv);
      setNextAvatar(generateRandomBlobbie());
      setPrevAvatar(null);
      setHistoryStack([]);
    }
    setShowAdvancedCustomizer(false);
    setToolSearch('');
  }, [open, initialAgent, presets]);

  const handleAdvanceNext = () => {
    setHistoryStack((prev) => [...prev, currentAvatar]);
    setPrevAvatar(currentAvatar);
    setCurrentAvatar(nextAvatar);
    setNextAvatar(generateRandomBlobbie());
  };

  const handleStepBack = () => {
    if (historyStack.length === 0) return;
    const previous = historyStack[historyStack.length - 1];
    const newStack = historyStack.slice(0, -1);
    setNextAvatar(currentAvatar);
    setCurrentAvatar(previous);
    setPrevAvatar(newStack.length > 0 ? newStack[newStack.length - 1] : null);
    setHistoryStack(newStack);
  };

  const updateCurrentAvatarParam = (
    key: keyof BlobbieConfig,
    value: number | string
  ) => {
    setCurrentAvatar((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const selectedPreset = useMemo(
    () => (presets ?? []).find((p) => p.id === modelPresetId) ?? null,
    [presets, modelPresetId]
  );

  const selectedProvider = selectedPreset?.provider ?? null;
  const hasSavedKeyForProvider = useMemo(() => {
    if (!selectedProvider || !isModelProvider(selectedProvider)) return false;
    return (credentials ?? []).some((c) => c.provider === selectedProvider);
  }, [credentials, selectedProvider]);

  const filteredTools = useMemo(() => {
    const list = availableTools ?? [];
    if (!toolSearch.trim()) return list;
    const q = toolSearch.toLowerCase();
    return list.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.description ?? '').toLowerCase().includes(q)
    );
  }, [availableTools, toolSearch]);

  const toggleTool = (toolId: string) => {
    setAttachedTools((prev) =>
      prev.some((t) => t.toolId === toolId)
        ? prev.filter((t) => t.toolId !== toolId)
        : [...prev, { toolId, pinnedVersion: null }]
    );
  };

  const updatePinnedVersion = (toolId: string, val: string) => {
    setAttachedTools((prev) =>
      prev.map((t) =>
        t.toolId === toolId
          ? { ...t, pinnedVersion: val.trim() ? Number(val) : null }
          : t
      )
    );
  };

  const toggleConnector = (type: ConnectorType) => {
    setAttachedConnectors((prev) =>
      prev.includes(type) ? prev.filter((c) => c !== type) : [...prev, type]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await saveAgentMutation.mutateAsync({
        id: initialAgent?.id,
        name: name.trim(),
        description: description.trim(),
        systemPrompt: systemPrompt.trim() || DEFAULT_SYSTEM_PROMPT,
        modelPresetId,
        attachedTools,
        attachedConnectors,
        avatar: currentAvatar,
      });
      toast.success(initialAgent ? 'Agent profile updated' : 'Agent created');
      onClose();
    } catch (err) {
      toast.error(
        'Could not save agent',
        err instanceof Error ? err.message : undefined
      );
    }
  };

  return {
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
    selectedPreset,
    selectedProvider,
    hasSavedKeyForProvider,
    filteredTools,
    toggleTool,
    updatePinnedVersion,
    toggleConnector,
    handleSubmit,
    isSaving: saveAgentMutation.isPending,
  };
}
