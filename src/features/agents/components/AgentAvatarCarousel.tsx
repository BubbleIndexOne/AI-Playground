/**
 * @fileoverview Interactive 3-avatar carousel and fine-tuning controls for Blobbie persona generation.
 */

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import {
  BlobbieAvatar,
  BLOBBIE_PALETTE,
  BlobbieConfig,
} from '../../../shared/ui';

interface AgentAvatarCarouselProps {
  readonly currentAvatar: BlobbieConfig;
  readonly nextAvatar: BlobbieConfig;
  readonly prevAvatar: BlobbieConfig | null;
  readonly showAdvancedCustomizer: boolean;
  readonly onToggleAdvancedCustomizer: () => void;
  readonly onAdvanceNext: () => void;
  readonly onStepBack: () => void;
  readonly onUpdateParam: (
    key: keyof BlobbieConfig,
    value: number | string
  ) => void;
}

export function AgentAvatarCarousel({
  currentAvatar,
  nextAvatar,
  prevAvatar,
  showAdvancedCustomizer,
  onToggleAdvancedCustomizer,
  onAdvanceNext,
  onStepBack,
  onUpdateParam,
}: AgentAvatarCarouselProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[14px] font-semibold text-primary">
          Living Avatar Persona
        </h3>
        <span className="text-[12px] text-secondary">
          Follows cursor & reacts to touch
        </span>
      </div>

      <div className="rounded-2xl border border-subtle bg-app/40 p-4 flex flex-col items-center gap-3">
        <div className="flex items-center justify-center gap-4 sm:gap-8 w-full py-2">
          {/* Left slot: Skipped / Previous */}
          <div className="flex flex-col items-center gap-1.5 w-24">
            {prevAvatar ? (
              <button
                type="button"
                onClick={onStepBack}
                className="group relative flex flex-col items-center justify-center p-2 rounded-xl border border-dashed border-subtle bg-card/60 hover:bg-raised hover:border-accent transition-all cursor-pointer"
                title="Restore previous avatar"
              >
                <BlobbieAvatar config={prevAvatar} size={56} interactive={false} />
                <span className="flex items-center gap-0.5 text-[11px] font-medium text-secondary group-hover:text-primary mt-1">
                  <ChevronLeft size={12} /> Back
                </span>
              </button>
            ) : (
              <div className="flex flex-col items-center justify-center w-20 h-24 rounded-xl border border-dashed border-subtle/50 text-muted/60 text-center p-2 select-none">
                <span className="text-[10px] leading-tight">
                  Previous will appear here
                </span>
              </div>
            )}
          </div>

          {/* Center slot: Active Chosen Living Avatar */}
          <div className="flex flex-col items-center">
            <div className="relative p-2.5 rounded-full bg-gradient-to-b from-card to-raised border-2 border-accent/40 shadow-raised flex items-center justify-center">
              <BlobbieAvatar
                config={currentAvatar}
                size={130}
                interactive={true}
                title="Active chosen avatar · Click to bounce"
              />
            </div>
            <span className="mt-2 text-[12px] font-semibold text-primary">
              Active Persona
            </span>
            <span className="text-[11px] text-secondary">
              Looking at you · Click to bounce
            </span>
          </div>

          {/* Right slot: Next in line candidate */}
          <div className="flex flex-col items-center gap-1.5 w-24">
            <button
              type="button"
              onClick={onAdvanceNext}
              className="group relative flex flex-col items-center justify-center p-2 rounded-xl border border-dashed border-subtle bg-card/60 hover:bg-raised hover:border-accent transition-all cursor-pointer"
              title="Advance to next randomized avatar"
            >
              <BlobbieAvatar config={nextAvatar} size={56} interactive={false} />
              <span className="flex items-center gap-0.5 text-[11px] font-medium text-secondary group-hover:text-primary mt-1">
                Next <ChevronRight size={12} />
              </span>
            </button>
          </div>
        </div>

        {/* Advanced Fine-Tuning Toggle */}
        <button
          type="button"
          onClick={onToggleAdvancedCustomizer}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-secondary hover:text-primary transition-colors cursor-pointer mt-1"
        >
          <SlidersHorizontal size={13} />
          <span>
            {showAdvancedCustomizer
              ? 'Hide fine-tuning controls'
              : 'Fine-tune avatar features'}
          </span>
          <ChevronDown
            size={12}
            className={`transition-transform duration-200 ${
              showAdvancedCustomizer ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Collapsible Fine-Tuning Controls */}
        {showAdvancedCustomizer && (
          <div className="w-full pt-4 border-t border-subtle space-y-4">
            {/* Palette Swatches */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-secondary">
                Color Palette
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {BLOBBIE_PALETTE.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => onUpdateParam('color', color)}
                    className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer ${
                      currentAvatar.color === color
                        ? 'border-primary ring-2 ring-accent'
                        : 'border-subtle'
                    }`}
                    style={{ backgroundColor: color }}
                    aria-label={`Color ${color}`}
                  />
                ))}
                <input
                  type="color"
                  value={currentAvatar.color}
                  onChange={(e) => onUpdateParam('color', e.target.value)}
                  className="w-7 h-7 p-0 rounded-full border border-subtle cursor-pointer bg-transparent"
                  title="Custom color"
                />
              </div>
            </div>

            {/* Sliders Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[11px]">
              <label className="flex flex-col gap-1 text-secondary">
                <span>Silhouette</span>
                <select
                  value={currentAvatar.sides}
                  onChange={(e) =>
                    onUpdateParam('sides', Number(e.target.value))
                  }
                  className="rounded border border-subtle bg-card px-2 py-1 text-primary text-[12px]"
                >
                  <option value={0}>Circle</option>
                  <option value={3}>Triangle</option>
                  <option value={4}>Square</option>
                  <option value={5}>Pentagon</option>
                  <option value={6}>Hexagon</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-secondary">
                <span>Roundness</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={currentAvatar.round}
                  onChange={(e) =>
                    onUpdateParam('round', Number(e.target.value))
                  }
                  className="accent-accent"
                />
              </label>

              <label className="flex flex-col gap-1 text-secondary">
                <span>Eye Size</span>
                <input
                  type="range"
                  min={0.6}
                  max={1.4}
                  step={0.01}
                  value={currentAvatar.es}
                  onChange={(e) => onUpdateParam('es', Number(e.target.value))}
                  className="accent-accent"
                />
              </label>

              <label className="flex flex-col gap-1 text-secondary">
                <span>Eye Tilt</span>
                <input
                  type="range"
                  min={-0.5}
                  max={0.7}
                  step={0.01}
                  value={currentAvatar.tilt}
                  onChange={(e) =>
                    onUpdateParam('tilt', Number(e.target.value))
                  }
                  className="accent-accent"
                />
              </label>

              <label className="flex flex-col gap-1 text-secondary">
                <span>Eye Spacing</span>
                <input
                  type="range"
                  min={0.15}
                  max={0.55}
                  step={0.01}
                  value={currentAvatar.sp}
                  onChange={(e) => onUpdateParam('sp', Number(e.target.value))}
                  className="accent-accent"
                />
              </label>

              <label className="flex flex-col gap-1 text-secondary">
                <span>Teardrop Tip</span>
                <input
                  type="range"
                  min={0}
                  max={0.6}
                  step={0.01}
                  value={currentAvatar.point}
                  onChange={(e) =>
                    onUpdateParam('point', Number(e.target.value))
                  }
                  className="accent-accent"
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
