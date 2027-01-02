import React from 'react';
import { BuilderState, MediaItem, WebsiteSettings } from '../../types/builder';
import { MediaPickerField } from './MediaPickerField';

interface GlobalSettingsModuleProps {
  state: BuilderState;
  onUpdateSettings: (patch: Partial<WebsiteSettings>) => void;
  onAddMedia: (item: MediaItem) => void;
  onNotify: (msg: string, type: 'success' | 'error') => void;
}

export const GlobalSettingsModule: React.FC<GlobalSettingsModuleProps> = ({
  state,
  onUpdateSettings,
  onAddMedia,
  onNotify,
}) => {
  const s = state.settings;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Global & SEO Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage search metadata, Open Graph cards, loading screen, error pages, maintenance mode, and safe custom CSS.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              SEO / Link Share Title
            </label>
            <input
              type="text"
              value={s.seoTitle}
              onChange={(e) => onUpdateSettings({ seoTitle: e.target.value })}
              placeholder={s.websiteTitle || 'Title shown when link is shared'}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div className="sm:col-span-2">
            <MediaPickerField
              label="Open Graph / Link Share Image"
              value={s.ogImageUrl || s.socialImageUrl}
              accept="image"
              bucket="website-assets"
              category="assets"
              mediaLibrary={state.mediaLibrary}
              onChange={(url) => onUpdateSettings({ ogImageUrl: url, socialImageUrl: url })}
              onAddMedia={onAddMedia}
              onNotify={onNotify}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              SEO / Link Share Description
            </label>
            <textarea
              rows={2}
              value={s.seoDescription}
              onChange={(e) => onUpdateSettings({ seoDescription: e.target.value })}
              placeholder={s.websiteDescription || 'Description shown when link is shared'}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3.5 sm:col-span-2">
            <div>
              <p className="text-sm font-medium text-slate-900">Maintenance Mode</p>
              <p className="text-xs text-slate-500">
                Temporarily displays a calm holding screen to public visitors.
              </p>
            </div>
            <input
              type="checkbox"
              checked={s.maintenanceMode}
              onChange={(e) =>
                onUpdateSettings({
                  maintenanceMode: e.target.checked,
                  websiteStatus: e.target.checked ? 'maintenance' : 'published',
                })
              }
              className="h-4 w-4 rounded border-slate-300 text-rose-600"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Maintenance Message
            </label>
            <input
              type="text"
              value={s.maintenanceMessage}
              onChange={(e) => onUpdateSettings({ maintenanceMessage: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Error Page Title
            </label>
            <input
              type="text"
              value={s.errorPageTitle}
              onChange={(e) => onUpdateSettings({ errorPageTitle: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Error Page Message
            </label>
            <input
              type="text"
              value={s.errorPageMessage}
              onChange={(e) => onUpdateSettings({ errorPageMessage: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Safe Custom CSS (Optional)
            </label>
            <textarea
              rows={4}
              value={s.customCss}
              onChange={(e) => onUpdateSettings({ customCss: e.target.value })}
              placeholder="/* Optional CSS rules for public surprise experience */"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 font-mono text-xs text-slate-800"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
