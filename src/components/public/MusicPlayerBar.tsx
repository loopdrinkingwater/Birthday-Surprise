import React, { useState } from 'react';
import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { MusicSettings } from '../../types/builder';

interface MusicPlayerBarProps {
  music: MusicSettings;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onVolumeChange: (volume: number) => void;
}

export const MusicPlayerBar: React.FC<MusicPlayerBarProps> = ({
  music,
  isPlaying,
  onTogglePlay,
  onVolumeChange,
}) => {
  const [expanded, setExpanded] = useState(false);

  if (!music.isEnabled || !music.showControls) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full border border-white/15 bg-black/65 px-3 py-2 text-white shadow-lg backdrop-blur-md">
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white"
      >
        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
      </button>

      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex min-w-0 items-center gap-2 pr-1 text-left text-xs font-medium text-white/90"
      >
        <Music className="h-3.5 w-3.5 shrink-0 opacity-80" />
        <span className="max-w-[120px] truncate sm:max-w-[160px]">{music.trackTitle}</span>
      </button>

      {expanded && (
        <div className="flex items-center gap-2 border-l border-white/15 pl-2.5">
          {music.volume === 0 ? (
            <VolumeX className="h-3.5 w-3.5 shrink-0 text-white/70" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 shrink-0 text-white/70" />
          )}
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={music.volume}
            aria-label="Music volume"
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            className="h-1.5 w-16 cursor-pointer accent-rose-400"
          />
        </div>
      )}
    </div>
  );
};
