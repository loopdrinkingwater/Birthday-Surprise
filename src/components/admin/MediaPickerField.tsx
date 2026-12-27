import React, { useRef, useState } from 'react';
import { Film, Image as ImageIcon, Music, Trash2, Upload } from 'lucide-react';
import { getBackgroundImageStyle, parseFramedUrl } from '../../lib/imageFraming';
import { storageService } from '../../services/storageService';
import { MediaBucket, MediaItem } from '../../types/builder';

interface MediaPickerFieldProps {
  label: string;
  value: string;
  accept: 'image' | 'video' | 'audio' | 'media';
  bucket?: MediaBucket;
  category?: MediaItem['category'];
  mediaLibrary: MediaItem[];
  placeholder?: string;
  onChange: (url: string, uploadedItem?: MediaItem) => void;
  onAddMedia: (item: MediaItem) => void;
  onNotify: (msg: string, type: 'success' | 'error') => void;
}

export const MediaPickerField: React.FC<MediaPickerFieldProps> = ({
  label,
  value,
  accept,
  bucket,
  category = 'assets',
  mediaLibrary,
  placeholder = 'Paste URL or upload from device...',
  onChange,
  onAddMedia,
  onNotify,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const parsedValue = parseFramedUrl(value);
  const displayUrl = parsedValue.cleanUrl;

  const acceptAttr =
    accept === 'image'
      ? 'image/*'
      : accept === 'video'
      ? 'video/*'
      : accept === 'audio'
      ? 'audio/*'
      : 'image/*,video/*';

  const filteredLibrary = mediaLibrary.filter((item) => {
    if (accept === 'image') return item.mediaType === 'image' || item.mediaType === 'asset';
    if (accept === 'video') return item.mediaType === 'video';
    if (accept === 'audio') return item.mediaType === 'audio';
    return item.mediaType === 'image' || item.mediaType === 'video' || item.mediaType === 'asset';
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const targetBucket: MediaBucket =
      bucket ||
      (file.type.startsWith('video/')
        ? 'birthday-videos'
        : file.type.startsWith('audio/')
        ? 'birthday-audio'
        : 'birthday-images');

    setUploading(true);
    const res = await storageService.uploadMedia({
      file,
      bucket: targetBucket,
      category,
    });
    setUploading(false);

    if (inputRef.current) inputRef.current.value = '';

    if (res.error || !res.item) {
      onNotify(res.error || 'Upload failed.', 'error');
      return;
    }

    onAddMedia(res.item);
    onChange(res.item.publicUrl, res.item);
    onNotify(`Uploaded "${res.item.originalName}" successfully.`, 'success');
  };

  const isVideoValue =
    Boolean(displayUrl) &&
    (/\.(mp4|webm|mov)(\?|$)/i.test(displayUrl) || displayUrl.startsWith('data:video/'));
  const isAudioValue =
    Boolean(displayUrl) &&
    (/\.(mp3|wav|ogg|aac|m4a)(\?|$)/i.test(displayUrl) || displayUrl.startsWith('data:audio/'));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-medium text-slate-700">{label}</label>
        {displayUrl && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 hover:text-rose-700"
          >
            <Trash2 className="h-3 w-3" />
            <span>Remove</span>
          </button>
        )}
      </div>

      {displayUrl && (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-2">
          {isVideoValue ? (
            <video src={displayUrl} controls className="max-h-36 w-full rounded object-contain" />
          ) : isAudioValue ? (
            <audio src={displayUrl} controls className="w-full" />
          ) : (
            <div className="flex items-center gap-3">
              <div className="h-20 w-32 shrink-0 overflow-hidden rounded-md bg-slate-200">
                <img
                  src={displayUrl}
                  alt={label}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                  style={getBackgroundImageStyle(
                    parsedValue.framing.posX,
                    parsedValue.framing.posY,
                    parsedValue.framing.zoom
                  )}
                />
              </div>
              <span className="truncate text-xs font-medium text-slate-600">
                Active preview
              </span>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={displayUrl}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-rose-500 focus:outline-none"
        />

        <input
          ref={inputRef}
          type="file"
          accept={acceptAttr}
          onChange={(e) => void handleFileUpload(e)}
          className="hidden"
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>{uploading ? 'Uploading...' : 'Upload from Device'}</span>
        </button>
      </div>

      {filteredLibrary.length > 0 && (
        <div className="flex items-center gap-2">
          <span className="text-slate-400">
            {accept === 'video' ? (
              <Film className="h-3.5 w-3.5" />
            ) : accept === 'audio' ? (
              <Music className="h-3.5 w-3.5" />
            ) : (
              <ImageIcon className="h-3.5 w-3.5" />
            )}
          </span>
          <select
            aria-label={`Choose ${label} from Media Library`}
            value=""
            onChange={(e) => {
              if (e.target.value) {
                const picked = filteredLibrary.find((m) => m.publicUrl === e.target.value);
                onChange(e.target.value, picked);
              }
            }}
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">Or pick from Media Library...</option>
            {filteredLibrary.map((m) => (
              <option key={m.id} value={m.publicUrl}>
                {m.caption || m.originalName} ({m.mediaType})
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
};
