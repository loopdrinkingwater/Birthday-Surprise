import React from 'react';
import { AnimationSetting, BuilderState } from '../../types/builder';

interface AnimationManagerModuleProps {
  state: BuilderState;
  onUpdateAnimation: (anim: AnimationSetting) => void;
}

export const AnimationManagerModule: React.FC<AnimationManagerModuleProps> = ({
  state,
  onUpdateAnimation,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Animation Manager</h1>
        <p className="mt-1 text-sm text-slate-500">
          Fine-tune floating hearts, balloons, confetti, stars, and transition speeds while honoring reduced-motion accessibility.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {state.animations.map((anim) => (
          <div
            key={anim.id}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">{anim.label}</h2>
                <p className="font-mono text-[11px] text-slate-400">{anim.animationKey}</p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={anim.isEnabled}
                  onChange={(e) => onUpdateAnimation({ ...anim, isEnabled: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-rose-600"
                />
                <span>{anim.isEnabled ? 'Enabled' : 'Off'}</span>
              </label>
            </div>

            <div className="space-y-3">
              <div>
                <div className="mb-1 flex justify-between text-xs text-slate-600">
                  <span>Speed</span>
                  <span className="tabular-nums">{anim.speed.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={2.5}
                  step={0.1}
                  value={anim.speed}
                  onChange={(e) =>
                    onUpdateAnimation({ ...anim, speed: Number(e.target.value) })
                  }
                  className="w-full accent-rose-600"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs text-slate-600">
                  <span>Intensity</span>
                  <span className="tabular-nums">{anim.intensity}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={anim.intensity}
                  onChange={(e) =>
                    onUpdateAnimation({ ...anim, intensity: Number(e.target.value) })
                  }
                  className="w-full accent-rose-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="mb-1 block text-xs text-slate-600">Duration (sec)</label>
                  <input
                    type="number"
                    min={0.3}
                    max={15}
                    step={0.5}
                    value={anim.duration}
                    onChange={(e) =>
                      onUpdateAnimation({ ...anim, duration: Number(e.target.value) || 1 })
                    }
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs tabular-nums text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-600">Accent Color</label>
                  <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-2 py-1">
                    <input
                      type="color"
                      value={anim.color}
                      onChange={(e) => onUpdateAnimation({ ...anim, color: e.target.value })}
                      className="h-6 w-7 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-[11px] text-slate-700">{anim.color}</span>
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2 pt-1 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={anim.respectReducedMotion}
                  onChange={(e) =>
                    onUpdateAnimation({ ...anim, respectReducedMotion: e.target.checked })
                  }
                  className="h-3.5 w-3.5 rounded border-slate-300 text-rose-600"
                />
                <span>Respect visitor&apos;s reduced-motion preference</span>
              </label>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
