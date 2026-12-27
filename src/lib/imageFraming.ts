import React from 'react';

export interface ImageFraming {
  posX: number;
  posY: number;
  zoom: number;
}

export const DEFAULT_IMAGE_FRAMING: ImageFraming = {
  posX: 50,
  posY: 50,
  zoom: 1,
};

export function clampFraming(
  posX = DEFAULT_IMAGE_FRAMING.posX,
  posY = DEFAULT_IMAGE_FRAMING.posY,
  zoom = DEFAULT_IMAGE_FRAMING.zoom
): ImageFraming {
  const safeX = Number.isFinite(posX) ? Math.min(100, Math.max(0, Math.round(posX * 10) / 10)) : 50;
  const safeY = Number.isFinite(posY) ? Math.min(100, Math.max(0, Math.round(posY * 10) / 10)) : 50;
  const safeZoom = Number.isFinite(zoom)
    ? Math.min(2.5, Math.max(1, Math.round(zoom * 100) / 100))
    : 1;
  return { posX: safeX, posY: safeY, zoom: safeZoom };
}

export function parseFramedUrl(url: string): { cleanUrl: string; framing: ImageFraming } {
  if (!url) {
    return { cleanUrl: '', framing: { ...DEFAULT_IMAGE_FRAMING } };
  }
  const match = url.match(/#bgpos=([\d.-]+),([\d.-]+),([\d.-]+)$/);
  if (!match) {
    return { cleanUrl: url, framing: { ...DEFAULT_IMAGE_FRAMING } };
  }
  const cleanUrl = url.slice(0, match.index);
  const framing = clampFraming(Number(match[1]), Number(match[2]), Number(match[3]));
  return { cleanUrl, framing };
}

export function encodeFramedUrl(url: string, framing: ImageFraming): string {
  const { cleanUrl } = parseFramedUrl(url);
  if (!cleanUrl) return '';
  const f = clampFraming(framing.posX, framing.posY, framing.zoom);
  if (f.posX === 50 && f.posY === 50 && f.zoom === 1) {
    return cleanUrl;
  }
  return `${cleanUrl}#bgpos=${f.posX},${f.posY},${f.zoom}`;
}

export function getBackgroundImageStyle(
  posX = 50,
  posY = 50,
  zoom = 1
): React.CSSProperties {
  const f = clampFraming(posX, posY, zoom);
  return {
    objectPosition: `${f.posX}% ${f.posY}%`,
    transformOrigin: `${f.posX}% ${f.posY}%`,
    transform: f.zoom !== 1 ? `scale(${f.zoom})` : undefined,
  };
}
