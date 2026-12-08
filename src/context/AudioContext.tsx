"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export interface AudioTrack {
  id: string;
  titleAr: string;
  subtitleAr: string;
  reciterId: string;
  reciterNameAr: string;
  reciterAvatar?: string;
  surahNumber: number;
  ayahNumber?: number;
  globalAyahNumber?: number;
  audioUrl: string;
  fallbackUrl?: string;
}

interface AudioContextValue {
  currentTrack: AudioTrack | null;
  queue: AudioTrack[];
  queueIndex: number;
  isPlaying: boolean;
  isLoading: boolean;
  errorMsg: string | null;
  currentTime: number;
  duration: number;
  playbackRate: number;
  repeatOne: boolean;
  isMuted: boolean;
  playTrack: (track: AudioTrack, queue?: AudioTrack[], startIndex?: number) => void;
  togglePlayPause: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seekTo: (seconds: number) => void;
  setPlaybackRate: (rate: number) => void;
  toggleRepeatOne: () => void;
  toggleMute: () => void;
  closePlayer: () => void;
}

const AudioContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const triedFallbackRef = useRef(false);

  const [queue, setQueue] = useState<AudioTrack[]>([]);
  const [queueIndex, setQueueIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRateState] = useState(1);
  const [repeatOne, setRepeatOne] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const currentTrack = queueIndex >= 0 && queueIndex < queue.length ? queue[queueIndex] : null;
  const repeatOneRef = useRef(repeatOne);
  const queueRef = useRef(queue);
  const queueIndexRef = useRef(queueIndex);

  useEffect(() => {
    repeatOneRef.current = repeatOne;
    queueRef.current = queue;
    queueIndexRef.current = queueIndex;
  }, [repeatOne, queue, queueIndex]);

  const startSource = useCallback((url: string, rate: number) => {
    if (!audioRef.current) return;
    const audio = audioRef.current;
    setErrorMsg(null);
    setIsLoading(true);
    setCurrentTime(0);
    setDuration(0);
    audio.src = url;
    audio.playbackRate = rate;
    audio.load();
    audio
      .play()
      .then(() => {
        setIsPlaying(true);
        setIsLoading(false);
      })
      .catch(() => {
        setIsLoading(false);
        setIsPlaying(false);
      });
  }, []);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    audioRef.current = audio;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const onCanPlay = () => setIsLoading(false);
    const onPlaying = () => {
      setIsPlaying(true);
      setIsLoading(false);
      setErrorMsg(null);
    };
    const onPause = () => setIsPlaying(false);
    const onWaiting = () => setIsLoading(true);

    const onEnded = () => {
      if (repeatOneRef.current) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }
      const nextIdx = queueIndexRef.current + 1;
      if (nextIdx < queueRef.current.length) {
        triedFallbackRef.current = false;
        setQueueIndex(nextIdx);
        startSource(queueRef.current[nextIdx].audioUrl, audio.playbackRate);
      } else {
        setIsPlaying(false);
      }
    };

    const onError = () => {
      const track = queueRef.current[queueIndexRef.current];
      if (track?.fallbackUrl && !triedFallbackRef.current) {
        triedFallbackRef.current = true;
        startSource(track.fallbackUrl, audio.playbackRate);
        return;
      }
      setIsLoading(false);
      setIsPlaying(false);
      setErrorMsg("تعذّر الاتصال بمصدر التلاوة الصوتي حالياً؛ جرّب قارئاً آخر.");
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("canplay", onCanPlay);
    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.pause();
      audio.src = "";
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("canplay", onCanPlay);
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, [startSource]);

  const playTrack = useCallback(
    (track: AudioTrack, nextQueue?: AudioTrack[], startIndex?: number) => {
      const active = queueRef.current[queueIndexRef.current];
      if (active && active.id === track.id && audioRef.current && !errorMsg) {
        if (audioRef.current.paused) {
          audioRef.current.play().catch(() => {});
        } else {
          audioRef.current.pause();
        }
        return;
      }
      triedFallbackRef.current = false;
      const list = nextQueue && nextQueue.length > 0 ? nextQueue : [track];
      const idx = startIndex !== undefined ? startIndex : Math.max(0, list.findIndex((t) => t.id === track.id));
      setQueue(list);
      setQueueIndex(idx);
      queueRef.current = list;
      queueIndexRef.current = idx;
      startSource(list[idx].audioUrl, playbackRate);
    },
    [playbackRate, startSource, errorMsg]
  );

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (errorMsg) {
      triedFallbackRef.current = false;
      startSource(currentTrack.audioUrl, playbackRate);
      return;
    }
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [currentTrack, errorMsg, playbackRate, startSource]);

  const nextTrack = useCallback(() => {
    const nextIdx = queueIndexRef.current + 1;
    if (nextIdx < queueRef.current.length) {
      triedFallbackRef.current = false;
      setQueueIndex(nextIdx);
      startSource(queueRef.current[nextIdx].audioUrl, playbackRate);
    }
  }, [playbackRate, startSource]);

  const prevTrack = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    const prevIdx = queueIndexRef.current - 1;
    if (prevIdx >= 0) {
      triedFallbackRef.current = false;
      setQueueIndex(prevIdx);
      startSource(queueRef.current[prevIdx].audioUrl, playbackRate);
    }
  }, [playbackRate, startSource]);

  const seekTo = useCallback((seconds: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Math.max(0, seconds);
    setCurrentTime(Math.max(0, seconds));
  }, []);

  const setPlaybackRate = useCallback((rate: number) => {
    setPlaybackRateState(rate);
    if (audioRef.current) audioRef.current.playbackRate = rate;
  }, []);

  const toggleRepeatOne = useCallback(() => setRepeatOne((r) => !r), []);

  const toggleMute = useCallback(() => {
    setIsMuted((m) => {
      if (audioRef.current) audioRef.current.muted = !m;
      return !m;
    });
  }, []);

  const closePlayer = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
    }
    setIsPlaying(false);
    setIsLoading(false);
    setErrorMsg(null);
    setQueue([]);
    setQueueIndex(-1);
    setCurrentTime(0);
    setDuration(0);
  }, []);

  return (
    <AudioContext.Provider
      value={{
        currentTrack,
        queue,
        queueIndex,
        isPlaying,
        isLoading,
        errorMsg,
        currentTime,
        duration,
        playbackRate,
        repeatOne,
        isMuted,
        playTrack,
        togglePlayPause,
        nextTrack,
        prevTrack,
        seekTo,
        setPlaybackRate,
        toggleRepeatOne,
        toggleMute,
        closePlayer,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const ctx = useContext(AudioContext);
  if (!ctx) throw new Error("useAudio must be used within AudioProvider");
  return ctx;
}
