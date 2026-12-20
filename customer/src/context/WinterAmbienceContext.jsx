import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const WinterAmbienceContext = createContext(null);

const MOTION_STORAGE_KEY = 'tgs_winter_motion';
const SOUND_STORAGE_KEY = 'tgs_winter_sound';

const getInitialReducedMotion = () => {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

const readStoredBool = (key, fallback) => {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return raw === 'true';
  } catch {
    return fallback;
  }
};

export const WinterAmbienceProvider = ({ children }) => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(getInitialReducedMotion);
  const [motionEnabled, setMotionEnabled] = useState(() =>
    readStoredBool(MOTION_STORAGE_KEY, !getInitialReducedMotion())
  );
  const [soundEnabled, setSoundEnabled] = useState(() =>
    readStoredBool(SOUND_STORAGE_KEY, false)
  );

  const audioCtxRef = useRef(null);
  const lastJingleAtRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => {
      setPrefersReducedMotion(event.matches);
      if (event.matches) setMotionEnabled(false);
    };
    mediaQuery.addEventListener?.('change', handleChange);
    return () => mediaQuery.removeEventListener?.('change', handleChange);
  }, []);

  const ensureAudioContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playBellNote = useCallback((ctx, frequency, startTime, duration, volume = 0.045) => {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, startTime);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(frequency * 2.01, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(volume * 0.25, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.65);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.05);
    overtone.stop(startTime + duration + 0.05);
  }, []);

  const playJingle = useCallback((force = false) => {
    if (!soundEnabled && !force) return;
    const nowMs = Date.now();
    if (!force && nowMs - lastJingleAtRef.current < 450) return;
    lastJingleAtRef.current = nowMs;

    const ctx = ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    playBellNote(ctx, 1318.5, now, 0.32, 0.032); // E6
    playBellNote(ctx, 1760.0, now + 0.06, 0.36, 0.025); // A6
  }, [ensureAudioContext, playBellNote, soundEnabled]);

  const playCelebrationChime = useCallback((force = false) => {
    if (!soundEnabled && !force) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Gentle sleigh-bell arpeggio (G5 - B5 - D6 - G6)
    const notes = [
      [783.99, 0.0, 0.55, 0.035],
      [987.77, 0.11, 0.55, 0.035],
      [1174.66, 0.22, 0.6, 0.04],
      [1567.98, 0.36, 0.9, 0.045],
      [1318.51, 0.52, 0.45, 0.025],
      [1567.98, 0.62, 1.0, 0.04],
    ];
    notes.forEach(([freq, offset, dur, vol]) => playBellNote(ctx, freq, now + offset, dur, vol));
  }, [ensureAudioContext, playBellNote, soundEnabled]);

  const toggleMotion = useCallback(() => {
    setMotionEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(MOTION_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SOUND_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      if (next) {
        // Unlock audio context inside user gesture & play a soft confirming chime
        const ctx = ensureAudioContext();
        if (ctx) {
          const now = ctx.currentTime;
          playBellNote(ctx, 1318.5, now, 0.28, 0.03);
          playBellNote(ctx, 1568.0, now + 0.08, 0.35, 0.026);
        }
      }
      return next;
    });
  }, [ensureAudioContext, playBellNote]);

  const value = useMemo(
    () => ({
      motionEnabled: motionEnabled && !prefersReducedMotion,
      rawMotionEnabled: motionEnabled,
      prefersReducedMotion,
      soundEnabled,
      toggleMotion,
      toggleSound,
      playJingle,
      playCelebrationChime,
    }),
    [motionEnabled, prefersReducedMotion, soundEnabled, toggleMotion, toggleSound, playJingle, playCelebrationChime]
  );

  return (
    <WinterAmbienceContext.Provider value={value}>
      {children}
    </WinterAmbienceContext.Provider>
  );
};

export const useWinterAmbience = () => {
  const context = useContext(WinterAmbienceContext);
  if (!context) {
    return {
      motionEnabled: true,
      rawMotionEnabled: true,
      prefersReducedMotion: false,
      soundEnabled: false,
      toggleMotion: () => {},
      toggleSound: () => {},
      playJingle: () => {},
      playCelebrationChime: () => {},
    };
  }
  return context;
};
