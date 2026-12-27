import React from 'react';

export interface ImageFraming {
  posX: number;
  posY: number;
  zoom: number;
}

export interface ResponsiveImageFraming extends ImageFraming {
  mobilePosX?: number;
  mobilePosY?: number;
  mobileZoom?: number;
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

export function parseFramedUrl(url: string): { cleanUrl: string; framing: ResponsiveImageFraming } {
  if (!url) {
    return { cleanUrl: '', framing: { ...DEFAULT_IMAGE_FRAMING } };
  }
  const match = url.match(
    /#bgpos=([\d.-]+),([\d.-]+),([\d.-]+)(?:,([\d.-]+),([\d.-]+),([\d.-]+))?$/
  );
  if (!match) {
    return { cleanUrl: url, framing: { ...DEFAULT_IMAGE_FRAMING } };
  }
  const cleanUrl = url.slice(0, match.index);
  const desktop = clampFraming(Number(match[1]), Number(match[2]), Number(match[3]));
  const hasMobile =
    match[4] !== undefined && match[5] !== undefined && match[6] !== undefined;
  const mobile = hasMobile
    ? clampFraming(Number(match[4]), Number(match[5]), Number(match[6]))
    : undefined;

  return {
    cleanUrl,
    framing: {
      ...desktop,
      ...(mobile
        ? {
            mobilePosX: mobile.posX,
            mobilePosY: mobile.posY,
            mobileZoom: mobile.zoom,
          }
        : {}),
    },
  };
}

export function encodeFramedUrl(url: string, framing: ResponsiveImageFraming): string {
  const { cleanUrl } = parseFramedUrl(url);
  if (!cleanUrl) return '';
  const d = clampFraming(framing.posX, framing.posY, framing.zoom);
  const hasMobile =
    framing.mobilePosX !== undefined ||
    framing.mobilePosY !== undefined ||
    framing.mobileZoom !== undefined;

  if (!hasMobile) {
    if (d.posX === 50 && d.posY === 50 && d.zoom === 1) {
      return cleanUrl;
    }
    return `${cleanUrl}#bgpos=${d.posX},${d.posY},${d.zoom}`;
  }

  const m = clampFraming(
    framing.mobilePosX ?? d.posX,
    framing.mobilePosY ?? d.posY,
    framing.mobileZoom ?? d.zoom
  );

  if (
    d.posX === 50 &&
    d.posY === 50 &&
    d.zoom === 1 &&
    m.posX === 50 &&
    m.posY === 50 &&
    m.zoom === 1
  ) {
    return cleanUrl;
  }

  return `${cleanUrl}#bgpos=${d.posX},${d.posY},${d.zoom},${m.posX},${m.posY},${m.zoom}`;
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

export function getResponsiveBackgroundImageStyle(
  framing: ResponsiveImageFraming
): React.CSSProperties {
  const d = clampFraming(framing.posX, framing.posY, framing.zoom);
  const hasMobile =
    framing.mobilePosX !== undefined ||
    framing.mobilePosY !== undefined ||
    framing.mobileZoom !== undefined;
  const m = hasMobile
    ? clampFraming(
        framing.mobilePosX ?? d.posX,
        framing.mobilePosY ?? d.posY,
        framing.mobileZoom ?? d.zoom
      )
    : d;

  return {
    '--bg-pos-x': `${d.posX}%`,
    '--bg-pos-y': `${d.posY}%`,
    '--bg-zoom': String(d.zoom),
    '--bg-mob-pos-x': `${m.posX}%`,
    '--bg-mob-pos-y': `${m.posY}%`,
    '--bg-mob-zoom': String(m.zoom),
  } as React.CSSProperties;
}
