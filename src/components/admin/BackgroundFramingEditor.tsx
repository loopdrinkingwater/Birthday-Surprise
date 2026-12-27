import React, { useRef, useState } from 'react';
import { Monitor, Move, RotateCcw, Smartphone, ZoomIn, ZoomOut } from 'lucide-react';
import {
  clampFraming,
  getBackgroundImageStyle,
  ResponsiveImageFraming,
} from '../../lib/imageFraming';

interface BackgroundFramingEditorProps {
  imageUrl: string;
  posX?: number;
  posY?: number;
  zoom?: number;
  mobilePosX?: number;
  mobilePosY?: number;
  mobileZoom?: number;
  overlayOpacity?: number;
  previewTitle?: string;
  onChange: (framing: ResponsiveImageFraming) => void;
  onOverlayChange?: (opacity: number) => void;
}

export const BackgroundFramingEditor: React.FC<BackgroundFramingEditorProps> = ({
  imageUrl,
  posX = 50,
  posY = 50,
  zoom = 1,
  mobilePosX,
  mobilePosY,
  mobileZoom,
  overlayOpacity = 0.55,
  previewTitle,
  onChange,
  onOverlayChange,
}) => {
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragOriginRef = useRef<{
    clientX: number;
    clientY: number;
    startX: number;
    startY: number;
  } | null>(null);

  const desktopFraming = clampFraming(posX, posY, zoom);
  const hasMobileCustom =
    mobilePosX !== undefined || mobilePosY !== undefined || mobileZoom !== undefined;
  const mobileFraming = hasMobileCustom
    ? clampFraming(
        mobilePosX ?? desktopFraming.posX,
        mobilePosY ?? desktopFraming.posY,
        mobileZoom ?? desktopFraming.zoom
      )
    : desktopFraming;

  const activeFraming = previewDevice === 'mobile' ? mobileFraming : desktopFraming;

  const emitActiveUpdate = (nextActive: { posX: number; posY: number; zoom: number }) => {
    const clamped = clampFraming(nextActive.posX, nextActive.posY, nextActive.zoom);
    if (previewDevice === 'mobile') {
      onChange({
        posX: desktopFraming.posX,
        posY: desktopFraming.posY,
        zoom: desktopFraming.zoom,
        mobilePosX: clamped.posX,
        mobilePosY: clamped.posY,
        mobileZoom: clamped.zoom,
      });
    } else {
      onChange({
        posX: clamped.posX,
        posY: clamped.posY,
        zoom: clamped.zoom,
        ...(hasMobileCustom
          ? {
              mobilePosX: mobileFraming.posX,
              mobilePosY: mobileFraming.posY,
              mobileZoom: mobileFraming.zoom,
            }
          : {}),
      });
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragOriginRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startX: activeFraming.posX,
      startY: activeFraming.posY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragOriginRef.current || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dx = e.clientX - dragOriginRef.current.clientX;
    const dy = e.clientY - dragOriginRef.current.clientY;

    // Sensitivity tuned so dragging across the box comfortably sweeps 0%..100%
    const sensitivity = 100 / Math.max(0.85, activeFraming.zoom * 0.8);
    const nextX = dragOriginRef.current.startX - (dx / rect.width) * sensitivity;
    const nextY = dragOriginRef.current.startY - (dy / rect.height) * sensitivity;

    emitActiveUpdate(clampFraming(nextX, nextY, activeFraming.zoom));
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      setIsDragging(false);
      dragOriginRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const adjustZoom = (delta: number) => {
    emitActiveUpdate(
      clampFraming(activeFraming.posX, activeFraming.posY, activeFraming.zoom + delta)
    );
  };

  const handleReset = () => {
    emitActiveUpdate({ posX: 50, posY: 50, zoom: 1 });
  };

  if (!imageUrl) return null;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Move className="h-3.5 w-3.5 text-rose-600" />
          <div>
            <p className="text-xs font-semibold text-slate-900">
              Live Preview, Position &amp; Zoom
            </p>
            <p className="text-[11px] text-slate-500">
              Desktop &amp; Mobile save separately — adjusting {previewDevice} won&apos;t change{' '}
              {previewDevice === 'desktop' ? 'mobile' : 'desktop'}.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              title="Desktop screen preview"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${
                previewDevice === 'desktop'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Monitor className="h-3 w-3" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              title="Mobile screen preview"
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${
                previewDevice === 'mobile'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Smartphone className="h-3 w-3" />
              <span>Mobile</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            title={`Reset ${previewDevice} zoom & center position`}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Interactive Drag-to-Position Viewport Frame */}
      <div className="rounded-lg bg-slate-900/95 p-3">
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className={`relative mx-auto overflow-hidden rounded-lg border border-white/20 bg-black shadow-lg touch-none select-none ${
            isDragging ? 'cursor-grabbing ring-2 ring-rose-400/70' : 'cursor-grab'
          } ${
            previewDevice === 'mobile'
              ? 'h-[320px] w-[180px]'
              : 'aspect-video w-full max-w-[460px]'
          }`}
        >
          <img
            src={imageUrl}
            alt="Background position preview"
            referrerPolicy="no-referrer"
            draggable={false}
            className="pointer-events-none h-full w-full select-none object-cover"
            style={getBackgroundImageStyle(
              activeFraming.posX,
              activeFraming.posY,
              activeFraming.zoom
            )}
          />

          {/* Simulated Stage Darkness Overlay */}
          <div
            className="pointer-events-none absolute inset-0 bg-black"
            style={{ opacity: overlayOpacity }}
          />

          {/* Simulated Centered Stage Heading */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
            <span className="max-w-[85%] truncate font-serif text-sm font-semibold text-white/90 drop-shadow sm:text-base">
              {previewTitle || 'Stage Preview Title'}
            </span>
            <span className="mt-1 text-[10px] text-white/60">
              Drag photo ({previewDevice})
            </span>
          </div>

          {/* Rule-of-thirds Grid Overlay while dragging */}
          <div
            className={`pointer-events-none absolute inset-0 transition-opacity duration-150 ${
              isDragging ? 'opacity-100' : 'opacity-0'
            }`}
            aria-hidden="true"
          >
            <div className="absolute inset-y-0 left-1/3 w-px bg-white/30" />
            <div className="absolute inset-y-0 left-2/3 w-px bg-white/30" />
            <div className="absolute inset-x-0 top-1/3 h-px bg-white/30" />
            <div className="absolute inset-x-0 top-2/3 h-px bg-white/30" />
          </div>

          {/* Focal Position Badge */}
          <div className="pointer-events-none absolute bottom-2 right-2 rounded bg-black/65 px-2 py-0.5 font-mono text-[10px] text-white/90 backdrop-blur-xs">
            {previewDevice === 'mobile' ? 'MOB' : 'PC'} · {Math.round(activeFraming.zoom * 100)}% ·
            X:{Math.round(activeFraming.posX)}% Y:{Math.round(activeFraming.posY)}%
          </div>
        </div>
      </div>

      {/* Zoom & Fine Position Controls */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-slate-700">
            <span>
              Zoom In / Zoom Out ({previewDevice === 'mobile' ? 'Mobile' : 'Desktop'})
            </span>
            <span className="tabular-nums text-slate-500">
              {Math.round(activeFraming.zoom * 100)}%
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => adjustZoom(-0.1)}
              disabled={activeFraming.zoom <= 1}
              aria-label="Zoom out"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <input
              type="range"
              aria-label="Background image zoom"
              min={1}
              max={2.5}
              step={0.05}
              value={activeFraming.zoom}
              onChange={(e) =>
                emitActiveUpdate(
                  clampFraming(
                    activeFraming.posX,
                    activeFraming.posY,
                    Number(e.target.value)
                  )
                )
              }
              className="w-full accent-rose-600"
            />
            <button
              type="button"
              onClick={() => adjustZoom(0.1)}
              disabled={activeFraming.zoom >= 2.5}
              aria-label="Zoom in"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
          {activeFraming.zoom === 1 && (
            <p className="mt-1 text-[10px] text-slate-400">
              Tip: Zoom in slightly above 100% if you want to shift freely in all 4 directions.
            </p>
          )}
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-slate-600">
            <span>Left ↔ Right</span>
            <span className="tabular-nums text-slate-500">
              {Math.round(activeFraming.posX)}%
            </span>
          </div>
          <input
            type="range"
            aria-label="Background horizontal position"
            min={0}
            max={100}
            step={1}
            value={activeFraming.posX}
            onChange={(e) =>
              emitActiveUpdate(
                clampFraming(
                  Number(e.target.value),
                  activeFraming.posY,
                  activeFraming.zoom
                )
              )
            }
            className="w-full accent-rose-600"
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-slate-600">
            <span>Up ↕ Down</span>
            <span className="tabular-nums text-slate-500">
              {Math.round(activeFraming.posY)}%
            </span>
          </div>
          <input
            type="range"
            aria-label="Background vertical position"
            min={0}
            max={100}
            step={1}
            value={activeFraming.posY}
            onChange={(e) =>
              emitActiveUpdate(
                clampFraming(
                  activeFraming.posX,
                  Number(e.target.value),
                  activeFraming.zoom
                )
              )
            }
            className="w-full accent-rose-600"
          />
        </div>

        {onOverlayChange && (
          <div className="sm:col-span-2">
            <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-slate-600">
              <span>Background Darkness Overlay</span>
              <span className="tabular-nums text-slate-500">
                {Math.round(overlayOpacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              aria-label="Background darkness overlay"
              min={0}
              max={0.95}
              step={0.05}
              value={overlayOpacity}
              onChange={(e) => onOverlayChange(Number(e.target.value))}
              className="w-full accent-rose-600"
            />
          </div>
        )}
      </div>
    </div>
  );
};
