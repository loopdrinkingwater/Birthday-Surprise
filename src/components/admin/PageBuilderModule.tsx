import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Layers,
  Plus,
  Trash2,
} from 'lucide-react';
import { encodeFramedUrl, parseFramedUrl } from '../../lib/imageFraming';
import { BuilderState, MediaItem, SitePage } from '../../types/builder';
import { BackgroundFramingEditor } from './BackgroundFramingEditor';
import { MediaPickerField } from './MediaPickerField';

interface PageBuilderModuleProps {
  state: BuilderState;
  onUpdatePages: (pages: SitePage[]) => void;
  onOpenPageSections: (pageId: string) => void;
  onAddMedia: (item: MediaItem) => void;
  onNotify: (msg: string, type: 'success' | 'error') => void;
}

export const PageBuilderModule: React.FC<PageBuilderModuleProps> = ({
  state,
  onUpdatePages,
  onOpenPageSections,
  onAddMedia,
  onNotify,
}) => {
  const sorted = [...state.pages].sort((a, b) => a.sortOrder - b.sortOrder);
  const [newTitle, setNewTitle] = useState('');
  const [selectedId, setSelectedId] = useState<string>(sorted[0]?.id || '');

  const selectedPage = sorted.find((p) => p.id === selectedId) || sorted[0];

  const sanitizeSlug = (raw: string) =>
    raw
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'page';

  const handleCreatePage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    let baseSlug = sanitizeSlug(newTitle);
    if (sorted.some((p) => p.slug === baseSlug)) {
      baseSlug = `${baseSlug}-${Date.now().toString().slice(-3)}`;
    }
    const created: SitePage = {
      id: crypto.randomUUID(),
      title: newTitle.trim(),
      slug: baseSlug,
      description: '',
      sortOrder: sorted.length,
      isVisible: true,
      isHome: false,
      backgroundColor: '',
      backgroundImageUrl: '',
      themeId: null,
    };
    onUpdatePages([...sorted, created]);
    setSelectedId(created.id);
    setNewTitle('');
    onNotify(`Created page "${created.title}".`, 'success');
  };

  const handleDuplicate = (page: SitePage) => {
    const dup: SitePage = {
      ...page,
      id: crypto.randomUUID(),
      title: `${page.title} Copy`,
      slug: `${page.slug}-${Date.now().toString().slice(-3)}`,
      isHome: false,
      sortOrder: sorted.length,
    };
    onUpdatePages([...sorted, dup]);
    setSelectedId(dup.id);
  };

  const handleDelete = (page: SitePage) => {
    if (page.isHome) {
      onNotify('The primary home page cannot be deleted.', 'error');
      return;
    }
    const remaining = sorted
      .filter((p) => p.id !== page.id)
      .map((p, idx) => ({ ...p, sortOrder: idx }));
    onUpdatePages(remaining);
    if (selectedId === page.id) setSelectedId(remaining[0]?.id || '');
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    const copy = [...sorted];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    onUpdatePages(copy.map((p, i) => ({ ...p, sortOrder: i })));
  };

  const updateSelected = (patch: Partial<SitePage>) => {
    if (!selectedPage) return;
    onUpdatePages(
      sorted.map((p) => (p.id === selectedPage.id ? { ...p, ...patch } : p))
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Advanced Page Builder</h1>
        <p className="mt-1 text-sm text-slate-500">
          Create additional surprise chapters, manage URL slugs, assign page-specific themes, and customize backgrounds.
        </p>
      </div>

      {/* Create Page Form */}
      <form
        onSubmit={handleCreatePage}
        className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row"
      >
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="New page title (e.g. Our Timeline, Wishes, Gallery)..."
          className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
        />
        <button
          type="submit"
          disabled={!newTitle.trim()}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Create Page</span>
        </button>
      </form>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Page List */}
        <div className="space-y-2.5 lg:col-span-5">
          {sorted.map((p, idx) => (
            <div
              key={p.id}
              className={`rounded-xl border bg-white p-3.5 transition ${
                selectedPage?.id === p.id
                  ? 'border-rose-500 ring-1 ring-rose-500/20'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {p.title} {p.isHome ? '(Home)' : ''}
                  </p>
                  <p className="font-mono text-xs text-slate-500">
                    /{p.isHome ? '' : p.slug} · {p.isVisible ? 'Visible' : 'Hidden'}
                  </p>
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    aria-label="Move page up"
                    className="flex h-8 w-8 items-center justify-center rounded border border-slate-200 text-slate-600 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sorted.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label="Move page down"
                    className="flex h-8 w-8 items-center justify-center rounded border border-slate-200 text-slate-600 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
                <button
                  type="button"
                  onClick={() => onOpenPageSections(p.id)}
                  className="inline-flex h-8 items-center gap-1 rounded border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Edit Sections</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePages(
                      sorted.map((item) =>
                        item.id === p.id ? { ...item, isVisible: !item.isVisible } : item
                      )
                    )
                  }
                  className="inline-flex h-8 items-center gap-1 rounded border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {p.isVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  <span>{p.isVisible ? 'Shown' : 'Hidden'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDuplicate(p)}
                  className="inline-flex h-8 items-center gap-1 rounded border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Duplicate</span>
                </button>
                {!p.isHome && (
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="inline-flex h-8 items-center gap-1 rounded border border-rose-200 px-2.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Page Properties Editor */}
        {selectedPage && (
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7">
            <h2 className="mb-4 text-sm font-semibold text-slate-900">
              Page Settings: {selectedPage.title}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Page Title
                </label>
                <input
                  type="text"
                  value={selectedPage.title}
                  onChange={(e) => updateSelected({ title: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  URL Slug
                </label>
                <input
                  type="text"
                  disabled={selectedPage.isHome}
                  value={selectedPage.slug}
                  onChange={(e) => updateSelected({ slug: sanitizeSlug(e.target.value) })}
                  className="w-full rounded-lg border border-slate-200 px-3.5 py-2 font-mono text-sm text-slate-900 disabled:bg-slate-50 disabled:text-slate-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Page-Specific Theme
                </label>
                <select
                  value={selectedPage.themeId || ''}
                  onChange={(e) => updateSelected({ themeId: e.target.value || null })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900"
                >
                  <option value="">Use Default Website Theme</option>
                  {state.themes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Background Override Color
                </label>
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5">
                  <input
                    type="color"
                    value={selectedPage.backgroundColor || '#160b14'}
                    onChange={(e) => updateSelected({ backgroundColor: e.target.value })}
                    className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0"
                  />
                  <input
                    type="text"
                    placeholder="Optional hex"
                    value={selectedPage.backgroundColor}
                    onChange={(e) => updateSelected({ backgroundColor: e.target.value })}
                    className="w-full font-mono text-xs text-slate-800 focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2 space-y-3">
                <MediaPickerField
                  label="Page Background Image (Optional)"
                  value={selectedPage.backgroundImageUrl}
                  accept="image"
                  bucket="birthday-images"
                  category="hero"
                  mediaLibrary={state.mediaLibrary}
                  onChange={(url) => updateSelected({ backgroundImageUrl: url })}
                  onAddMedia={onAddMedia}
                  onNotify={onNotify}
                />
                {selectedPage.backgroundImageUrl && (() => {
                  const parsed = parseFramedUrl(selectedPage.backgroundImageUrl);
                  return (
                    <BackgroundFramingEditor
                      imageUrl={parsed.cleanUrl}
                      posX={parsed.framing.posX}
                      posY={parsed.framing.posY}
                      zoom={parsed.framing.zoom}
                      mobilePosX={parsed.framing.mobilePosX}
                      mobilePosY={parsed.framing.mobilePosY}
                      mobileZoom={parsed.framing.mobileZoom}
                      previewTitle={selectedPage.title}
                      onChange={(next) =>
                        updateSelected({
                          backgroundImageUrl: encodeFramedUrl(parsed.cleanUrl, next),
                        })
                      }
                    />
                  );
                })()}
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Page Description
                </label>
                <textarea
                  rows={2}
                  value={selectedPage.description}
                  onChange={(e) => updateSelected({ description: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
