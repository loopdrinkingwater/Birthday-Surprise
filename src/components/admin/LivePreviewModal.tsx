import React, { useState } from 'react';
import { Monitor, Smartphone, Tablet, X } from 'lucide-react';
import { PublicSite } from '../../pages/PublicSite';
import { BuilderState } from '../../types/builder';

interface LivePreviewModalProps {
  state: BuilderState;
  onClose: () => void;
}

type ViewportMode = 'mobile' | 'tablet' | 'desktop';

export const LivePreviewModal: React.FC<LivePreviewModalProps> = ({ state, onClose }) => {
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [skipPassword, setSkipPassword] = useState(true);

  const frameWidth =
    viewport === 'mobile' ? '375px' : viewport === 'tablet' ? '768px' : '100%';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Live draft preview"
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/90 backdrop-blur-sm"
    >
      {/* Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-slate-900 px-4 py-3 text-white">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">Live Draft Preview</span>
          <label className="hidden items-center gap-2 text-xs text-slate-300 sm:inline-flex">
            <input
              type="checkbox"
              checked={skipPassword}
              onChange={(e) => setSkipPassword(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-600 text-rose-500"
            />
            <span>Bypass PIN Gate in Preview</span>
          </label>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-800 p-1">
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            aria-label="Mobile preview (375px)"
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
              viewport === 'mobile' ? 'bg-rose-600 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Mobile</span>
          </button>
          <button
            type="button"
            onClick={() => setViewport('tablet')}
            aria-label="Tablet preview (768px)"
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
              viewport === 'tablet' ? 'bg-rose-600 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Tablet className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Tablet</span>
          </button>
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            aria-label="Desktop preview"
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
              viewport === 'desktop' ? 'bg-rose-600 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Desktop</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 text-xs font-medium text-white hover:bg-white/20"
        >
          <X className="h-4 w-4" />
          <span>Close</span>
        </button>
      </div>

      {/* Responsive Frame */}
      <div className="flex flex-1 justify-center overflow-auto bg-slate-900/70 p-2 sm:p-4">
        <div
          className="h-full overflow-y-auto overflow-x-hidden rounded-xl border border-white/15 bg-black shadow-2xl transition-all duration-200"
          style={{ width: frameWidth, maxWidth: '100%' }}
        >
          <PublicSite
            key={skipPassword ? 'skip' : 'locked'}
            previewSnapshot={state}
            forcedPasswordProtection={state.securityMeta.passwordProtectionEnabled}
            skipPasswordInPreview={skipPassword}
          />
        </div>
      </div>
    </div>
  );
};
