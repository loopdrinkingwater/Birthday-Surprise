export interface DecodedAudioData {
  buffer: AudioBuffer;
  peaks: number[];
  fileName: string;
}

export function formatAudioTime(seconds: number, showTenths = true): string {
  const safe = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  if (!showTenths) {
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
  const tenths = Math.floor((safe % 1) * 10);
  return `${mins}:${secs.toString().padStart(2, '0')}.${tenths}`;
}

export function computeWaveformPeaks(buffer: AudioBuffer, barCount = 96): number[] {
  const channelData = buffer.getChannelData(0);
  const totalSamples = channelData.length;
  if (totalSamples === 0) return Array.from({ length: barCount }, () => 0.2);

  const samplesPerBar = Math.max(1, Math.floor(totalSamples / barCount));
  const rawPeaks: number[] = [];

  for (let i = 0; i < barCount; i++) {
    const start = i * samplesPerBar;
    const end = Math.min(totalSamples, start + samplesPerBar);
    let maxVal = 0;
    const step = Math.max(1, Math.floor((end - start) / 64));
    for (let s = start; s < end; s += step) {
      const abs = Math.abs(channelData[s] || 0);
      if (abs > maxVal) maxVal = abs;
    }
    rawPeaks.push(maxVal);
  }

  const peakMax = Math.max(...rawPeaks, 0.01);
  return rawPeaks.map((p) => Math.max(0.08, Math.min(1, p / peakMax)));
}

export async function decodeAudioSource(
  source: File | { url: string; fileName: string }
): Promise<DecodedAudioData> {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

  if (!AudioCtx) {
    throw new Error('Your browser does not support Web Audio decoding.');
  }

  let arrayBuffer: ArrayBuffer;
  let fileName: string;

  if (source instanceof File) {
    arrayBuffer = await source.arrayBuffer();
    fileName = source.name;
  } else {
    const resp = await fetch(source.url);
    if (!resp.ok) {
      throw new Error('Could not fetch audio track for trimming.');
    }
    arrayBuffer = await resp.arrayBuffer();
    fileName = source.fileName;
  }

  const ctx = new AudioCtx();
  try {
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const peaks = computeWaveformPeaks(decoded, 96);
    return { buffer: decoded, peaks, fileName };
  } finally {
    await ctx.close().catch(() => {});
  }
}

export function estimateTrimmedWavBytes(
  durationSec: number,
  sourceChannels: number,
  sourceSampleRate: number,
  maxBytes: number
): number {
  const { channels, sampleRate } = chooseTargetFormat(
    durationSec,
    sourceChannels,
    sourceSampleRate,
    maxBytes
  );
  return 44 + Math.ceil(Math.max(0.1, durationSec) * sampleRate) * channels * 2;
}

function chooseTargetFormat(
  durationSec: number,
  sourceChannels: number,
  sourceSampleRate: number,
  maxBytes: number
): { channels: number; sampleRate: number } {
  const baseChannels = Math.min(2, Math.max(1, sourceChannels));
  const baseRate = Math.min(44100, Math.max(16000, sourceSampleRate));

  const candidates: Array<{ channels: number; sampleRate: number }> = [
    { channels: baseChannels, sampleRate: baseRate },
    { channels: baseChannels, sampleRate: Math.min(32000, baseRate) },
    { channels: baseChannels, sampleRate: 22050 },
    { channels: 1, sampleRate: 22050 },
    { channels: 1, sampleRate: 16000 },
    { channels: 1, sampleRate: 11025 },
  ];

  for (const c of candidates) {
    const bytes = 44 + Math.ceil(durationSec * c.sampleRate) * c.channels * 2;
    if (bytes <= maxBytes) {
      return c;
    }
  }
  return { channels: 1, sampleRate: 11025 };
}

function encodeAudioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataByteLength = length * blockAlign;
  const totalBytes = 44 + dataByteLength;

  const arrayBuf = new ArrayBuffer(totalBytes);
  const view = new DataView(arrayBuf);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataByteLength, true);

  const channelArrays: Float32Array[] = [];
  for (let ch = 0; ch < numChannels; ch++) {
    channelArrays.push(buffer.getChannelData(ch));
  }

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, channelArrays[ch][i] || 0));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuf], { type: 'audio/wav' });
}

export async function trimAudioBufferToWavFile(params: {
  buffer: AudioBuffer;
  startSec: number;
  endSec: number;
  originalName: string;
  maxBytes: number;
}): Promise<File> {
  const { buffer, startSec, endSec, originalName, maxBytes } = params;
  const clampedStart = Math.max(0, Math.min(startSec, Math.max(0, buffer.duration - 0.5)));
  const clampedEnd = Math.min(buffer.duration, Math.max(clampedStart + 0.5, endSec));
  const durationSec = clampedEnd - clampedStart;

  const { channels, sampleRate } = chooseTargetFormat(
    durationSec,
    buffer.numberOfChannels,
    buffer.sampleRate,
    maxBytes
  );

  const frameCount = Math.max(1, Math.floor(durationSec * sampleRate));
  const offline = new OfflineAudioContext(channels, frameCount, sampleRate);

  const src = offline.createBufferSource();
  src.buffer = buffer;

  const gain = offline.createGain();
  const fadeSec = Math.min(0.025, durationSec * 0.1);
  gain.gain.setValueAtTime(0.001, 0);
  gain.gain.linearRampToValueAtTime(1, fadeSec);
  gain.gain.setValueAtTime(1, Math.max(fadeSec, durationSec - fadeSec));
  gain.gain.linearRampToValueAtTime(0.001, durationSec);

  src.connect(gain);
  gain.connect(offline.destination);
  src.start(0, clampedStart, durationSec);

  const rendered = await offline.startRendering();
  const wavBlob = encodeAudioBufferToWavBlob(rendered);

  const baseName = originalName.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');
  const trimmedName = `${baseName}_trim_${Math.round(clampedStart)}s-${Math.round(clampedEnd)}s.wav`;

  return new File([wavBlob], trimmedName, { type: 'audio/wav' });
}
