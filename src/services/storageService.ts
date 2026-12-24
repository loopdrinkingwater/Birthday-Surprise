import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { MediaBucket, MediaItem, MediaType } from '../types/builder';

const MAX_SIZES: Record<MediaBucket, number> = {
  'birthday-images': 10 * 1024 * 1024, // 10MB
  'birthday-videos': 50 * 1024 * 1024, // 50MB
  'birthday-audio': 20 * 1024 * 1024, // 20MB
  'website-assets': 10 * 1024 * 1024, // 10MB
};

const ALLOWED_MIME: Record<MediaBucket, string[]> = {
  'birthday-images': ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  'birthday-videos': ['video/mp4', 'video/webm', 'video/quicktime'],
  'birthday-audio': ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/aac', 'audio/x-m4a'],
  'website-assets': ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/x-icon'],
};

export function inferMediaType(mimeType: string, bucket: MediaBucket): MediaType {
  if (bucket === 'birthday-audio' || mimeType.startsWith('audio/')) return 'audio';
  if (bucket === 'birthday-videos' || mimeType.startsWith('video/')) return 'video';
  if (bucket === 'website-assets') return 'asset';
  return 'image';
}

export function validateUploadFile(file: File, bucket: MediaBucket): string | null {
  const max = MAX_SIZES[bucket];
  if (file.size > max) {
    const mb = Math.round(max / (1024 * 1024));
    return `File exceeds the ${mb} MB limit for ${bucket}.`;
  }
  const allowed = ALLOWED_MIME[bucket];
  if (file.type && !allowed.includes(file.type)) {
    return `Unsupported file format (${file.type}) for ${bucket}.`;
  }
  return null;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read local file.'));
    reader.readAsDataURL(file);
  });
}

async function optimizeDemoImageDataUrl(file: File): Promise<string> {
  const rawUrl = await readFileAsDataUrl(file);
  if (file.size <= 350 * 1024 || file.type === 'image/gif' || file.type === 'image/svg+xml') {
    return rawUrl;
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1920;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const out = canvas.toDataURL('image/jpeg', 0.84);
      resolve(out.length < rawUrl.length ? out : rawUrl);
    };
    img.onerror = () => resolve(rawUrl);
    img.src = rawUrl;
  });
}

export const storageService = {
  async uploadMedia(params: {
    file: File;
    bucket: MediaBucket;
    category: MediaItem['category'];
    caption?: string;
    memoryDate?: string;
    description?: string;
  }): Promise<{ item: MediaItem | null; error: string | null }> {
    const { file, bucket, category, caption = '', memoryDate = '', description = '' } = params;

    const validationError = validateUploadFile(file, bucket);
    if (validationError) {
      return { item: null, error: validationError };
    }

    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${category}/${Date.now()}_${cleanName}`;
    const mediaType = inferMediaType(file.type, bucket);

    if (!isSupabaseConfigured || !supabase) {
      const isImage = file.type.startsWith('image/');
      if (!isImage && file.size > 3 * 1024 * 1024) {
        return {
          item: null,
          error:
            'Demo Mode limits browser-local audio/video uploads to 3 MB. Connect Supabase Storage for files up to 50 MB.',
        };
      }
      try {
        const dataUrl = isImage
          ? await optimizeDemoImageDataUrl(file)
          : await readFileAsDataUrl(file);
        const item: MediaItem = {
          id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          fileName: cleanName,
          originalName: file.name,
          bucketName: bucket,
          storagePath,
          publicUrl: dataUrl,
          mediaType,
          mimeType: file.type || 'application/octet-stream',
          fileSizeBytes: file.size,
          category,
          caption: caption || file.name.replace(/\.[^.]+$/, ''),
          memoryDate,
          description,
          usedIn: [],
          sortOrder: Date.now(),
          createdAt: new Date().toISOString(),
        };
        return { item, error: null };
      } catch (err) {
        return { item: null, error: err instanceof Error ? err.message : 'Upload failed.' };
      }
    }

    // Real Supabase Storage upload
    const { error: uploadError } = await supabase.storage.from(bucket).upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined,
    });

    if (uploadError) {
      return { item: null, error: `Supabase upload failed: ${uploadError.message}` };
    }

    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(storagePath);
    const publicUrl = urlData.publicUrl;

    const { data: maxRow } = await supabase
      .from('media_library')
      .select('sort_order')
      .order('sort_order', { ascending: false })
      .limit(1)
      .maybeSingle();
    const nextSortOrder = (typeof maxRow?.sort_order === 'number' ? maxRow.sort_order : -1) + 1;

    const { data: inserted, error: dbError } = await supabase
      .from('media_library')
      .insert({
        file_name: cleanName,
        original_name: file.name,
        bucket_name: bucket,
        storage_path: storagePath,
        public_url: publicUrl,
        media_type: mediaType,
        mime_type: file.type || 'application/octet-stream',
        file_size_bytes: file.size,
        category,
        caption: caption || file.name.replace(/\.[^.]+$/, ''),
        memory_date: memoryDate,
        description,
        used_in: [],
        sort_order: nextSortOrder,
      })
      .select()
      .single();

    if (dbError || !inserted) {
      // Roll back orphan storage file if metadata insert fails
      await supabase.storage.from(bucket).remove([storagePath]);
      return { item: null, error: `Failed to save media record: ${dbError?.message || 'Unknown error'}` };
    }

    return {
      item: {
        id: inserted.id,
        fileName: inserted.file_name,
        originalName: inserted.original_name,
        bucketName: inserted.bucket_name,
        storagePath: inserted.storage_path,
        publicUrl: inserted.public_url,
        mediaType: inserted.media_type,
        mimeType: inserted.mime_type,
        fileSizeBytes: Number(inserted.file_size_bytes || 0),
        category: inserted.category,
        caption: inserted.caption || '',
        memoryDate: inserted.memory_date || '',
        description: inserted.description || '',
        usedIn: Array.isArray(inserted.used_in) ? inserted.used_in : [],
        sortOrder: inserted.sort_order ?? 0,
        createdAt: inserted.created_at,
      },
      error: null,
    };
  },

  async replaceMediaFile(
    existing: MediaItem,
    newFile: File
  ): Promise<{ item: MediaItem | null; error: string | null }> {
    const validationError = validateUploadFile(newFile, existing.bucketName);
    if (validationError) return { item: null, error: validationError };

    if (!isSupabaseConfigured || !supabase) {
      if (newFile.size > 3 * 1024 * 1024) {
        return {
          item: null,
          error: 'Demo Mode limits browser-local uploads to 3 MB. Connect Supabase Storage for larger files.',
        };
      }
      const dataUrl = await readFileAsDataUrl(newFile);
      return {
        item: {
          ...existing,
          originalName: newFile.name,
          mimeType: newFile.type,
          fileSizeBytes: newFile.size,
          publicUrl: dataUrl,
        },
        error: null,
      };
    }

    const cleanName = newFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const newPath = `${existing.category}/${Date.now()}_${cleanName}`;

    const { error: uploadError } = await supabase.storage
      .from(existing.bucketName)
      .upload(newPath, newFile, { upsert: false, contentType: newFile.type || undefined });

    if (uploadError) {
      return { item: null, error: uploadError.message };
    }

    const { data: urlData } = supabase.storage.from(existing.bucketName).getPublicUrl(newPath);

    const { error: updateErr } = await supabase
      .from('media_library')
      .update({
        file_name: cleanName,
        original_name: newFile.name,
        storage_path: newPath,
        public_url: urlData.publicUrl,
        mime_type: newFile.type,
        file_size_bytes: newFile.size,
      })
      .eq('id', existing.id);

    if (updateErr) {
      await supabase.storage.from(existing.bucketName).remove([newPath]);
      return { item: null, error: updateErr.message };
    }

    // Remove previous file if it wasn't a seed path
    if (existing.storagePath && !existing.storagePath.startsWith('seed/')) {
      await supabase.storage.from(existing.bucketName).remove([existing.storagePath]);
    }

    return {
      item: {
        ...existing,
        fileName: cleanName,
        originalName: newFile.name,
        storagePath: newPath,
        publicUrl: urlData.publicUrl,
        mimeType: newFile.type,
        fileSizeBytes: newFile.size,
      },
      error: null,
    };
  },

  async deleteMedia(item: MediaItem): Promise<{ error: string | null }> {
    if (!isSupabaseConfigured || !supabase) {
      return { error: null };
    }

    if (item.storagePath && !item.storagePath.startsWith('seed/')) {
      const { error: storageErr } = await supabase.storage
        .from(item.bucketName)
        .remove([item.storagePath]);
      if (storageErr) {
        return { error: `Storage removal failed: ${storageErr.message}` };
      }
    }

    const { error: dbErr } = await supabase.from('media_library').delete().eq('id', item.id);
    if (dbErr) {
      return { error: dbErr.message };
    }
    return { error: null };
  },
};
