import { useState } from 'react';
import * as sound from '../game/sound.js';

export default function SoundControls() {
  const [muted, setMutedState] = useState(sound.isMuted());
  const [musicOn, setMusicOnState] = useState(sound.isMusicOn());

  const toggleMute = () => {
    const next = !muted;
    sound.setMuted(next);
    setMutedState(next);
  };

  const toggleMusic = () => {
    const next = !musicOn;
    sound.setMusicOn(next);
    setMusicOnState(next);
  };

  return (
    <div className="sound-controls">
      <button
        type="button"
        className={`icon-btn ${muted ? 'off' : ''}`}
        onClick={toggleMute}
        aria-label="Toggle sound effects"
      >
        {muted ? '🔇' : '🔊'} Sound
      </button>
      <button
        type="button"
        className={`icon-btn ${!musicOn ? 'off' : ''}`}
        onClick={toggleMusic}
        aria-label="Toggle background music"
      >
        🎵 Music
      </button>
    </div>
  );
}