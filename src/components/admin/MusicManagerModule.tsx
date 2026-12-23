import React, { useRef, useState } from 'react';
import { Music, Play, Square, Trash2, Upload } from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';
import { storageService } from '../../services/storageService';
import { BuilderState, MediaItem, MusicSettings } from '../../types/builder';
import { MediaPickerField } from './MediaPickerField';

interface MusicManagerModuleProps {
  state: BuilderState;
  onUpdateMusic: (patch: Partial<MusicSettings>) => void;
  onAddMedia: (item: MediaItem) => void;
  onNotify: (msg: string, type: 'success' | 'error') => void;
}

export const MusicManagerModule: React.FC<MusicManagerModuleProps> = ({
  state,
  onUpdateMusic,
  onAddMedia,
  onNotify,
}) => {
  const m = state.music;
  const audioFiles = state.mediaLibrary.filter((item) => item.mediaType === 'audio');
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [uploading, setUploading] = useState(false);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  const handleUploadTrack = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const res = await storageService.uploadMedia({
      file,
      bucket: 'birthday-audio',
      category: 'music',
    });
    if (res.error || !res.item) {
      onNotify(res.error || 'Audio upload failed.', 'error');
    } else {
      onAddMedia(res.item);
      onUpdateMusic({
        trackTitle: res.item.caption || res.item.originalName,
        trackUrl: res.item.publicUrl,
        storagePath: res.item.storagePath,
      });
      onNotify('Background music uploaded and selected.', 'success');
    }
    setUploading(false);
    if (audioInputRef.current) audioInputRef.current.value = '';
  };

  const toggleTestPlay = async () => {
    if (previewPlaying) {
      audioEngine.stop();
      setPreviewPlaying(false);
    } else {
      const ok = await audioEngine.start(m.trackUrl, m.volume);
      setPreviewPlaying(ok);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Music & Sound Manager</h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure romantic instrumental music, volume levels, celebration chimes, and per-section audio tracks.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3.5 sm:col-span-2">
            <div>
              <p className="text-sm font-medium text-slate-900">Enable Background Music</p>
              <p className="text-xs text-slate-500">
                Includes built-in Romantic Instrumental synthesizer when no custom MP3 is set.
              </p>
            </div>
            <input
              type="checkbox"
              checked={m.isEnabled}
              onChange={(e) => onUpdateMusic({ isEnabled: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-rose-600"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">Track Title</label>
            <input
              type="text"
              value={m.trackTitle}
              onChange={(e) => onUpdateMusic({ trackTitle: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Select Uploaded Audio Track
            </label>
            <select
              value={m.trackUrl}
              onChange={(e) => {
                const selected = audioFiles.find((a) => a.publicUrl === e.target.value);
                onUpdateMusic({
                  trackUrl: e.target.value,
                  trackTitle: selected ? selected.caption || selected.originalName : 'Romantic Instrumental',
                  storagePath: selected?.storagePath || '',
                });
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            >
              <option value="">Built-in Romantic Instrumental Synth</option>
              {audioFiles.map((a) => (
                <option key={a.id} value={a.publicUrl}>
                  {a.caption || a.originalName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/*"
              onChange={(e) => void handleUploadTrack(e)}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => audioInputRef.current?.click()}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              <span>{uploading ? 'Uploading...' : 'Upload Audio from Device'}</span>
            </button>

            <button
              type="button"
              onClick={() => void toggleTestPlay()}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-800 hover:bg-slate-50"
            >
              {previewPlaying ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{previewPlaying ? 'Stop Preview' : 'Test Playback'}</span>
            </button>

            {m.trackUrl && (
              <button
                type="button"
                onClick={() =>
                  onUpdateMusic({
                    trackUrl: '',
                    storagePath: '',
                    trackTitle: 'Romantic Instrumental',
                  })
                }
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-rose-200 px-3 text-xs font-medium text-rose-700 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove Custom Track</span>
              </button>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Default Volume ({Math.round(m.volume * 100)}%)
            </label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={m.volume}
              onChange={(e) => {
                const v = Number(e.target.value);
                onUpdateMusic({ volume: v });
                audioEngine.setVolume(v);
              }}
              className="w-full accent-rose-600"
            />
          </div>

          <div className="space-y-3 pt-1">
            <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={m.showControls}
                onChange={(e) => onUpdateMusic({ showControls: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-rose-600"
              />
              <span>Show floating playback controls on public site</span>
            </label>

            <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={m.autoplayPreferred}
                onChange={(e) => onUpdateMusic({ autoplayPreferred: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-rose-600"
              />
              <span>Start music when visitor clicks &quot;Begin The Surprise&quot;</span>
            </label>

            <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={m.soundEffectsEnabled}
                onChange={(e) => onUpdateMusic({ soundEffectsEnabled: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-rose-600"
              />
              <span>Enable celebration chime sound effects</span>
            </label>
          </div>

          <div className="sm:col-span-2 border-t border-slate-100 pt-4">
            <MediaPickerField
              label="Custom Celebration Sound Effect (Optional)"
              value={m.celebrationSfxUrl}
              accept="audio"
              bucket="birthday-audio"
              category="music"
              mediaLibrary={state.mediaLibrary}
              placeholder="Leave blank for built-in celebratory chime or upload MP3/WAV..."
              onChange={(url) => onUpdateMusic({ celebrationSfxUrl: url })}
              onAddMedia={onAddMedia}
              onNotify={onNotify}
            />
          </div>
        </div>
      </div>

      {/* Per-Section Track Overrides */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Music className="h-4 w-4 text-rose-600" />
          <h2 className="text-sm font-semibold text-slate-900">Per-Section Music Overrides</h2>
        </div>
        <div className="space-y-3">
          {state.sections.map((sec) => (
            <div
              key={sec.id}
              className="flex flex-col justify-between gap-2 rounded-lg border border-slate-100 p-3 sm:flex-row sm:items-center"
            >
              <span className="text-xs font-medium text-slate-800">{sec.title}</span>
              <select
                aria-label={`Music override for ${sec.title}`}
                value={m.sectionTracks[sec.id] || ''}
                onChange={(e) =>
                  onUpdateMusic({
                    sectionTracks: { ...m.sectionTracks, [sec.id]: e.target.value },
                  })
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700"
              >
                <option value="">Use Default Track</option>
                {audioFiles.map((a) => (
                  <option key={a.id} value={a.publicUrl}>
                    {a.caption || a.originalName}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
