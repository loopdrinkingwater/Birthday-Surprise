import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, EyeOff, History, RotateCcw, Send, X } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';
import { BuilderState, PublishedVersion } from '../../types/builder';

interface PublishModalProps {
  state: BuilderState;
  publishing: boolean;
  onPublish: (notes: string) => Promise<void>;
  onUnpublish: () => Promise<void>;
  onClose: () => void;
}

export const PublishModal: React.FC<PublishModalProps> = ({
  state,
  publishing,
  onPublish,
  onUnpublish,
  onClose,
}) => {
  const [notes, setNotes] = useState('');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Publish website"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Publish Website</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close publish dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!isSupabaseConfigured && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              Demo Mode is active. Publishing updates the local browser preview only; connect Supabase to publish globally.
            </span>
          </div>
        )}

        <p className="text-sm text-slate-600">
          Publishing creates a new snapshot version visible to public visitors without exposing unfinished draft edits prematurely.
        </p>

        <div className="mt-4">
          <label className="mb-1.5 block text-xs font-medium text-slate-700" htmlFor="pub-notes">
            Version Notes (Optional)
          </label>
          <input
            id="pub-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Added love letter and anniversary photos"
            className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
          />
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            disabled={publishing}
            onClick={() => void onPublish(notes)}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>{publishing ? 'Publishing...' : 'Publish Live Now'}</span>
          </button>

          {state.settings.isPublished && (
            <button
              type="button"
              disabled={publishing}
              onClick={() => void onUnpublish()}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <EyeOff className="h-3.5 w-3.5" />
              <span>Unpublish Public Site</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface VersionHistoryModalProps {
  versions: PublishedVersion[];
  restoring: boolean;
  onRestore: (version: PublishedVersion) => Promise<void>;
  onClose: () => void;
}

export const VersionHistoryModal: React.FC<VersionHistoryModalProps> = ({
  versions,
  restoring,
  onRestore,
  onClose,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Published version history"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-rose-600" />
            <h2 className="text-base font-semibold text-slate-900">Published Version History</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close version history"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 divide-y divide-slate-100 overflow-y-auto px-6 py-2">
          {versions.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              No published versions yet.
            </p>
          ) : (
            versions.map((ver) => (
              <div key={ver.id} className="flex items-center justify-between gap-4 py-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold tabular-nums text-slate-900">
                      Version {ver.versionNumber}
                    </span>
                    {ver.isCurrent && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Live
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {ver.notes || 'Published snapshot'} ·{' '}
                    <span className="tabular-nums">
                      {new Date(ver.publishedAt).toLocaleString()}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  disabled={restoring}
                  onClick={() => void onRestore(ver)}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Restore to Draft</span>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
