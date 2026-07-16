import { useState, useCallback, useEffect } from 'react';

export function useNotificationSound(soundUrl = '/notification.mp3') {
  // Create the audio instance once
  const [audio] = useState(() => {
    const a = new Audio(soundUrl);
    a.preload = 'auto';
    return a;
  });

  // 1. THE UNLOCKER: Call this exactly when the user clicks "Go Online"
  const unlockAudio = useCallback(() => {
    // Play and immediately pause to get browser permission
    audio.play().then(() => {
      audio.pause();
      audio.currentTime = 0;
    }).catch(err => console.warn("Audio unlock failed:", err));
  }, [audio]);

  // 2. THE PLAYER: Call this when the popup mounts
  const playSound = useCallback(() => {
    audio.currentTime = 0; // Reset to start
    audio.play().catch(err => console.warn("Playback blocked by browser:", err));
  }, [audio]);

  // 3. THE SETTINGS UPDATER: If the user changes their sound in settings, this updates it
  useEffect(() => {
    audio.src = soundUrl;
    audio.load();
  }, [soundUrl, audio]);

  return { playSound, unlockAudio };
}