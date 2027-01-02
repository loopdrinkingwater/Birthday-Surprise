import React from 'react';
import { BuilderState, MediaItem, WebsiteSettings, WebsiteStatus } from '../../types/builder';
import { MediaPickerField } from './MediaPickerField';

interface GeneralSettingsModuleProps {
  state: BuilderState;
  onUpdateSettings: (patch: Partial<WebsiteSettings>) => void;
  onAddMedia: (item: MediaItem) => void;
  onNotify: (msg: string, type: 'success' | 'error') => void;
}

export const GeneralSettingsModule: React.FC<GeneralSettingsModuleProps> = ({
  state,
  onUpdateSettings,
  onAddMedia,
  onNotify,
}) => {
  const s = state.settings;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">General Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Customize recipient identity, website metadata, default theme, and publishing status.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700" htmlFor="gen-full-name">
              Birthday Person&apos;s Full Name
            </label>
            <input
              id="gen-full-name"
              type="text"
              value={s.personFullName}
              onChange={(e) => onUpdateSettings({ personFullName: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700" htmlFor="gen-nickname">
              Nickname
            </label>
            <input
              id="gen-nickname"
              type="text"
              value={s.nickname}
              onChange={(e) => onUpdateSettings({ nickname: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700" htmlFor="gen-title">
              Website Title
            </label>
            <input
              id="gen-title"
              type="text"
              value={s.websiteTitle}
              onChange={(e) => onUpdateSettings({ websiteTitle: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700" htmlFor="gen-bday">
              Birthday Date
            </label>
            <input
              id="gen-bday"
              type="date"
              value={s.birthdayDate}
              onChange={(e) => onUpdateSettings({ birthdayDate: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-slate-700" htmlFor="gen-desc">
              Website Description
            </label>
            <textarea
              id="gen-desc"
              rows={2}
              value={s.websiteDescription}
              onChange={(e) => onUpdateSettings({ websiteDescription: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-slate-700" htmlFor="gen-welcome">
              Default Welcome Message
            </label>
            <input
              id="gen-welcome"
              type="text"
              value={s.welcomeMessage}
              onChange={(e) => onUpdateSettings({ welcomeMessage: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700" htmlFor="gen-theme">
              Default Theme
            </label>
            <select
              id="gen-theme"
              value={s.defaultThemeId}
              onChange={(e) => onUpdateSettings({ defaultThemeId: e.target.value })}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-rose-500 focus:outline-none"
            >
              {state.themes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700" htmlFor="gen-status">
              Website Status
            </label>
            <select
              id="gen-status"
              value={s.websiteStatus}
              onChange={(e) => {
                const status = e.target.value as WebsiteStatus;
                onUpdateSettings({
                  websiteStatus: status,
                  isPublished: status === 'published',
                  maintenanceMode: status === 'maintenance',
                });
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-rose-500 focus:outline-none"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="unpublished">Unpublished</option>
              <option value="maintenance">Maintenance Mode</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <MediaPickerField
              label="Website Logo (Top-left badge on live site)"
              value={s.logoUrl}
              accept="image"
              bucket="website-assets"
              category="assets"
              mediaLibrary={state.mediaLibrary}
              onChange={(url) => onUpdateSettings({ logoUrl: url })}
              onAddMedia={onAddMedia}
              onNotify={onNotify}
            />
          </div>

          <div className="sm:col-span-2">
            <MediaPickerField
              label="Favicon (Small browser tab icon)"
              value={s.faviconUrl}
              accept="image"
              bucket="website-assets"
              category="assets"
              mediaLibrary={state.mediaLibrary}
              onChange={(url) => onUpdateSettings({ faviconUrl: url })}
              onAddMedia={onAddMedia}
              onNotify={onNotify}
            />
          </div>

          <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Link Share Preview (WhatsApp / Facebook / Messenger)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Customize the exact title, description, and image shown when you share the website link. Remember to click <strong>Publish</strong> after editing.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700" htmlFor="gen-share-title">
                Link Share Title
              </label>
              <input
                id="gen-share-title"
                type="text"
                value={s.seoTitle}
                onChange={(e) => onUpdateSettings({ seoTitle: e.target.value })}
                placeholder={s.websiteTitle || 'Enter the title shown when sharing the link...'}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700" htmlFor="gen-share-desc">
                Link Share Description
              </label>
              <textarea
                id="gen-share-desc"
                rows={2}
                value={s.seoDescription}
                onChange={(e) => onUpdateSettings({ seoDescription: e.target.value })}
                placeholder={s.websiteDescription || 'Short preview text shown under the title...'}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-rose-500 focus:outline-none"
              />
            </div>

            <MediaPickerField
              label="Social Sharing Image"
              value={s.ogImageUrl || s.socialImageUrl}
              accept="image"
              bucket="website-assets"
              category="assets"
              mediaLibrary={state.mediaLibrary}
              onChange={(url) => onUpdateSettings({ socialImageUrl: url, ogImageUrl: url })}
              onAddMedia={onAddMedia}
              onNotify={onNotify}
            />

            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm max-w-md">
              {(s.ogImageUrl || s.socialImageUrl) && (
                <div className="aspect-[1.91/1] w-full overflow-hidden bg-slate-100">
                  <img
                    src={s.ogImageUrl || s.socialImageUrl}
                    alt="Link share preview"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="p-3">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {s.seoTitle || s.websiteTitle || 'Untitled Website'}
                </p>
                <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                  {s.seoDescription || s.websiteDescription || 'No description set yet.'}
                </p>
              </div>
            </div>

            <p className="text-[11px] text-slate-500">
              Note: To change stage backgrounds, gift box, or gallery photos, go to <strong>Content Editor</strong> or <strong>Media Library</strong>, then click <strong>Publish</strong> at the top right.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
