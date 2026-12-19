import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  FOCUS_AUDIO_STREAMS,
  FocusAudioStream,
  buildFocusStreamWavUrl,
} from '../data/focusMusicStreams';

interface RainEngineBundle {
  ctx: AudioContext;
  gain: GainNode;
  sources: AudioNode[];
}

interface FocusMusicContextValue {
  streams: FocusAudioStream[];
  selectedStreamId: FocusAudioStream['id'];
  activeStream: FocusAudioStream;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  rainVolume: number;
  currentTime: number;
  duration: number;
  audioNotice: string | null;
  togglePlay: () => Promise<void>;
  selectStream: (id: FocusAudioStream['id'], autoPlay?: boolean) => void;
  stepStream: (dir: -1 | 1) => void;
  seek: (seconds: number) => void;
  setVolume: (vol: number) => void;
  setRainVolume: (vol: number) => void;
  toggleMute: () => void;
  clearNotice: () => void;
}

const FocusMusicContext = createContext<FocusMusicContextValue | null>(null);

function buildPinkNoiseBuffer(ctx: AudioContext, durationSecs = 4): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * durationSecs;
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  let b0 = 0,
    b1 = 0,
    b2 = 0,
    b3 = 0,
    b4 = 0,
    b5 = 0,
    b6 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
    b6 = white * 0.115926;
  }
  return buffer;
}

export const FocusMusicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedStreamId, setSelectedStreamId] = useState<FocusAudioStream['id']>(() => {
    try {
      const saved = localStorage.getItem('ai_mastery_focus_music_playlist');
      if (FOCUS_AUDIO_STREAMS.some((s) => s.id === saved)) {
        return saved as FocusAudioStream['id'];
      }
    } catch {}
    return 'midnight-rhodes';
  });

  const [volume, setVolumeState] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('ai_mastery_focus_music_volume'));
      if (Number.isFinite(saved) && saved >= 0 && saved <= 1) return saved;
    } catch {}
    return 0.55;
  });

  const [rainVolume, setRainVolumeState] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('ai_mastery_focus_rain_volume'));
      if (Number.isFinite(saved) && saved >= 0 && saved <= 1) return saved;
    } catch {}
    return 0;
  });

  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rainEngineRef = useRef<RainEngineBundle | null>(null);
  const urlCacheRef = useRef<Partial<Record<FocusAudioStream['id'], string>>>({});
  const isPlayingRef = useRef<boolean>(false);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const stopRainEngine = () => {
    const bundle = rainEngineRef.current;
    if (!bundle) return;
    bundle.sources.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {}
    });
    try {
      bundle.gain.disconnect();
      void bundle.ctx.close();
    } catch {}
    rainEngineRef.current = null;
  };

  const ensureRainEngine = (targetVol: number, muted: boolean) => {
    if (targetVol <= 0) {
      stopRainEngine();
      return;
    }

    if (rainEngineRef.current) {
      const { ctx, gain } = rainEngineRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      try {
        gain.gain.setTargetAtTime(muted ? 0 : targetVol * 0.55, ctx.currentTime, 0.06);
      } catch {}
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(muted ? 0 : targetVol * 0.55, ctx.currentTime);
    gain.connect(ctx.destination);

    const source = ctx.createBufferSource();
    source.buffer = buildPinkNoiseBuffer(ctx, 4);
    source.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(1100, ctx.currentTime);

    const swellGain = ctx.createGain();
    swellGain.gain.setValueAtTime(0.86, ctx.currentTime);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.11, ctx.currentTime);

    const lfoDepth = ctx.createGain();
    lfoDepth.gain.setValueAtTime(0.14, ctx.currentTime);

    lfo.connect(lfoDepth);
    lfoDepth.connect(swellGain.gain);
    source.connect(lowpass);
    lowpass.connect(swellGain);
    swellGain.connect(gain);

    source.start();
    lfo.start();
    rainEngineRef.current = { ctx, gain, sources: [source, lfo] };
  };

  const [audioReady, setAudioReady] = useState<boolean>(false);

  const activeStream = useMemo(
    () => FOCUS_AUDIO_STREAMS.find((s) => s.id === selectedStreamId) || FOCUS_AUDIO_STREAMS[0],
    [selectedStreamId]
  );

  const ensureStreamUrl = (stream: FocusAudioStream): string => {
    const cached = urlCacheRef.current[stream.id];
    if (cached) return cached;
    const generated = buildFocusStreamWavUrl(stream);
    urlCacheRef.current[stream.id] = generated;
    return generated;
  };

  // Only synthesize WAV blob once user has initiated playback
  const activeAudioSrc = useMemo(() => {
    if (!audioReady) return undefined;
    return ensureStreamUrl(activeStream);
  }, [audioReady, activeStream]);

  useEffect(() => {
    try {
      localStorage.setItem('ai_mastery_focus_music_playlist', selectedStreamId);
    } catch {}
  }, [selectedStreamId]);

  useEffect(() => {
    try {
      localStorage.setItem('ai_mastery_focus_music_volume', String(volume));
    } catch {}
  }, [volume]);

  useEffect(() => {
    try {
      localStorage.setItem('ai_mastery_focus_rain_volume', String(rainVolume));
    } catch {}
  }, [rainVolume]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = isMuted ? 0 : volume;
    el.muted = isMuted;
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && rainVolume > 0) {
      ensureRainEngine(rainVolume, isMuted);
    } else {
      stopRainEngine();
    }
  }, [isPlaying, rainVolume, isMuted]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !activeAudioSrc) return;
    el.src = activeAudioSrc;
    el.load();
    setCurrentTime(0);
    if (isPlayingRef.current) {
      el.play().catch(() => {
        setIsPlaying(false);
        setAudioNotice('Click Play to resume focus audio stream.');
      });
    }
  }, [activeAudioSrc]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      stopRainEngine();
      Object.values(urlCacheRef.current).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, []);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    setAudioNotice(null);

    if (!el.paused || isPlaying) {
      el.pause();
      stopRainEngine();
      setIsPlaying(false);
    } else {
      try {
        if (!audioReady) {
          setAudioReady(true);
        }
        const url = ensureStreamUrl(activeStream);
        if (el.src !== url) {
          el.src = url;
          el.load();
        }
        el.volume = isMuted ? 0 : volume;
        await el.play();
        if (rainVolume > 0) ensureRainEngine(rainVolume, isMuted);
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
        setAudioNotice('Press Play again to start focus audio.');
      }
    }
  };

  const selectStream = (id: FocusAudioStream['id'], autoPlay = false) => {
    setAudioNotice(null);
    if (id === selectedStreamId) {
      void togglePlay();
      return;
    }
    if (autoPlay) {
      setAudioReady(true);
      isPlayingRef.current = true;
      setIsPlaying(true);
    }
    setSelectedStreamId(id);
  };

  const stepStream = (dir: -1 | 1) => {
    const idx = FOCUS_AUDIO_STREAMS.findIndex((s) => s.id === selectedStreamId);
    const nextIdx = (idx + dir + FOCUS_AUDIO_STREAMS.length) % FOCUS_AUDIO_STREAMS.length;
    setSelectedStreamId(FOCUS_AUDIO_STREAMS[nextIdx].id);
  };

  const seek = (seconds: number) => {
    const el = audioRef.current;
    if (!el || !Number.isFinite(el.duration)) return;
    el.currentTime = seconds;
    setCurrentTime(seconds);
  };

  const setVolume = (nextVol: number) => {
    const clamped = Math.max(0, Math.min(1, nextVol));
    setVolumeState(clamped);
    if (isMuted && clamped > 0) setIsMuted(false);
  };

  const setRainVolume = (nextVol: number) => {
    const clamped = Math.max(0, Math.min(1, nextVol));
    setRainVolumeState(clamped);
    if (isMuted && clamped > 0) setIsMuted(false);
  };

  const toggleMute = () => setIsMuted((m) => !m);
  const clearNotice = () => setAudioNotice(null);

  return (
    <FocusMusicContext.Provider
      value={{
        streams: FOCUS_AUDIO_STREAMS,
        selectedStreamId,
        activeStream,
        isPlaying,
        isMuted,
        volume,
        rainVolume,
        currentTime,
        duration,
        audioNotice,
        togglePlay,
        selectStream,
        stepStream,
        seek,
        setVolume,
        setRainVolume,
        toggleMute,
        clearNotice,
      }}
    >
      <audio
        ref={audioRef}
        src={activeAudioSrc}
        loop
        preload="none"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      {children}
    </FocusMusicContext.Provider>
  );
};

export const useFocusMusic = (): FocusMusicContextValue => {
  const ctx = useContext(FocusMusicContext);
  if (!ctx) {
    throw new Error('useFocusMusic must be used inside a FocusMusicProvider');
  }
  return ctx;
};
