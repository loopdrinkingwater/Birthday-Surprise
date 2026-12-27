import React, { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { encodeFramedUrl, parseFramedUrl } from '../../lib/imageFraming';
import { BuilderState, MediaItem, ThemeConfig } from '../../types/builder';
import { BackgroundFramingEditor } from './BackgroundFramingEditor';
import { MediaPickerField } from './MediaPickerField';

interface ThemeEditorModuleProps {
  state: BuilderState;
  onSelectDefaultTheme: (themeId: string) => void;
  onUpdateTheme: (theme: ThemeConfig) => void;
  onCreateCustomTheme: (theme: ThemeConfig) => void;
  onAddMedia: (item: MediaItem) => void;
  onNotify: (msg: string, type: 'success' | 'error') => void;
}

const FONT_OPTIONS = [
  'Cormorant Garamond',
  'Playfair Display',
  'Lora',
  'Plus Jakarta Sans',
  'DM Sans',
];

export const ThemeEditorModule: React.FC<ThemeEditorModuleProps> = ({
  state,
  onSelectDefaultTheme,
  onUpdateTheme,
  onCreateCustomTheme,
  onAddMedia,
  onNotify,
}) => {
  const activeTheme =
    state.themes.find((t) => t.id === state.settings.defaultThemeId) || state.themes[0];

  const [newThemeName, setNewThemeName] = useState('');

  const updateField = <K extends keyof ThemeConfig>(field: K, value: ThemeConfig[K]) => {
    if (!activeTheme) return;
    onUpdateTheme({ ...activeTheme, [field]: value });
  };

  const handleSaveAsCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTheme || !newThemeName.trim()) return;
    const slug = newThemeName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const custom: ThemeConfig = {
      ...activeTheme,
      id: crypto.randomUUID(),
      slug: `${slug}-${Date.now().toString().slice(-4)}`,
      name: newThemeName.trim(),
      isPreset: false,
      isActive: true,
    };
    onCreateCustomTheme(custom);
    setNewThemeName('');
  };

  if (!activeTheme) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Theme Customization</h1>
        <p className="mt-1 text-sm text-slate-500">
          Switch between curated romantic presets or tailor every color, font, background media, and animation setting.
        </p>
      </div>

      {/* Preset Cards */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="mb-4 text-sm font-semibold text-slate-900">Available Themes</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {state.themes.map((t) => {
            const isSelected = t.id === activeTheme.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectDefaultTheme(t.id)}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition ${
                  isSelected
                    ? 'border-rose-500 bg-rose-50/40'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{t.name}</p>
                  <p className="truncate text-xs text-slate-500">{t.fontFamily}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className="h-5 w-5 rounded-full border border-black/10"
                    style={{ backgroundColor: t.backgroundColor }}
                  />
                  <span
                    className="h-5 w-5 rounded-full border border-black/10"
                    style={{ backgroundColor: t.primaryColor }}
                  />
                  <span
                    className="h-5 w-5 rounded-full border border-black/10"
                    style={{ backgroundColor: t.accentColor }}
                  />
                  {isSelected && <Check className="ml-1 h-4 w-4 text-rose-600" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Visual Theme Editor */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="mb-4 text-sm font-semibold text-slate-900">
          Editing: {activeTheme.name}
        </h2>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(
            [
              ['primaryColor', 'Primary Color'],
              ['secondaryColor', 'Secondary Color'],
              ['backgroundColor', 'Background Color'],
              ['textColor', 'Text Color'],
              ['accentColor', 'Accent Color'],
              ['gradientFrom', 'Gradient Start'],
              ['gradientTo', 'Gradient End'],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">{label}</label>
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5">
                <input
                  type="color"
                  value={activeTheme[key]}
                  onChange={(e) => updateField(key, e.target.value)}
                  className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <input
                  type="text"
                  value={activeTheme[key]}
                  onChange={(e) => updateField(key, e.target.value)}
                  className="w-full font-mono text-xs text-slate-800 focus:outline-none"
                />
              </div>
            </div>
          ))}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">Heading Font</label>
            <select
              value={activeTheme.fontFamily}
              onChange={(e) => updateField('fontFamily', e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">Body Font</label>
            <select
              value={activeTheme.bodyFontFamily}
              onChange={(e) => updateField('bodyFontFamily', e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">Button Style</label>
            <select
              value={activeTheme.buttonStyle}
              onChange={(e) =>
                updateField('buttonStyle', e.target.value as ThemeConfig['buttonStyle'])
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="soft-rounded">Soft Rounded</option>
              <option value="pill">Pill</option>
              <option value="sharp">Sharp Editorial</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">Border Radius</label>
            <select
              value={activeTheme.borderRadius}
              onChange={(e) => updateField('borderRadius', e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="6px">6px (Crisp)</option>
              <option value="12px">12px (Balanced)</option>
              <option value="16px">16px (Soft)</option>
              <option value="24px">24px (Rounded)</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">Shadow Depth</label>
            <select
              value={activeTheme.shadowIntensity}
              onChange={(e) =>
                updateField('shadowIntensity', e.target.value as ThemeConfig['shadowIntensity'])
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="none">Flat</option>
              <option value="soft">Soft</option>
              <option value="medium">Deep</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">Section Spacing</label>
            <select
              value={activeTheme.sectionSpacing}
              onChange={(e) =>
                updateField('sectionSpacing', e.target.value as ThemeConfig['sectionSpacing'])
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="compact">Compact</option>
              <option value="comfortable">Comfortable</option>
              <option value="spacious">Spacious</option>
            </select>
          </div>
        </div>

        <div className="mt-5 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <div className="space-y-3">
            <MediaPickerField
              label="Theme Background Image (Optional)"
              value={activeTheme.backgroundImageUrl}
              accept="image"
              bucket="birthday-images"
              category="hero"
              mediaLibrary={state.mediaLibrary}
              onChange={(url) => updateField('backgroundImageUrl', url)}
              onAddMedia={onAddMedia}
              onNotify={onNotify}
            />
            {activeTheme.backgroundImageUrl && (() => {
              const parsed = parseFramedUrl(activeTheme.backgroundImageUrl);
              return (
                <BackgroundFramingEditor
                  imageUrl={parsed.cleanUrl}
                  posX={parsed.framing.posX}
                  posY={parsed.framing.posY}
                  zoom={parsed.framing.zoom}
                  mobilePosX={parsed.framing.mobilePosX}
                  mobilePosY={parsed.framing.mobilePosY}
                  mobileZoom={parsed.framing.mobileZoom}
                  previewTitle={activeTheme.name}
                  onChange={(next) =>
                    updateField('backgroundImageUrl', encodeFramedUrl(parsed.cleanUrl, next))
                  }
                />
              );
            })()}
          </div>
          <MediaPickerField
            label="Theme Background Video (Optional)"
            value={activeTheme.backgroundVideoUrl}
            accept="video"
            bucket="birthday-videos"
            category="hero"
            mediaLibrary={state.mediaLibrary}
            onChange={(url) => updateField('backgroundVideoUrl', url)}
            onAddMedia={onAddMedia}
            onNotify={onNotify}
          />
        </div>

        <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-5">
          <input
            id="theme-global-anim"
            type="checkbox"
            checked={activeTheme.globalAnimationsEnabled}
            onChange={(e) => updateField('globalAnimationsEnabled', e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
          />
          <label htmlFor="theme-global-anim" className="text-sm text-slate-700">
            Enable global ambient animations for this theme
          </label>
        </div>

        {/* Save As Custom Theme */}
        <form
          onSubmit={handleSaveAsCustom}
          className="mt-6 flex flex-col gap-2 border-t border-slate-100 pt-5 sm:flex-row"
        >
          <input
            type="text"
            value={newThemeName}
            onChange={(e) => setNewThemeName(e.target.value)}
            placeholder="New custom theme name..."
            className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-rose-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!newThemeName.trim()}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
            <span>Save Custom Theme</span>
          </button>
        </form>
      </div>
    </div>
  );
};
