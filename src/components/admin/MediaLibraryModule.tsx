import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Film,
  Image as ImageIcon,
  Music,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { storageService } from '../../services/storageService';
import { BuilderState, MediaBucket, MediaItem } from '../../types/builder';

interface MediaLibraryModuleProps {
  state: BuilderState;
  onAddMedia: (item: MediaItem) => void;
  onUpdateMedia: (item: MediaItem) => void;
  onReorderMedia: (items: MediaItem[]) => void;
  onDeleteMedia: (id: string) => void;
  onNotify: (msg: string, type: 'success' | 'error') => void;
}

export const MediaLibraryModule: React.FC<MediaLibraryModuleProps> = ({
  state,
  onAddMedia,
  onUpdateMedia,
  onReorderMedia,
  onDeleteMedia,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [uploadBucket, setUploadBucket] = useState<MediaBucket>('birthday-images');
  const [uploadCategory, setUploadCategory] = useState<MediaItem['category']>('memories');
  const [uploading, setUploading] = useState(false);
  const [replacingId, setReplacingId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);

    let successCount = 0;
    for (const file of files) {
      const res = await storageService.uploadMedia({
        file,
        bucket: uploadBucket,
        category: uploadCategory,
      });
      if (res.error || !res.item) {
        onNotify(res.error || 'Upload failed.', 'error');
      } else {
        onAddMedia(res.item);
        successCount += 1;
      }
    }

    if (successCount > 0) {
      onNotify(`Uploaded ${successCount} file(s) to ${uploadBucket}.`, 'success');
    }
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleReplaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const target = state.mediaLibrary.find((m) => m.id === replacingId);
    if (!file || !target) return;

    const res = await storageService.replaceMediaFile(target, file);
    if (res.error || !res.item) {
      onNotify(res.error || 'Replace failed.', 'error');
    } else {
      onUpdateMedia(res.item);
      onNotify('Media file replaced successfully.', 'success');
    }
    setReplacingId(null);
    if (replaceInputRef.current) replaceInputRef.current.value = '';
  };

  const handleDelete = async (item: MediaItem) => {
    const res = await storageService.deleteMedia(item);
    if (res.error) {
      onNotify(res.error, 'error');
      return;
    }
    onDeleteMedia(item.id);
    onNotify('Media file deleted.', 'success');
  };

  const sortChronologically = (a: MediaItem, b: MediaItem) =>
    a.sortOrder - b.sortOrder ||
    (Date.parse(a.createdAt || '') || 0) - (Date.parse(b.createdAt || '') || 0);

  const moveMedia = (itemId: string, dir: -1 | 1) => {
    const sorted = [...state.mediaLibrary].sort(sortChronologically);
    const index = sorted.findIndex((m) => m.id === itemId);
    const targetIdx = index + dir;
    if (index === -1 || targetIdx < 0 || targetIdx >= sorted.length) return;
    const [moved] = sorted.splice(index, 1);
    sorted.splice(targetIdx, 0, moved);
    onReorderMedia(sorted.map((m, idx) => ({ ...m, sortOrder: idx })));
  };

  const filtered = [...state.mediaLibrary]
    .sort(sortChronologically)
    .filter((item) => {
      const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.caption.toLowerCase().includes(q) ||
        item.originalName.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Media Library</h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload photos, videos, audio tracks, and brand assets to Supabase Storage buckets with real file validation.
        </p>
      </div>

      {/* Upload Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Storage Bucket</label>
            <select
              value={uploadBucket}
              onChange={(e) => setUploadBucket(e.target.value as MediaBucket)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
            >
              <option value="birthday-images">birthday-images (10 MB max)</option>
              <option value="birthday-videos">birthday-videos (50 MB max)</option>
              <option value="birthday-audio">birthday-audio (20 MB max)</option>
              <option value="website-assets">website-assets (10 MB max)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Category</label>
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value as MediaItem['category'])}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
            >
              <option value="memories">Memories Gallery 1</option>
              <option value="memories_2">Memories Gallery 2</option>
              <option value="hero">Hero & Backdrops</option>
              <option value="celebration">Gift & Celebration</option>
              <option value="music">Background Music</option>
              <option value="assets">Logos & Assets</option>
            </select>
          </div>

          <div className="flex items-end sm:col-span-2">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={(e) => void handleFilesSelected(e)}
              className="hidden"
              accept={
                uploadBucket === 'birthday-videos'
                  ? 'video/*'
                  : uploadBucket === 'birthday-audio'
                  ? 'audio/*'
                  : 'image/*'
              }
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
            >
              <Upload className="h-4 w-4" />
              <span>{uploading ? 'Uploading...' : 'Select & Upload Files'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'memories', label: 'Gallery 1' },
              { id: 'memories_2', label: 'Gallery 2' },
              { id: 'hero', label: 'Hero' },
              { id: 'celebration', label: 'Celebration' },
              { id: 'music', label: 'Music' },
              { id: 'assets', label: 'Assets' },
            ] as const
          ).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                categoryFilter === cat.id
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search files..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900"
          />
        </div>
      </div>

      {/* Hidden Replace Input */}
      <input
        ref={replaceInputRef}
        type="file"
        onChange={(e) => void handleReplaceFile(e)}
        className="hidden"
      />

      {/* Media Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No media items match your filter.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="relative aspect-[4/3] bg-slate-100">
                {item.mediaType === 'video' ? (
                  <video src={item.publicUrl} controls className="h-full w-full object-cover" />
                ) : item.mediaType === 'audio' ? (
                  <div className="flex h-full flex-col items-center justify-center gap-3 p-4">
                    <Music className="h-10 w-10 text-rose-600" />
                    <audio src={item.publicUrl} controls className="w-full" />
                  </div>
                ) : (
                  <img
                    src={item.publicUrl}
                    alt={item.caption || item.originalName}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <div className="flex flex-1 flex-col gap-2.5 p-4">
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1 capitalize">
                    {item.mediaType === 'video' ? (
                      <Film className="h-3 w-3" />
                    ) : item.mediaType === 'audio' ? (
                      <Music className="h-3 w-3" />
                    ) : (
                      <ImageIcon className="h-3 w-3" />
                    )}
                    {item.bucketName}
                  </span>
                  <span className="tabular-nums">
                    {(item.fileSizeBytes / 1024).toFixed(0)} KB
                  </span>
                </div>

                <input
                  type="text"
                  value={item.caption}
                  onChange={(e) => onUpdateMedia({ ...item, caption: e.target.value })}
                  placeholder="Caption"
                  className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-900"
                />

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={item.memoryDate}
                    onChange={(e) => onUpdateMedia({ ...item, memoryDate: e.target.value })}
                    placeholder="Date label"
                    className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700"
                  />
                  <select
                    aria-label="Media category"
                    value={item.category}
                    onChange={(e) =>
                      onUpdateMedia({
                        ...item,
                        category: e.target.value as MediaItem['category'],
                      })
                    }
                    className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700"
                  >
                    <option value="memories">Gallery 1</option>
                    <option value="memories_2">Gallery 2</option>
                    <option value="hero">Hero</option>
                    <option value="celebration">Celebration</option>
                    <option value="music">Music</option>
                    <option value="assets">Assets</option>
                  </select>
                </div>

                {item.usedIn.length > 0 && (
                  <p className="text-[11px] text-slate-500">
                    Used in: {item.usedIn.join(', ')}
                  </p>
                )}

                <div className="mt-auto flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-100 pt-2.5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveMedia(item.id, -1)}
                      aria-label="Move item up"
                      className="flex h-8 w-8 items-center justify-center rounded border border-slate-200 text-slate-600 hover:bg-slate-50"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveMedia(item.id, 1)}
                      aria-label="Move item down"
                      className="flex h-8 w-8 items-center justify-center rounded border border-slate-200 text-slate-600 hover:bg-slate-50"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(item.publicUrl);
                        onNotify('URL copied to clipboard.', 'success');
                      }}
                      title="Copy URL"
                      className="flex h-8 items-center gap-1 rounded border border-slate-200 px-2 text-[11px] text-slate-700 hover:bg-slate-50"
                    >
                      <Copy className="h-3 w-3" />
                      <span>URL</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReplacingId(item.id);
                        replaceInputRef.current?.click();
                      }}
                      title="Replace file"
                      className="flex h-8 items-center gap-1 rounded border border-slate-200 px-2 text-[11px] text-slate-700 hover:bg-slate-50"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Replace</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(item)}
                      title="Delete file"
                      className="flex h-8 items-center justify-center rounded border border-rose-200 px-2 text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
